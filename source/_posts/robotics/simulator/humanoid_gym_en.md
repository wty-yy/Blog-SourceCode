---
title: Humanoid-Gym Study Notes
hide: true
lang: en
math: true
category:
  - Robotics
  - Simulator
abbrlink: 23781-en
date: 2025-03-09 20:08:53
index_img:
banner_img:
tags:
---

[GitHub - humanoid-gym](https://github.com/roboterax/humanoid-gym) is an open-source, general-purpose humanoid robot reinforcement learning framework developed by [RobotEra](https://www.robotera.com/). Focused on velocity-commanded bipedal walking, it trains policies in Isaac Gym and transfers them to MuJoCo simulation as well as RobotEra's XBot-L humanoid robot. Building on this codebase, the authors also published [Advancing Humanoid Locomotion: Mastering Challenging Terrains with Denoising World Model Learning](https://arxiv.org/pdf/2408.14472), which won the Outstanding Paper Award at RSS 2024.

> Another notable sim-to-real reference is Unitree's [unitree_rl_gym](https://github.com/unitreerobotics/unitree_rl_gym). Humanoid-Gym is very likely an improved derivative of it—Unitree open-sourced its repo in October 2023 and RobotEra released this one in March 2024—while both build on [legged_gym](https://github.com/leggedrobotics/legged_gym), which was open-sourced in October 2021.

Robot simulation training involves a large number of hyperparameters to tune. This project features a clean architecture with no dependencies beyond PyTorch, NumPy, and Isaac Gym; even the PPO algorithm is extracted directly from `rsl_rl` (making it leaner than Unitree's repository), so it is well suited for studying codebase architecture. It also serves as a solid entry point to locomotion control—helping map out what state information a robot needs in simulation and on hardware, as well as the issues that arise during sim-to-real transfer.

> Since Leju Robotics' Kuavo 42 built its first RL training release on this framework, trained policies can also be tested for sim-to-real transfer on that hardware platform.

## Prerequisites
Robot simulation control involves two frequency settings: the physics simulation frequency, configured via `sim.dt` in Humanoid-Gym, and the RL control frequency, which typically executes an action once every `control.decimation` steps of `sim.dt`. That yields an RL control frequency of `1/(sim.dt*control.decimation)` (Isaac Lab likewise uses the `decimation` keyword for control-step subsampling).

In the prevailing RL control approach, the Actor network outputs target joint angles $\boldsymbol{q}_{target}$. Given the current joint angles $\boldsymbol{q}$ and joint angular velocities $\dot{\boldsymbol{q}}$, a PD controller computes the torques sent to the simulator as:
$$
\boldsymbol{F} = \boldsymbol{k}_p (\boldsymbol{q}_{target} - \boldsymbol{q}) - \boldsymbol{k}_q \dot{\boldsymbol{q}}
$$
Because the target joint angular velocity $\dot{\boldsymbol{q}}_{target}$ is typically $\boldsymbol{0}$, that term is omitted. You can inspect this implementation in [`_compute_torques` in `legged_robot.py`](https://github.com/roboterax/humanoid-gym/blob/ae46e201c85a2b17e7f2cea59a441dae7ea88a8f/humanoid/envs/base/legged_robot.py#L340) or [`pd_control` in `sim2sim.py`](https://github.com/roboterax/humanoid-gym/blob/ae46e201c85a2b17e7f2cea59a441dae7ea88a8f/humanoid/scripts/sim2sim.py#L82).

## Codebase Architecture
The analysis below is based on [humanoid-gym v1.0.0](https://github.com/roboterax/humanoid-gym/tree/v1.0.0), which is also the current `master` branch.
```bash
.
├── humanoid
│   ├── algo
│   │   ├── __init__.py
│   │   ├── ppo
│   │   │   ├── actor_critic.py
│   │   │   ├── __init__.py
│   │   │   ├── on_policy_runner.py
│   │   │   ├── ppo.py
│   │   │   └── rollout_storage.py
│   │   └── vec_env.py  # Defines the abstract VecEnv class used for type annotations in PPO
│   ├── envs
│   │   ├── base
│   │   │   ├── base_config.py
│   │   │   ├── base_task.py  # Defines BaseTask; does not inherit from VecEnv, but implements all its attributes
│   │   │   ├── legged_robot_config.py
│   │   │   ├── legged_robot.py
│   │   │   └── LICENSE
│   │   ├── custom
│   │   │   ├── humanoid_config.py
│   │   │   └── humanoid_env.py
│   │   └── __init__.py
│   ├── __init__.py
│   ├── scripts
│   │   ├── play.py
│   │   ├── sim2sim.py
│   │   └── train.py
│   └── utils
│       ├── calculate_gait.py
│       ├── helpers.py
│       ├── __init__.py
│       ├── logger.py
│       ├── math.py
│       ├── task_registry.py
│       └── terrain.py
├── logs  # Stores checkpoints and weights saved during training
│   └── XBot_ppo
│       └── exported
│           └── policies
│               └── policy_example.pt
├── README.md
├── resources  # Stores robot descriptions (URDF or MJCF files defining joints, links, collisions, inertia matrices, etc.)
│   └── robots
│       └── XBot
│           ├── meshes  # Mesh parts (used to render links and optionally define collision geometry)
│           │   ├── base_link.STL
│           │   ├── ...
│           │   └── waist_yaw_link.STL
│           └── mjcf  # MuJoCo XML model files
│               ├── XBot-L-terrain.xml
│               └── XBot-L.xml
└── setup.py
```

## Environment Classes
### BaseTask
The `BaseTask` class in `humanoid/envs/base/base_task.py` implements all attributes required by `algo.VecEnv` and performs the following tasks:

**Initialization**
1. Isaac Gym setup: specifies the compute and rendering devices, creates the simulation, loads the robot model, and sets the initial camera position and orientation.
> **Note**: Terrain and asset loading are triggered via `create_sim`, which is implemented in a leaf subclass (such as `XBotLFreeEnv`, though `LeggedRobot` itself could arguably implement it), while environment creation is handled by `_create_envs` in the `LeggedRobot` subclass.
2. Environment dimensions: sets the number of environments `num_envs`, observation dimension `num_observations`, privileged observation dimension `num_privileged_obs`, and action dimension `num_actions`.
3. Buffer allocation: allocates `obs_buf, privileged_obs_buf, rew_buf, reset_buf, episode_length_buf, time_out_buf`, etc.

**Core Methods**
1. `get_observations, get_privileged_observations`: return `self.obs_buf` and `self.privileged_obs_buf`, respectively.
2. `reset_idx(env_ids: list)` (to be implemented): resets the environments at the specified indices.
3. `reset`: calls `reset_idx` to reset all robots and steps once with zero actions.
4. `step(actions)` (to be implemented): executes the specified `actions`.
5. `render`: renders the Isaac Gym viewer window (must be called to drive visualization).

### LeggedRobot
`LeggedRobot` in `humanoid/envs/base/legged_robot.py` inherits from `BaseTask`. As the core environment class, it implements the entire MDP lifecycle and is instantiated during training or inference via [`TaskRegistry.make_env`](./#make_env):
#### __init__
Initializes the environment by invoking the parent `BaseTask.__init__` to create the Isaac Gym simulation, which in turn calls `create_sim` to spawn the robots in simulation.
#### _parse_cfg
Parses the incoming `env_cfg` to set up:
1. `dt`: RL inference time interval (in seconds).
2. `obs_scales`: aliases observation and reward scaling factors.
3. `reward_scales, command_ranges`: converts reward weights and command randomization ranges from config classes to dictionaries.
4. `max_episode_length`: maximum rollout length for an RL episode (similar to `truncated` in Gymnasium).
5. `push_interval`: computes the RL step interval between random push perturbations.
#### _prepare_reward_function
1. Multiplies all `reward_scales` by `dt` to keep accumulated quantities consistent across step sizes.
2. Collects every `_reward_{REWARD_NAME}` method from `LeggedRobot` subclasses into `reward_names` and `reward_functions`.
3. Initializes `episode_sums` to track cumulative per-episode rewards.
#### _init_buffers
**Proprioception**
Initializes buffers that hold simulation state. Below are all state quantities accessible from the simulator, starting with robot proprioception:
> Below, $\text{rad}$ denotes radians, $N$ denotes newtons, and subscripts $x,y,z$ denote components along the three world-frame axes. Unless stated otherwise, quaternions use the default $(q_x,q_y,q_z,q_w)$ ordering.
> In Isaac Gym and Isaac Sim, a URDF Link or MJCF Body is called a Rigid (rigid body)—the two entities connected by a joint—and we refer to them as rigid bodies below.
1. `dof_state`: joint state
    1. `dof_pos`: joint positions (unit: $\text{rad}$)
    2. `dof_vel`: joint velocities (unit: $\text{rad}/s$)
2. `root_states`: robot base state relative to the world frame ($13$-dimensional, matching the `rigid_state` layout below)
    1. `base_quat`: quaternion transforming the base frame orientation to the world frame (obtainable via an IMU)
    2. `base_euler_xyz` (converted from `base_quat`): Euler angles transforming the base frame orientation to the world frame, denoted $(\alpha_x,\alpha_y,\alpha_z)$
3. `base_lin_vel`: linear velocity of the robot base relative to the world frame (obtained via the inverse transform of `root_states` using `base_quat`)
4. `base_ang_vel`: angular velocity of the robot base relative to the world frame (obtained via the inverse transform of `root_states` using `base_quat`)
5. `gravity_vec`: unit vector pointing along gravity, here $(0,0,-1)$
6. `projected_gravity`: `gravity_vec` transformed via the inverse of `base_quat`, representing the vertical gravity direction relative to the robot base

**Control**
1. `torques`: torque applied to each joint (unit: $N\cdot m$)
2. `p_gains, d_gains`: proportional and derivative gain coefficients of the PD controller (units: $N\cdot m/\text{rad}$, $N\cdot m/\text{rad}^2$)
3. `actions`: actions predicted at the current step, e.g., position targets (unit: $\text{rad}$)
4. `last_actions, last_last_actions`: actions predicted on the previous step and two steps ago
5. `default_dof_pos, default_joint_pd_target`: initial (default) joint angles
6. `rand_push_force`: random push perturbation (noise added to linear velocity in `root_states`)
7. `rand_push_torque`: random torque perturbation (noise added to angular velocity in `root_states`)

**Commands**
1. `commands`: target commands—desired linear velocities, yaw angular velocity, and heading angle ($v_x,v_y,\omega_z,\alpha_z$). Only one of the third and fourth entries is active: when `heading_command=True`, $\alpha_z$ is used as the command; otherwise $\omega_z$ is used.
2. `commands_scale`: scaling factors applied when feeding commands into the policy (only applied to $v_x,v_y,w_z$).

**Environment**
1. `contact_forces`: contact forces between the robot's rigid bodies and the environment, represented as $(N_x,N_y,N_z)$, used for episode termination and reward computation.
2. `rigid_state`: full state of each rigid body ($13$-dimensional):
    - Position $(x,y,z)$: unit $m$
    - Orientation quaternion
    - Linear velocity $v_x,v_y,v_z$: unit $m/s$
    - Angular velocity $w_x,w_y,w_z$: unit $\text{rad}/s$
3. `feet_air_time`: airtime of each foot rigid body (unit: $s$)
4. `last_contacts`: whether each foot was in contact with the ground on the previous step
5. `height_points`: $x,y$ coordinates of terrain sampling points around the robot (unit: $m$) (for terrain height probing)
6. `measured_heights`: terrain heights measured at the sampling points (unit: $m$)

## Configuration Classes
### LeggedRobotCfg

## CLI Argument Parsing and Task Registry
Instantiating an environment requires parsing task-related parameters. The typical workflow is:
```python
from humanoid.utils import get_args, task_registry
# Register the environment in humanoid/envs/__init__.py
task_registry.register("env_name", task_class, env_cfg, train_cfg)
# Load the environment in train.py or play.py
env_cfg, train_cfg = task_registry.get_cfgs("env_name")
# Optionally modify default env_cfg and train_cfg fields here...
# Parse CLI arguments
args = get_args()
# Instantiate the environment (if the last two args are omitted, get_args() and the default env_cfg are used)
env = task_registry.make_env("env_name", args, env_cfg)
# Instantiate the training runner
runner, train_cfg = task_registry.make_alg_runner(env, "env_name", args, train_cfg)
```
### TaskRegistry
The `TaskRegistry` class in `humanoid/utils/task_registry.py` manages **tasks, environment configurations, and training configurations**. Its methods are detailed below:
#### register
```python
# Example: register a new task
task_registry.register("humanoid_ppo", XBotLFreeEnv, XBotLCfg(), XBotCfgPPO())
```
Where:
1. `name`: task name (`str`).
2. `task_class`: environment class implementing `VecEnv` and inheriting from `LeggedRobot`, containing the full MDP logic.
3. `env_cfg`: environment config class inheriting from `LeggedRobotCfg`.
4. `train_cfg`: training config class inheriting from `LeggedRobotCfgPPO`.
#### get_cfgs
Returns the default `env_cfg` and `train_cfg` registered under `env_name`.
### make_env
1. Argument parsing: merges CLI `args` into `env_cfg` via `update_cfg_from_args`. Supports both default initialization using only `name` (as in `train.py`) and explicit initialization with a passed-in `env_cfg` (as in `play.py`).
2. Random seed setup: `env_cfg` copies its seed from `train_cfg` by default, while `args.seed` overrides the active seed configuration.
3. Calls `class_to_dict(env_cfg.sim)` and `parse_sim_params` to construct the physics simulation configuration `sim_params`.
4. Instantiates the corresponding environment class and returns `env` and `env_cfg`.
### make_alg_runner
1. Argument parsing: merges CLI `args` into `train_cfg` via `update_cfg_from_args`. Supports both default initialization using only `name` (as in `train.py`) and explicit initialization with a passed-in `train_cfg` (as in `play.py`).
2. Creates the training log directory under `log_root`, defaulting to `ROOT/logs/<experiment_name>/<datetime>_<run_name>`.
3. Resolves the runner class name via `eval(train_cfg.runner_class_name)` (by default only `algo.ppo.on_policy_runner` is used).
4. Instantiates the trainer to obtain `runner`.
5. Checks `train_cfg.runner.resume` (also exposed as `args.resume`) to decide whether to load a checkpoint and resume training, using the following lookup rules:
    - Checks whether checkpoint directories end with `run_name`.
    - If `load_run=-1`, sorts directories by timestamp and picks the most recent run; otherwise loads the specified `load_run` directory.
    - If `checkpoint=-1`, sorts saved checkpoint files using `"{0:0>15}".format(m)`—leveraging the fact that `'0'` has a lower ASCII value than letters and `'_'` for zero-padded sorting; otherwise loads the specified `checkpoint` file.
    - Returns the resolved `*.pt` model file.
6. Returns the final `runner, train_cfg`.

## RSL_RL Trainer
Developed by members of the Isaac Gym team, [GitHub - rsl_rl](https://github.com/leggedrobotics/rsl_rl) is a PyTorch trainer built for high-throughput GPU PPO training. It assumes all environment states are directly accessible on the GPU as `torch.tensor` objects and serves as the baseline algorithm across Isaac Gym, Isaac Sim, and Genesis. Humanoid-Gym extracts the core code from the early [v1.0.2](https://github.com/leggedrobotics/rsl_rl/tree/v1.0.2) release, adds `wandb` logging, and cleans up several details and code formatting.

The key difference between RSL_RL's PPO and vanilla PPO is that the Critic network can accept Privileged Observations as input.

A PPO trainer consists of four components:
1. `runner`: training loop, logging, checkpoint saving/loading, and model management.
2. `algorithm`: PPO execution, action prediction, online data collection, Actor/Critic loss calculation, and policy updates.
3. `module`: network architecture—a standard MLP `ActorCritic` with continuous action distribution sampling.
4. `storage`: rollout buffer, GAE calculation, and training mini-batch generator.
The first three correspond to the `runner`, `algorithm`, and `policy` configuration classes inside `*CfgPPO`.
### on_policy_runner
The `OnPolicyRunner` class provides an on-policy training runner (extensible to algorithms such as `PPO`, `TD3`, `DDPG`, etc.).
#### __init__
1. Stores configuration objects `cfg, alg_cfg, policy_cfg`, corresponding to `runner`, `algorithm`, and `policy`.
2. Instantiates the neural network class `policy_class_name` (e.g., `ActorCritic`).
3. Instantiates the algorithm class `algorithm_class_name` (e.g., `alg_class`).
4. Initializes the algorithm's rollout storage buffer.
5. Sets up logging attributes (`log_dir, writer, tot_timesteps`, etc.) without instantiating the writers yet; writers are initialized when `learn` runs.
6. Calls `env.reset` once and discards the returned value.
> Deferring logger initialization to `learn` prevents creating empty training log directories during `play` evaluation.
#### learn
1. Initializes the logging writers, including `wandb` and TensorBoard.
2. Setting `init_at_random_ep_len=True` randomizes each environment's initial episode length within the maximum episode length, which affects `phase` (if included in observations), `time_out_buffer`, and `commands.resampling_time`.
3. Creates `rewbuffer` and `lenbuffer` along with auxiliary accumulators `cur_reward_sum` and `cur_episode_length`; these local variables are passed via `locals()` into `log(locals())`.
4. Inside `OnPolicyRunner`

## Training Environment Analysis
### XBotLFreeEnv
#### Reward
Reward coefficients `reward.scales` are defined in `humanoid/envs/custom/humanoid_config.py`, and the reward functions reside in `humanoid/envs/custom/humanoid_env.py` and `humanoid/envs/base/legged_robot.py` using the naming convention `_reward_{name}`. Error-based reward terms generally follow the form:
$$
\phi(e,\omega) := \exp(-\omega\cdot||e||_2)
$$
A total of 22 reward terms are used, as listed below:
|#|Name|Scale|Description|
|-|-|-|-|
|1|joint_pos|1.6|Tracking error between current joint positions and sinusoidal target joint positions|
|2|feet_clearance|1.|Swing-phase reward for reaching the target foot lift height (values: $0,1$)|
|3|feet_contact_number|1.2|Alignment between ground contact state and the swing/stance cycle ($1.0$ if aligned, $-0.3$ otherwise)|
|gait||||
|4|feet_air_time|1.|Reward for foot airtime duration (range: $0\sim 0.5$)|
|5|foot_slip|-0.05|Penalty for foot slippage while in contact with the ground (square root of horizontal speed $\ell_2$ norm)|
|6|feet_distance|0.2|Reward for maintaining target spacing between the feet (range: $0.5\sim 1.0$)|
|7|knee_distance|0.2|Reward for maintaining target spacing between the knees (range: $0.5\sim 1.0$, max range halved)|
|contact||||
|8|feet_contact_forces|-0.01|Penalty when foot-ground contact force exceeds `max_contact_force` (range: $0\sim 400$)|
|vel tracking||||
|9|tracking_lin_vel|1.2|Tracking error between base linear velocity and target linear velocity (range: $0\sim 1$, scaling factor $\sigma_{track}$)|
|10|tracking_ang_vel|1.1|Tracking error between base yaw rate and target yaw rate (range: $0\sim 1$, scaling factor $\sigma_{track}$)|
|11|vel_mismatch_exp|0.5|Drives uncommanded velocities $v_z,\omega_x,\omega_y$ toward $0$ (range: $0\sim 1$)|
|12|low_speed|0.2|Piecewise reward based on relative magnitude and sign agreement of $v_x^{base}$ vs. target $v_x^{cmd}$ (values: $-2, -1, 0, 1.2$)|
|13|track_vel_hard|0.5|Combined base linear and yaw velocity tracking error (upper bound $1$; encompasses `tracking_lin/ang_vel`)|
|base pos||||
|14|default_joint_pos|0.5|$\ell_1$ deviation of all joints from default pose (secondary term) and exponential error on left/right hip roll and yaw (primary term) (range: $-0.37\sim 1$)|
|15|orientation|1.|Average of exponential error terms on roll/pitch $\ell_1$ norm and projected gravity $\ell_2$ norm (range: $0\sim 1$)|
|16|base_height|0.2|Error between base-to-sole height and target base height (range: $0\sim 1$)|
|17|base_acc|0.2|Exponential error on the $\ell_2$ norm of base acceleration (range: $0\sim 1$; here acceleration is $\text{d}t$ times the true acceleration)|
|energy||||
|18|action_smoothness|-0.002|Squared $\ell_2$ action differences across current, previous, and two-steps-ago frames plus $\ell_1$ norm of current action|
|19|torques|-1e-5|Squared $\ell_2$ norm of all joint torques|
|20|dof_vel|-5e-4|Squared $\ell_2$ norm of all joint angular velocities|
|21|dof_acc|-1e-7|Squared $\ell_2$ norm of all joint angular accelerations|
|22|collision|-1.|Whether the upper-body rigid body `base_link` experiences contact force|

{% spoiler "Reward Terms in Advancing Humanoid Locomotion and Mapping to Humanoid-Gym" %}
Let $\phi(e,\omega) := \exp(-\omega\cdot||e||_2^2)$
|#|Name|Scale|Equivalent|Description|Formula|
|-|-|-|-|-|-|
|1|Lin. velocity tracking|1.0|tracking_lin_vel, vel_mismatch_exp|Linear velocity error tracking|$\phi(\dot{P}^b_{xyz}-\text{CMD}_{xyz},5)$|
|2|Ang. velocity tracking|1.0|tracking_ang_vel, vel_mismatch_exp|Angular velocity error tracking|$\phi(\dot{P}^b_{\alpha\beta\gamma}-\text{CMD}_{\alpha\beta\gamma},7)$|
|3|Orientation tracking|1.0|orientation|Roll and pitch angle error|$\phi(P_{\alpha\beta}^b,5)$|
|4|Base height tracking|0.5|base_height|`base_link` z-axis height error|$\phi(P_z^b-0.7,10)$|
|5|Periodic Force|1.0|feet_contact_number|Periodic foot contact force|$I_L(t)F_L+I_R(t)F_R$|
|6|Periodic Velocity|1.0||Periodic foot velocity|$(1-I_L(t))\dot{P}_L^f+(1-I_R(t))\cdot\dot{P}_R^f$|
|7|Foot height tracking|1.0|feet_clearance|Lifting feet to target height|$\phi(P_z^f-f_t,5)$|
|8|Foot vel tracking|0.5||Lifting feet at target vertical velocity|$\phi(\dot{P}_z^f-\dot{f}_t,3)$|
|9|Default Joint|0.2|default_joint_pos|Deviation from default joint pose|$\phi(\theta_t-\theta_0,2)$|
|10|Energy Cost|-1e-4|torques,dof_vel|Product of joint torque and angular velocity norms|$\|\tau\|\|\dot{\theta}\|$|
|11|Action Smoothness|-1e-2|action_smoothness|Action difference across current, previous, and two-steps-ago frames|$\|\|a_t-2a_{t-1}+a_{t-2}\|\|_2$|
|12|Feet movements|-1e-2|foot_slip|Foot z-axis linear velocity and acceleration|$\|\|\dot{P}_z^f\|\|_2+\|\|\ddot{P}_z^f\|\|_2$|
|13|Large contact|-1e-2|feet_contact_forces|Peak ground contact force on both legs|$\text{clip}(F_{L,R}-400,0,100)$|

where $f_t=9.6t^5+12t^4-18.8t^3+5t^2+0.1t$
{% endspoiler %}
##### joint_pos
Reward scale $1.6$. Letting $\delta$ denote the error between current joint positions `dof_pos` and target joint positions `ref_dof_pos`, the reward is:
$$
r(\delta) := \exp(-2||\delta||_2)-0.2\cdot\text{clip}(||\delta||_2,0,0.5)\in(-0.1, 1.0]
$$
```python
def _reward_joint_pos(self):
    """
    Calculates the reward based on the difference between the current joint positions and the target joint positions.
    """
    joint_pos = self.dof_pos.clone()  # shape=(N, 12)
    pos_target = self.ref_dof_pos.clone()
    diff = joint_pos - pos_target
    r = torch.exp(-2 * torch.norm(diff, dim=1)) - 0.2 * torch.norm(diff, dim=1).clamp(0, 0.5)
    return r

# How ref_dof_pos is computed:
def compute_ref_state(self):
    phase = self._get_phase()
    sin_pos = torch.sin(2 * torch.pi * phase)
    sin_pos_l = sin_pos.clone()
    sin_pos_r = sin_pos.clone()
    self.ref_dof_pos = torch.zeros_like(self.dof_pos)
    scale_1 = self.cfg.rewards.target_joint_pos_scale
    scale_2 = 2 * scale_1
    # left foot stance phase set to default joint pos
    sin_pos_l[sin_pos_l > 0] = 0  # Left foot values are negative (lifting forward moves in the negative direction)
    # All joints below are pitch joints (rotation about the y-axis)
    self.ref_dof_pos[:, 2] = sin_pos_l * scale_1  # Hip pitch
    self.ref_dof_pos[:, 3] = sin_pos_l * scale_2  # Knee pitch
    self.ref_dof_pos[:, 4] = sin_pos_l * scale_1  # Ankle pitch
    # right foot stance phase set to default joint pos
    sin_pos_r[sin_pos_r < 0] = 0  # Right foot values are positive (lifting forward moves in the positive direction)
    self.ref_dof_pos[:, 8] = sin_pos_r * scale_1
    self.ref_dof_pos[:, 9] = sin_pos_r * scale_2
    self.ref_dof_pos[:, 10] = sin_pos_r * scale_1
    # Double support phase
    self.ref_dof_pos[torch.abs(sin_pos) < 0.1] = 0

    # Env config provides use_ref_actions to add ref_action onto actions, though it is disabled by default
    self.ref_action = 2 * self.ref_dof_pos

# How phase is computed:
def  _get_phase(self):
    cycle_time = self.cfg.rewards.cycle_time  # cycle_time=0.64 is one full left-right step cycle (right foot first, then left)
    phase = self.episode_length_buf * self.dt / cycle_time
    return phase  # Returns elapsed cycle count
```

##### feet_clearance
Reward scale $1.0$. `feet_indices` correspond to the **left and right** ankle roll (x-axis rotation) joints. Letting $\delta$ denote the error between the current foot lift height and the target height `target_feet_height`, the reward is:
$$
r(\delta) := (|\delta|<0.01) * [\text{foot should lift}]
$$
```python
def _reward_feet_clearance(self):
    """
    Calculates reward based on the clearance of the swing leg from the ground during movement.
    Encourages appropriate lift of the feet during the swing phase of the gait.
    """
    # Compute feet contact mask
    contact = self.contact_forces[:, self.feet_indices, 2] > 5.

    # Get the z-position of the feet and compute the change in z-position
    feet_z = self.rigid_state[:, self.feet_indices, 2] - 0.05
    delta_z = feet_z - self.last_feet_z
    self.feet_height += delta_z  # Track foot z-height via cumulative increments
    self.last_feet_z = feet_z

    # Compute swing mask
    swing_mask = 1 - self._get_gait_phase()

    # feet height should be closed to target feet height at the peak
    rew_pos = torch.abs(self.feet_height - self.cfg.rewards.target_feet_height) < 0.01
    rew_pos = torch.sum(rew_pos * swing_mask, dim=1)
    self.feet_height *= ~contact  # Reset height for feet touching the ground
    return rew_pos

# Mask indicating whether each leg is in stance (1) or swing (0); index 0 = left leg, index 1 = right leg
def _get_gait_phase(self):
    # return float mask 1 is stance, 0 is swing
    phase = self._get_phase()
    sin_pos = torch.sin(2 * torch.pi * phase)
    # Add double support phase
    stance_mask = torch.zeros((self.num_envs, 2), device=self.device)
    # left foot stance
    stance_mask[:, 0] = sin_pos >= 0
    # right foot stance
    stance_mask[:, 1] = sin_pos < 0
    # Double support phase
    stance_mask[torch.abs(sin_pos) < 0.1] = 1

    return stance_mask  # shape=(N, 2)
```

##### feet_contact_number
Reward scale $1.2$. Foot contact reward: letting $f_{contact}$ denote whether a foot is in contact and $mask_{stand}$ denote the expected stance mask, the reward is:
$$
r := \begin{cases}
1.0, &\quad f_{contact} = mask_{stand},\\
-0.3, &\quad \text{otherwise}.
\end{cases}
$$
```python
def _reward_feet_contact_number(self):
    """
    Calculates a reward based on the number of feet contacts aligning with the gait phase.
    Rewards or penalizes depending on whether the foot contact matches the expected gait phase.
    """
    contact = self.contact_forces[:, self.feet_indices, 2] > 5.
    stance_mask = self._get_gait_phase()
    reward = torch.where(contact == stance_mask, 1.0, -0.3)
    return torch.mean(reward, dim=1)
```

##### feet_air_time
Reward scale $1.0$. Letting $t_{air}$ denote the airtime of a foot, the reward is:
$$
r(t_{air}):=\text{clip}(t_{air}, 0, 0.5)
$$
```python
def _reward_feet_air_time(self):
    """
    Calculates the reward for feet air time, promoting longer steps. This is achieved by
    checking the first contact with the ground after being in the air. The air time is
    limited to a maximum value for reward calculation.
    """
    contact = self.contact_forces[:, self.feet_indices, 2] > 5.
    stance_mask = self._get_gait_phase()
    # Ground-contact mask combining current contact, previous-frame contact, and target stance mask via logical OR
    self.contact_filt = torch.logical_or(torch.logical_or(contact, stance_mask), self.last_contacts)
    self.last_contacts = contact
    first_contact = (self.feet_air_time > 0.) * self.contact_filt
    self.feet_air_time += self.dt
    air_time = self.feet_air_time.clamp(0, 0.5) * first_contact
    self.feet_air_time *= ~self.contact_filt
    return air_time.sum(dim=1)
```

##### foot_slip
Penalty scale $-0.05$. Letting $v_x,v_y$ denote the foot's horizontal velocity along the x and y axes during ground contact, the reward is:
$$
r:=\sqrt{||(v_x,v_y)||_2}
$$
```python
def _reward_foot_slip(self):
    """
    Calculates the reward for minimizing foot slip. The reward is based on the contact forces
    and the speed of the feet. A contact threshold is used to determine if the foot is in contact
    with the ground. The speed of the foot is calculated and scaled by the contact condition.
    """
    contact = self.contact_forces[:, self.feet_indices, 2] > 5.
    foot_speed_norm = torch.norm(self.rigid_state[:, self.feet_indices, 7:9], dim=2)
    rew = torch.sqrt(foot_speed_norm)
    rew *= contact
    return torch.sum(rew, dim=1)
```

##### feet_distance
Reward scale $0.2$. Let
$$
f(x) = \exp(-100|x|)
$$
With the current horizontal distance between the left and right feet denoted as $||\boldsymbol{d}||_2$, the reward is:
$$
r(\boldsymbol{d}):=\frac{f(\text{clip}(\boldsymbol{d}-\text{fd}_{min}, -0.5, 0))+f(\text{clip}(\boldsymbol{d}-\text{fd}_{max}, 0, 0.5))}{2}\in(0.5, 1.0]
$$
where $\text{fd}_{min}=0.2, \text{fd}_{max}=0.5$.

{% spoiler "Reward Curve" %}
![Reward curve for feet_distance](/figures/robotics/simulator/humanoid_gym/feet_distance_reward.png)
{% endspoiler %}
```python
def _reward_feet_distance(self):
    """
    Calculates the reward based on the distance between the feet. Penalize feet get close to each other or too far away.
    """
    foot_pos = self.rigid_state[:, self.feet_indices, :2]
    foot_dist = torch.norm(foot_pos[:, 0, :] - foot_pos[:, 1, :], dim=1)
    fd = self.cfg.rewards.min_dist  # 0.2
    max_df = self.cfg.rewards.max_dist  # 0.5
    d_min = torch.clamp(foot_dist - fd, -0.5, 0.)
    d_max = torch.clamp(foot_dist - max_df, 0, 0.5)
    return (torch.exp(-torch.abs(d_min) * 100) + torch.exp(-torch.abs(d_max) * 100)) / 2
```

##### knee_distance
Knee spacing reward. The only difference from `feet_distance` is that $fd_{max}$ is halved, awarding high reward over a narrower distance range:
```python
def _reward_knee_distance(self):
    """
    Calculates the reward based on the distance between the knee of the humanoid.
    """
    foot_pos = self.rigid_state[:, self.knee_indices, :2]
    foot_dist = torch.norm(foot_pos[:, 0, :] - foot_pos[:, 1, :], dim=1)
    fd = self.cfg.rewards.min_dist
    max_df = self.cfg.rewards.max_dist / 2  # Only difference from feet_distance
    d_min = torch.clamp(foot_dist - fd, -0.5, 0.)
    d_max = torch.clamp(foot_dist - max_df, 0, 0.5)
    return (torch.exp(-torch.abs(d_min) * 100) + torch.exp(-torch.abs(d_max) * 100)) / 2
```

##### feet_contact_forces
Penalty scale $-0.01$. Letting $\boldsymbol{F}$ denote the 3D foot-ground contact force, the reward is:
$$
r:=\text{clip}(||\boldsymbol{F}||_2-\text{F}_{max}, 0, 400)
$$
where $\text{F}_{max}=700$.
```python
def _reward_feet_contact_forces(self):
    """
    Calculates the reward for keeping contact forces within a specified range. Penalizes
    high contact forces on the feet.
    """
    return torch.sum((torch.norm(self.contact_forces[:, self.feet_indices, :], dim=-1) - self.cfg.rewards.max_contact_force).clip(0, 400), dim=1)
```

##### tracking_lin_vel
Reward scale $1.2$. Letting $\boldsymbol{v}_{xy}^{cmd}$ be the target horizontal linear velocity and $\boldsymbol{v}_{xy}^{base}$ be the robot base's horizontal linear velocity relative to the world frame, the reward is:
$$
r:=\exp\bigg(-\sigma_{track}\cdot||\boldsymbol{v}_{xy}^{cmd}-\boldsymbol{v}_{xy}^{base}||_2^2\bigg)\in(0,1]
$$
where $\sigma_{track}$ corresponds to `tracking_sigma=0.25`.
```python
def _reward_tracking_lin_vel(self):
    """
    Tracks linear velocity commands along the xy axes.
    Calculates a reward based on how closely the robot's linear velocity matches the commanded values.
    """
    lin_vel_error = torch.sum(torch.square(
        self.commands[:, :2] - self.base_lin_vel[:, :2]), dim=1)
    return torch.exp(-lin_vel_error * self.cfg.rewards.tracking_sigma)
```

##### tracking_ang_vel
Reward scale $1.1$. Letting $\omega_z^{cmd}$ be the target yaw rate and $\omega_z^{base}$ be the robot base's yaw angular velocity relative to the world frame, the reward is:
$$
r:=\exp\bigg(-\sigma_{track}\cdot||\omega_z^{cmd}-\omega_z^{base}||_2^2\bigg)\in(0,1]
$$
```python
def _reward_tracking_ang_vel(self):
    """
    Tracks angular velocity commands for yaw rotation.
    Computes a reward based on how closely the robot's angular velocity matches the commanded yaw values.
    """

    ang_vel_error = torch.square(
        self.commands[:, 2] - self.base_ang_vel[:, 2])
    return torch.exp(-ang_vel_error * self.cfg.rewards.tracking_sigma)
```

##### vel_mismatch_exp
Reward scale $0.5$. Drives the uncommanded vertical linear velocity $v_z$, roll rate $\omega_x$, and pitch rate $\omega_y$ toward $0$:
$$
r:=\frac{\exp(-10||v_z||_2^2)+\exp(-5||(\omega_x,\omega_y)||_2)}{2}\in(0,1]
$$
```python
def _reward_vel_mismatch_exp(self):
    """
    Computes a reward based on the mismatch in the robot's linear and angular velocities.
    Encourages the robot to maintain a stable velocity by penalizing large deviations.
    """
    lin_mismatch = torch.exp(-torch.square(self.base_lin_vel[:, 2]) * 10)
    ang_mismatch = torch.exp(-torch.norm(self.base_ang_vel[:, :2], dim=1) * 5.)

    c_update = (lin_mismatch + ang_mismatch) / 2.

    return c_update
```

##### low_speed
Reward scale $0.2$. Letting $v_x^{cmd}$ be the commanded $x$-axis linear velocity and $v_x^{base}$ be the base linear velocity in the robot frame, the reward is:
$$
r:=
\left\{\begin{aligned}
&\text{when } v_x^{cmd}v_x^{base}>0,\quad
\begin{cases}
-1.0&\quad |v_x^{base}|<|0.5v_x^{cmd}|,\\
-0.0&\quad |v_x^{base}|>|1.2v_x^{cmd}|,\\
1.2&\quad otherwise.
\end{cases}\\
&\text{when } v_x^{cmd}v_x^{base}\leqslant 0,\quad -2.0
\end{aligned}\right.
$$
```python
def _reward_low_speed(self):
    """
    Rewards or penalizes the robot based on its speed relative to the commanded speed.
    This function checks if the robot is moving too slow, too fast, or at the desired speed,
    and if the movement direction matches the command.
    """
    # Calculate the absolute value of speed and command for comparison
    absolute_speed = torch.abs(self.base_lin_vel[:, 0])
    absolute_command = torch.abs(self.commands[:, 0])

    # Define speed criteria for desired range
    speed_too_low = absolute_speed < 0.5 * absolute_command
    speed_too_high = absolute_speed > 1.2 * absolute_command
    speed_desired = ~(speed_too_low | speed_too_high)

    # Check if the speed and command directions are mismatched
    sign_mismatch = torch.sign(
        self.base_lin_vel[:, 0]) != torch.sign(self.commands[:, 0])

    # Initialize reward tensor
    reward = torch.zeros_like(self.base_lin_vel[:, 0])

    # Assign rewards based on conditions
    # Speed too low
    reward[speed_too_low] = -1.0
    # Speed too high
    reward[speed_too_high] = 0.
    # Speed within desired range
    reward[speed_desired] = 1.2
    # Sign mismatch has the highest priority
    reward[sign_mismatch] = -2.0
    return reward * (self.commands[:, 0].abs() > 0.1)
```

##### track_vel_hard
Reward scale $0.5$. Letting $||\boldsymbol{\delta}_{v}||_2=||\boldsymbol{v}_{xy}^{cmd}-\boldsymbol{v}_{xy}^{base}||_2$ be the linear velocity error, $|\delta_\omega|=|\omega_z^{cmd}-\omega_z^{base}|$ be the yaw angular velocity error, and $f(x)=\exp(-10x)$ be the exponential error function, the reward is:
$$
r:=\frac{f(||\boldsymbol{\delta}_{v}||_2)+f(|\delta_\omega|)}{2}-0.2\cdot (||\boldsymbol{\delta}_{v}||_2+|\delta_\omega|)
$$
> It is not clear why this term simply combines `tracking_lin_vel` and `tracking_ang_vel` with an extra linear error term.
```python
def _reward_track_vel_hard(self):
    """
    Calculates a reward for accurately tracking both linear and angular velocity commands.
    Penalizes deviations from specified linear and angular velocity targets.
    """
    # Tracking of linear velocity commands (xy axes)
    lin_vel_error = torch.norm(
        self.commands[:, :2] - self.base_lin_vel[:, :2], dim=1)
    lin_vel_error_exp = torch.exp(-lin_vel_error * 10)

    # Tracking of angular velocity commands (yaw)
    ang_vel_error = torch.abs(
        self.commands[:, 2] - self.base_ang_vel[:, 2])
    ang_vel_error_exp = torch.exp(-ang_vel_error * 10)

    linear_error = 0.2 * (lin_vel_error + ang_vel_error)

    return (lin_vel_error_exp + ang_vel_error_exp) / 2. - linear_error
```

##### default_joint_pos
Reward scale $0.5$. Letting $\boldsymbol{\delta}_{all}$ be the deviation of all joints from their default positions, and $\boldsymbol{\delta}_{xz}^{left}, \boldsymbol{\delta}_{xz}^{right}$ be the roll and yaw deviations of the left and right hip joints from their default positions, the reward is:
$$
r:=\exp(-100\cdot ||\boldsymbol{\delta}_{xz}^{left}||_2+||\boldsymbol{\delta}_{xz}^{right}||_2)-0.01||\boldsymbol{\delta}_{all}||_2
$$
> The `-100` coefficient inside the exponential explicitly encourages $\boldsymbol{\delta}_{xz}^{left}, \boldsymbol{\delta}_{xz}^{right}\to 0$.
```python
def _reward_default_joint_pos(self):
    """
    Calculates the reward for keeping joint positions close to default positions, with a focus
    on penalizing deviation in yaw and roll directions. Excludes yaw and roll from the main penalty.
    """
    joint_diff = self.dof_pos - self.default_joint_pd_target  # default_joint_pd_target equals default_joint_angles
    left_yaw_roll = joint_diff[:, :2]  # Left hip roll and yaw
    right_yaw_roll = joint_diff[:, 6: 8]  # Right hip roll and yaw
    yaw_roll = torch.norm(left_yaw_roll, dim=1) + torch.norm(right_yaw_roll, dim=1)
    yaw_roll = torch.clamp(yaw_roll - 0.1, 0, 50)
    return torch.exp(-yaw_roll * 100) - 0.01 * torch.norm(joint_diff, dim=1)
```

##### orientation
Reward scale $1.0$. Letting $\omega_x,\omega_y$ be the base roll and pitch angles relative to the world frame, and $\boldsymbol{g}_{xy}^{proj}$ be the horizontal components of the projected unit gravity vector, the reward is:
$$
r:=\frac{\exp(-10||(\omega_x,\omega_y)||_1)+\exp(-20||\boldsymbol{g}_{xy}^{proj}||_2)}{2}\in(0,1]
$$
```python
def _reward_orientation(self):
    """
    Calculates the reward for maintaining a flat base orientation. It penalizes deviation 
    from the desired base orientation using the base euler angles and the projected gravity vector.
    """
    quat_mismatch = torch.exp(-torch.sum(torch.abs(self.base_euler_xyz[:, :2]), dim=1) * 10)
    orientation = torch.exp(-torch.norm(self.projected_gravity[:, :2], dim=1) * 20)
    return (quat_mismatch + orientation) / 2.
```

##### base_height
Reward scale $0.2$. Letting $\bar{z}_{standfoot}$ be the average z-axis height of the feet expected to be on the ground and $z_{base}$ be the current z-axis height of the base, the foot-to-base height is $h_{base} = z_{base}-\bar{z}_{standfoot}+0.05$, and the reward is:
$$
r:=\exp(-100|h_{base}-h_{base}^{target}|)\in(0,1]
$$
where $h_{base}^{target} = 0.89$.
> The `0.05` offset is likely the distance between the ankle roll joint and the sole of the foot.
```python
def _reward_base_height(self):
    """
    Calculates the reward based on the robot's base height. Penalizes deviation from a target base height.
    The reward is computed based on the height difference between the robot's base and the average height
    of its feet when they are in contact with the ground.
    """
    stance_mask = self._get_gait_phase()
    measured_heights = torch.sum(
        self.rigid_state[:, self.feet_indices, 2] * stance_mask, dim=1) / torch.sum(stance_mask, dim=1)
    base_height = self.root_states[:, 2] - (measured_heights - 0.05)
    return torch.exp(-torch.abs(base_height - self.cfg.rewards.base_height_target) * 100)
```

##### base_acc
Reward scale $0.2$. Letting $\boldsymbol{v}$ be the current base velocity relative to the world frame and $\boldsymbol{v}'$ be the velocity at the previous step, the reward is:
$$
r:=\exp(-3||\boldsymbol{v}'-\boldsymbol{v}||_2)
$$
> It is unclear why acceleration is not computed as $(\boldsymbol{v}'-\boldsymbol{v})/\text{d}t$—perhaps $1/\text{d}t$ is folded into the constant factor?
```python
def _reward_base_acc(self):
    """
    Computes the reward based on the base's acceleration. Penalizes high accelerations of the robot's base,
    encouraging smoother motion.
    """
    root_acc = self.last_root_vel - self.root_states[:, 7:13]
    rew = torch.exp(-torch.norm(root_acc, dim=1) * 3)
    return rew
```

##### action_smoothness
Penalty scale $-0.002$. Letting $\boldsymbol{a}, \boldsymbol{a}', \boldsymbol{a}''$ be the actions at the current, previous, and two-steps-ago frames, respectively, the reward is:
$$
r:=||\boldsymbol{a}'-\boldsymbol{a}||_2^2+||\boldsymbol{a}-2\boldsymbol{a}'+\boldsymbol{a}''||_2^2+0.05||\boldsymbol{a}||_1
$$
```python
def _reward_action_smoothness(self):
    """
    Encourages smoothness in the robot's actions by penalizing large differences between consecutive actions.
    This is important for achieving fluid motion and reducing mechanical stress.
    """
    term_1 = torch.sum(torch.square(
        self.last_actions - self.actions), dim=1)
    term_2 = torch.sum(torch.square(
        self.actions + self.last_last_actions - 2 * self.last_actions), dim=1)
    term_3 = 0.05 * torch.sum(torch.abs(self.actions), dim=1)
    return term_1 + term_2 + term_3
```

##### torques
Penalty scale $-10^{-5}$. Letting $\boldsymbol{F}$ be the vector of joint torques, the reward is:
$$
r:=||\boldsymbol{F}||_2^2
$$
```python
def _reward_torques(self):
    """
    Penalizes the use of high torques in the robot's joints. Encourages efficient movement by minimizing
    the necessary force exerted by the motors.
    """
    return torch.sum(torch.square(self.torques), dim=1)
```

##### dof_vel
Penalty scale $-5\times 10^{-4}$. Letting $\boldsymbol{\omega}$ be the vector of joint angular velocities, the reward is:
$$
r:=||\boldsymbol{\omega}||_2^2
$$
```python
def _reward_dof_vel(self):
    """
    Penalizes high velocities at the degrees of freedom (DOF) of the robot. This encourages smoother and
    more controlled movements.
    """
    return torch.sum(torch.square(self.dof_vel), dim=1)
```

##### dof_acc
Penalty scale $-10^{-7}$. Letting $\boldsymbol{\omega}, \boldsymbol{\omega}'$ be the joint angular velocities at the current and previous steps, the reward is:
$$
r:=\frac{||\boldsymbol{\omega}-\boldsymbol{\omega}||_2^2}{\text{d}t^2}
$$
```python
def _reward_dof_acc(self):
    """
    Penalizes high accelerations at the robot's degrees of freedom (DOF). This is important for ensuring
    smooth and stable motion, reducing wear on the robot's mechanical parts.
    """
    return torch.sum(torch.square((self.last_dof_vel - self.dof_vel) / self.dt), dim=1)
```

##### collision
Penalty scale $-1$. Letting $\boldsymbol{F}$ be the contact force on the upper-body rigid body `base_link`, the reward is:
$$
r:=[||\boldsymbol{F}||_2 > 0.1]\in\{0,1\}
$$
```python
def _reward_collision(self):
    """
    Penalizes collisions of the robot with the environment, specifically focusing on selected body parts.
    This encourages the robot to avoid undesired contact with objects or surfaces.
    """
    return torch.sum(1.*(torch.norm(self.contact_forces[:, self.penalised_contact_indices, :], dim=-1) > 0.1), dim=1)
```
