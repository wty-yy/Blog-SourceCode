---
title: 2025 Kaiwu Competition Preliminary Round
hide: true
lang: en
math: true
abbrlink: 19715-en
date: 2025-08-08 14:31:32
index_img:
banner_img:
category:
- coding
- Competitions
tags:
---

This post records our training logs for this year's preliminary round along with several changes compared to last year. For an overview of the distributed training logic, see last year's blog post [2024 Kaiwu Agent Competition (Qualifiers)](/posts/33143-en/). The open-source code continues to live on the 2025 branch of [kaiwu_taichu](https://github.com/wty-yy/kaiwu_taichu/tree/2025).

## Problem Changes
This year we registered for two tracks simultaneously: the Honor of Kings (HoK) Advanced Track and the Embodied Track. Aside from different maps, the preliminary rounds of the two tracks also differ in the following ways.

Compared to last year's setup—8 randomly spawned chests at fixed candidate locations and a 51x51 field of view—this year's difficulty increased substantially. The locations of all 8 chests, the buff, the start point, and the finish point are all generated randomly, and an obstacle is placed at a random location to block a path. Moreover, the observations (`obs`) differ between the Agent Advanced Track (HoK) and the Embodied Track:
- The Embodied Track has a 51x51 field of view, whereas the HoK Track has an 11x11 field of view.
- The Embodied Track cannot see chests, the finish point, or the buff outside its field of view at all, whereas the HoK Track can observe the approximate positions of out-of-view chests, the finish point, and the buff (here, "approximate position" means dividing 360 degrees into 8 directions and discretizing each direction in distance units of 20 to indicate each object's rough location).

## Feature Engineering
We tried to replicate last year's state representation, constructing a 4-channel `51x51` image input (HoK track code: [`MapManager.get_around_feature`](https://github.com/wty-yy/kaiwu_taichu/blob/9d3f521c7df0ea2a5c96b8af627bc9783272b73d/hok_prelim/code/agent_target_dqn/feature/state_manager.py#L255)):
- Channel 1: Obstacle information: -1 for unknown (only present in the HoK track), 0 for obstacles, and 1 for passable paths.
- Channel 2: Memory information, i.e., the number of times each grid cell has been visited $/10$, clipped to $[0, 1]$.
- Channel 3: Chests and buff: 0.5 and 1.0 for chests, and -0.5 and -1.0 for the buff, representing approximate and exact positions, respectively.
- Channel 4: Finish point: 0.5 and 1.0 represent approximate and exact positions, respectively.

Since the HoK track only has an `11x11` field of view and provides approximate locations for objects outside it, out-of-view objects need to have their relative positions clamped within the hero-centered `51x51` image, as shown below:

| Frame 1 Map | Frame 1 Local Info Map | Frame 199 Map | Frame 199 Local Info Map |
| - | - | - | - |
| ![map1](/figures/coding/competitions/kaiwu2025_prelim/map1.png) | ![map_around1](/figures/coding/competitions/kaiwu2025_prelim/map_around1.png) | ![map199](/figures/coding/competitions/kaiwu2025_prelim/map199.png) | ![map_around199](/figures/coding/competitions/kaiwu2025_prelim/map_around199.png) |

The colors in the figures above represent:
- Blue: Hero
- Green: Chest
- Red: Buff
- Pink: Finish point
- Gray: Unknown area
- White: Passable path
- Black: Obstacle
- Gray along passable paths: Memory trail (visited trajectory)

> These visualizations can be saved via `StateManager`; see [demos/README.md](https://github.com/wty-yy/kaiwu_taichu/tree/2025/hok_prelim/demos).

## Algorithm Design
The organizers provided an official PPO implementation this year, but after testing it for a long time at the beginning, training performance was unsatisfactory. This was likely caused by an excessively high `sample_production_and_consumption_ratio`. In our tests with both DQN and PPO, this ratio had to be kept below 10—the lower the better (for the later 1v1 competition, keeping it below 2 may be even better). It can be tuned by adjusting `learner_train_sleep_seconds`.

In the end, we used `ddqn`, while also keeping the default `target_dqn`—to use it, simply rename its file to `algorithm.py`.

## Network Architecture
Initially, we used a pure CNN architecture in [`model_cnn.py`](https://github.com/wty-yy/kaiwu_taichu/blob/2025/hok_prelim/code/agent_target_dqn/model/model_cnn.py):
```python
self.q_cnn = nn.Sequential(
    nn.Conv2d(4, 32, kernel_size=7, stride=2),
    nn.ReLU(),
    nn.Conv2d(32, 64, kernel_size=5, stride=2),
    nn.ReLU(),
    nn.Conv2d(64, 64, kernel_size=3, stride=1),
    nn.ReLU(),
    nn.Flatten(),
    MLP([4096, 512], "q_cnn", non_linearity_last=True)
)
self.mlp = nn.Sequential(
    MLP([512 + Config.HERO_FEATURE_DIM, 256], "mlp", non_linearity_last=True),
    MLP([256, action_shape], "mlp")
)
```

The updated network incorporates `simbaV2` weight constraints and architectural modifications in the fully connected layers; see [`model.py`](https://github.com/wty-yy/kaiwu_taichu/blob/2025/hok_prelim/code/agent_target_dqn/model/model.py).

## Reward Design
The full reward function consists of the following components:
1. Finish-point reward
2. Penalty for missed chests
3. Flash distance penalty (the official documentation states a Flash distance of 16 units; a penalty is applied when the distance is less than 15)
4. Wall-collision penalty
5. Chest collection reward
6. Buff reward
7. Step penalty
8. Distance reward
9. Local repeated-step penalty
10. Exploration reward (used only in the Embodied track)

The reward function is implemented in [`StateManager.get_reward()`](https://github.com/wty-yy/kaiwu_taichu/blob/624e99dbaabd0ce9797c054beca34b3748dbaf10/hok_prelim/code/agent_target_dqn/feature/state_manager.py#L406), and the reward coefficients are configured near the bottom of [`conf/conf.py`](https://github.com/wty-yy/kaiwu_taichu/blob/624e99dbaabd0ce9797c054beca34b3748dbaf10/hok_prelim/code/agent_target_dqn/conf/conf.py#L87).

{% spoiler "Reward Function get_reward()" %}
```python
# 1. 到终点
if self.terminated:
    # 终点奖励
    r += cfg.REW_FINISH
if self.truncated:
    r -= cfg.REW_TRUNCATED_PUNISH
# 2. 惩罚没有得到的宝箱
if self.terminated or self.truncated:
    rew_miss_treasures = 0
    for treasure in self.treasures:
        if treasure.pos[0] != -1 and treasure.available:  # 遗漏的宝箱
            rew_miss_treasures -= cfg.REW_TREASURE
    # r += rew_miss_treasures * self.win_rate  # 胜率越高, 惩罚比例越大
    r += rew_miss_treasures
# 3. 闪现距离惩罚(官方写闪现距离为16个单位)
use_flash = self.last_action >= 8
if use_flash:
    r += np.clip(
        (delta_distance - 15) * cfg.REW_FLASH,
        -5.0, 0.0, dtype=np.float32
    )
# 4. 撞墙惩罚
if hit_wall:
    r -= cfg.REW_HIT_WALL_PUNISH
# 5. 宝箱奖励
treasure_get = (self.curr_frame['obs']['score_info']['treasure_collected_count'] -
    last_frame['obs']['score_info']['treasure_collected_count'])
if treasure_get > 0:
    r += cfg.REW_TREASURE * treasure_get
# 6. buff奖励
if (
    self.curr_frame['obs']['score_info']['buff_count'] -
    last_frame['obs']['score_info']['buff_count'] > 0
):
    r += cfg.REW_BUFF * (0.5 ** self.buff_count)  # 每次buff奖励递减
    self.buff_count += 1
# 7. 步数惩罚
r -= cfg.REW_EACH_STEP_PUNISH
# 8. 距离奖励
# 优先宝箱
min_distance, treasure_delta_distance = None, None
for treasure in self.treasures:
    if treasure.pos[0] != -1 and treasure.available:  # 遗漏的宝箱
        if min_distance is None or treasure.real_distance < min_distance:  # 最近的宝箱
            min_distance = treasure.real_distance
            treasure_delta_distance = treasure.last_real_distance - treasure.real_distance
            if not treasure.found:  # 当没找到时, 则给出限制后的距离 (-1, 1)
                treasure_delta_distance = np.clip(treasure_delta_distance, -1.0, 1.0, dtype=np.float32)
if treasure_delta_distance is not None:  # 如果有宝箱只考虑最近宝箱距离
    r += treasure_delta_distance * cfg.REW_DISTANCE
if self.end.pos[0] != -1:  # 终点存在
    d = self.end.last_real_distance - self.end.real_distance
    if not self.end.found:  # 当没找到时, 则给出限制后的距离 (-1, 1)
        d = np.clip(d, -1.0, 1.0, dtype=np.float32)
    r += d * cfg.REW_DISTANCE
# 9. 周围重复步数惩罚
around_memory = self.map_manager.get_around_memory(cfg.REW_MEMORY_PUNISH_SIZE)
r -= min(
    max(np.sum(around_memory) - cfg.REW_MEMORY_PUNISH_THRESHOLD, 0.0) * cfg.REW_MEMORY_PUNISH_COEF,
    1.0
)
# 10. 探索奖励
r += self.map_manager.now_explore_grid * cfg.REW_EXPLORATION
```
{% endspoiler %}

{% spoiler "Reward Coefficients conf.py" %}
```python
#################### 奖励 ####################
REW_FINISH = 15  # 到终点奖励
REW_TRUNCATED_PUNISH = 80  # 截断惩罚
REW_TREASURE = 10  # 获得宝箱奖励, 到终点但错失的宝箱就是惩罚
REW_FLASH = 0.1  # 闪现距离减15乘系数并对奖励做clip(-5, 0)范围
REW_DISTANCE = 0.1  # 距离奖励向目标 (终点) 移动 (每一帧进行一次奖励)
REW_HIT_WALL_PUNISH = 0.1  # 撞墙惩罚 (每一帧进行一次惩罚)
REW_BUFF = 0.5  # 获得buff奖励
REW_EACH_STEP_PUNISH = 0.02  # 每步的惩罚
REW_MEMORY_PUNISH_SIZE = 3  # 周围重复步数惩罚的大小
REW_MEMORY_PUNISH_THRESHOLD = 9  # 周围重复步数惩罚的阈值
REW_MEMORY_PUNISH_COEF = 0.1  # 周围重复步数惩罚系数
REW_EXPLORATION = 0.000  # 探索奖励 (王者无需探索奖励)
REW_GLOBAL_SCALE = 1.0  # 奖励缩放系数
```
{% endspoiler %}

In v1.2, we tried multiplying the **penalty for missed chests** by the real-time win rate `win_rate` to encourage reaching the finish point early on. However, this prevented the model from collecting all chests in later stages, so it was removed in v1.3.

## Training Curves

Below are some of the successfully trained curves, where the `diy` metrics denote:
1. diy_1: Win rate
2. diy_2: Total reward per episode
3. diy_3: Total wall collisions per episode
4. diy_4: Unexplored area per episode
5. diy_5: DQN exploration rate (epsilon)

v1.1 (trained by wyh for 40h): Embodied, target_dqn, CNN, buffer size 1e5, gamma=0.9, code version [2025 prelim v1.1](https://github.com/wty-yy/kaiwu_taichu/tree/2025_prelim_v1.1)
| part1 | part2 |
| - | - |
| ![part1](/figures/coding/competitions/kaiwu2025_prelim/v1.1_wyh_40h_part1.png) | ![part2](/figures/coding/competitions/kaiwu2025_prelim/v1.1_wyh_40h_part2.png) |

v1.3 (trained by ghw for 20h): Embodied, ddqn, CNN, buffer size 1e6, gamma=0.995, code version [2025 prelim v1.1](https://github.com/wty-yy/kaiwu_taichu/tree/2025_prelim_v1.1)
| part1 | part2 |
| - | - |
| ![part1](/figures/coding/competitions/kaiwu2025_prelim/v1.3_ghw_20h_part1.png) | ![part2](/figures/coding/competitions/kaiwu2025_prelim/v1.3_ghw_20h_part2.png) |

v1.2 (trained by wty for 40h): HoK, target_dqn, CNN, buffer size 1e6, gamma=0.9, code version [2025 prelim v1.2](https://github.com/wty-yy/kaiwu_taichu/tree/2025_prelim_v1.2)
![v1.2 wty](/figures/coding/competitions/kaiwu2025_prelim/v1.2_wty_40h.jpg)

v1.1 (trained by wty for 26h): HoK, target_dqn, CNN, buffer size 1e5, gamma=0.9, code version [2025 prelim v1.1](https://github.com/wty-yy/kaiwu_taichu/tree/2025_prelim_v1.1)
![v1.1 wty](/figures/coding/competitions/kaiwu2025_prelim/v1.1_wty_26h.jpg)

Note: Be sure to keep `sample_production_and_consumption_ratio` below 10.

Issues:
1. v1.1 consistently missed one chest at the end.
2. v1.2 missed many chests at the end.
3. v1.3 collected all chests very quickly early on, but failed to reach the finish point at the end.

## Code Architecture
Since we only made successful modifications on top of `target_dqn`, only that algorithm's directory structure is described here:
```bash
code
├── agent_target_dqn
│   ├── agent.py  # 智能体
│   ├── algorithm  # 算法
│   │   ├── algorithm_ddqn.py  # ddqn
│   │   └── algorithm.py  # ddqn + simba v2
│   ├── conf  # 配置
│   │   ├── conf.py  # 算法配置, 奖励系数配置
│   │   ├── constants.py  # 一些常量
│   │   ├── train_env_conf_fixed.toml  # 固定的环境配置 (用于测试, 固定起点, 终点, 8个宝箱)
│   │   └── train_env_conf.toml  # 随机的训练环境配置
│   ├── feature  # 特征处理
│   │   ├── definition.py  # 基础定义
│   │   └── state_manager.py  # OrganManager管理物件位置信息, MapManager管理地图信息, StateManager处理得到obs, reward
│   ├── model  # 模型
│   │   ├── model_cnn.py  # CNN+MLP模型
│   │   ├── model.py  # CNN+simbaV2模型
│   │   └── simbaV2/  # simbaV2相关函数
│   ├── utils/  # 处理保存调试文件
│   └── workflow  # 工作流
│       └── train_workflow.py  # aisrv训练的工作流代码
├── conf
│   ├── configure_app.toml  # 全局训练的train_sleep_time, replay_buffer_capacity等信息配置
│   └── ...
└── train_test.py  # 测试当前代码能否启动
```

## Notes
Key takeaways from this round:
1. `sample_production_and_consumption_ratio` must not be too high. Depending on the number of parallel environments and your hardware performance, adjust `train_sleep_time` in `configure_app.toml` to lower it (training becomes slower, but convergence and final performance are much better).
2. Start with simple rewards to verify algorithm feasibility (for example, it was unclear why the official PPO baseline failed to train) and model training efficiency. For instance, if you enable only the wall-avoidance reward, the model converges to a wall-avoiding policy in about 10 minutes—whereas adding residual connections and LayerNorm prevented convergence even after 30 minutes.
3. Always get a working algorithm, reward, and model pipeline running first, then incrementally add complexity on top of a reward setup that already trains.
4. Even at the end, the agent still failed to collect all chests and exhibited noticeable path repetition, suggesting that the reward design still has flaws and needs further improvement.

Final rankings (top 70 in HoK and top 50 in Embodied advanced to the semifinals):
![HoK track using model v1.2](/figures/coding/competitions/kaiwu2025_prelim/hok_prelim_result.png)
![Embodied track using model v1.1](/figures/coding/competitions/kaiwu2025_prelim/rob_prelim_reseult.png)

P.S. The HoK v1.1 model only finished training right at the end of the round—it would likely have placed around 20th+, so there is definitely plenty of room for further optimization.
