---
title: CALVT 2023 Labor Competition (Multi-Agent Combat) Summary
hide: true
lang: en
math: true
category:
  - coding
  - Competitions
abbrlink: 15725-en
date: 2023-11-20 21:56:09
index_img:
banner_img:
tags:
---

> China Academy of Launch Vehicle Technology (CALVT) (First Academy of the Ministry of Aerospace Industry)
>
> Competition environment: [Baidu Netdisk - Labor Competition 2023](https://pan.baidu.com/s/1y4mZfdRQbXFFtQLtEanXag?pwd=1234)
>
> Full source code on GitHub: [GitHub-Blog-file-CALVT2023](https://github.com/wty-yy/Blog-SourceCode/tree/master/source/file/CALVT2023)
> You can also download `CALVT2023_太初.zip` from the Baidu Netdisk link above, extract it, and run `agent_train.py` to watch both the Red and Blue sides execute the designed strategies.
>
> The only required dependency is `numpy`, with `python>=3.8`.

## Interaction Methods

**Launching the Simulator**: In the software *Juesheng Qianli* (after extracting `XJ.zip`, open `CraftGameV1.exe`), select Start Simulation -> Training Mode -> select map `new1` -> Confirm Creation -> Start Training. When a new window displaying the world map pops up, the simulator is ready.

**Packet Communication**: Python interacts with the simulator by sending and receiving messages via `socket` over a virtual IP address created locally by the simulator. All sent and received packets are in `json` format and need to be converted into a `dict` using `json.loads`, or parsed into `status` using `env.statusparer`. The IP address and port are `127.0.0.1:20001`, which can be found in the `config` folder.

The parameter configurations provided in the documentation are set under the `code/input` folder.

## State Information

Environment initialization method:

```python
IDlist = json.loads(env.Reset())   # IDlist gives red/blue team unit id names by dict, respectively.
act = []
# Each agent instance must have `deploy` func to set the default location for each unit.
act += redAgent.deploy(IDlist['RedShipID']); act += blueAgent.deploy(IDlist['BlueShipID']);
env.Step({'Action': act})  # deploy units in default location
r_state, b_state = get_states(env)  # red/blue initial state
```

### Unit Deployment

```python
# Get initial infomation from environment.
shipIDlist = env.Reset()
shipIDlist = json.loads(shipIDlist)
print("red shipIDlist:", sorted(shipIDlist['RedShipID']))
print("blue shipIDlist:", sorted(shipIDlist['BlueShipID']))
```

#### Red Side

```python
# Armor car: deploy params=(x, y, z, pierce_num, explosive_num)
'MainBattleTank_ZTZ100_0', 'MainBattleTank_ZTZ100_1', 'MainBattleTank_ZTZ100_2', 'MainBattleTank_ZTZ100_3', # 主战坦克
'Howitzer_C100_0',  # 榴弹炮 (120mm 自行迫榴炮)

# Normal deploy params=(x, y, z)
'ArmoredTruck_ZTL100_0', 'ArmoredTruck_ZTL100_1',  # 突击车
'Infantry0', 'Infantry1',  # 步兵
'WheeledCmobatTruck_ZB100_0', 'WheeledCmobatTruck_ZB100_1',  # 装甲车
'missile_truck0', 'missile_truck1', 'missile_truck2'  # 导弹发射车
'ShipboardCombat_plane0',  # 舰载战斗机 (无人察打一体飞机)

'HEO_infrared_satallite2', 'redbmc3'  # 未知参数
```

#### Blue Side

```python
# Armor car: deploy params=(x, y, z, pierce_num, explosive_num)
'MainBattleTank_ZTZ200_0', 'MainBattleTank_ZTZ200_1', 'MainBattleTank_ZTZ200_2', 'MainBattleTank_ZTZ200_3',  # 主战坦克

# Normal deploy params=(x, y, z)
'Infantry2', 'Infantry3', 'Infantry4', 'Infantry5',  # 步兵
'WheeledCmobatTruck_ZB200_0', 'WheeledCmobatTruck_ZB200_1', 'WheeledCmobatTruck_ZB200_2', 'WheeledCmobatTruck_ZB200_3',  # 装甲车
'missile_truck3', 'missile_truck4', 'missile_truck5', 'missile_truck6', 'missile_truck7'  # 导弹发射车
'ShipboardCombat_plane1'  # 无人察打一体飞机
    
'HEO_infrared_satallite1', 'bluebmc3'  # 未知参数
```

#### Ammunition Loadout

Only tanks and howitzers/mortars require configuring the ammunition counts for armor-piercing shells and high-explosive shells; other unit types do not require ammunition configuration.

| Damage Type                                                        | id                                                     | Unit Type                                              | Ammo Capacity                         | Range    | Cooldown | Valid Targets              |
| ------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------- | -------- | -------- | -------------------------- |
| Speed-1 Bullet                                                     | `Bullet`                                               | Infantry                                               | 1,500 rounds (150 per soldier)        | 400m     | 0s       | Infantry                   |
| Speed-2 Bullet                                                     | `Bullet_ZT`                                            | Armored Vehicles, Assault Trucks, Tanks, Howitzers     | 2,500 rounds                          | 700m     | 0s       | Infantry                   |
| Short-Range Missile                                                | `ShortRangeMissile`                                    | Red Missile Launchers                                  | 16 rounds                             | 0–600km  | 94s      | All units except missiles  |
| Interceptor Missile                                                | `LDJS_sm6`                                             | Blue Missile Launchers                                 | 16 rounds                             | ?        | 47s      | Short-Range Missiles       |
| Air-to-Ground Missile                                              | `AGM`                                                  | Aircraft                                               | 4 rounds                              | 15km     | ?        | Ground units               |
| RPG                                                                | `RPG`                                                  | Infantry / Assault Trucks                              | 4 rounds / 2 rounds                   | 1,000m   | 12s      | All units except missiles  |
| Speed-1/2 Armor-Piercing Shell<br />Speed-1/2 High-Explosive Shell | `ArmorPiercingShot(_ZT)`<br />`HighExplosiveShot(_ZT)` | Tanks (Speed-2), Howitzers (Speed-1)                   | Tanks: 60 total; Howitzers: 80 total  | 2,800m   | 8s       | Ground units               |

## Line-of-Sight and Vision Rules

Vision is shared within each side, and enemy positions are detected probabilistically. Vision is affected by three factors:

- Vision range: different units have different vision ranges.

- Terrain: the probability of being detected decreases by $20\%$ in jungle and by $80\%$ in fortifications.

- Concealment: units in a concealed state have their detection probability reduced by $50\%$.

| Unit                                                               | Detection Radius | Detectable Targets        |
| ------------------------------------------------------------------ | ---------------- | ------------------------- |
| Armored Vehicles, Assault Trucks, Missile Launchers, Infantry, Howitzers | 400m             | All units                 |
| Tanks                                                              | 2,500m           | All units                 |
| Aircraft                                                           | 5km              | All units                 |
| Short-Range Missiles                                               | 4km              | All units except missiles |
| Air-to-Ground Missiles                                             | 4km              | Ground units              |

## Damage Rules

### Damage Levels

Vehicles have 4 levels (from lowest to highest: N: Normal, M: Immobilized, F: Unable to attack, K: Destroyed), infantry have 4 levels (Normal, Dead, Severely Wounded, Lightly Wounded), and aircraft have 2 levels (Normal, Destroyed).

### Damage Properties

High-explosive shells and short-range missiles have **area-of-effect damage**, with blast radii of 15m and 30m respectively, whereas bullets and armor-piercing shells deal single-target damage only. An infantry squad has 10 soldiers in total; as long as it is not wiped out, its firepower output is scaled by the number of surviving soldiers, and the infantry squad is only considered destroyed when completely wiped out.

### Damage Determination

There are two methods for determining damage:

1. Hit probability: if a unit is hit by a specific weapon, it is destroyed outright (the hit probability is $80\%$ in all cases).
2. Cumulative damage: the unit's damage level is computed from physics simulation results. Let $T_n$ denote the probability of inflicting level-$X$ damage on the unit on the $n$-th hit; then the cumulative probability of the unit suffering level-$X$ damage is $P_A(n) = 1 - \prod_{i=1}^n(1-T_i)$. When the cumulative damage probability satisfies $P_A > 80\%$, the unit suffers level-$X$ damage.

### Damage Modifiers

1. Terrain: jungle $T_i\times 0.8$; river $T_i\times 0.7$; fortification $T_i\times 0.6$.
2. Infantry concealment state: $T_i\times 0.9$.
3. Infantry embarked state: $T_i\times 0.8$.
4. Distance attenuation: different weapons attenuate damage probability according to different decay curves, down to $T_i\times 0.4$ at maximum range.
5. Let the number of soldiers in an infantry squad be $n$; then the damage probability inflicted by the squad's weapons is $T_i\times n$.

## Firing Rules

Except for howitzers and missile launchers, which must remain stationary to fire, all other units can fire while moving.

**Direct-fire** requirements:

1. The target is within weapon range and ammunition remains.
2. The weapon is not on cooldown.

**Indirect-fire** requirements:

1. Units capable of indirect fire: tanks and howitzers.
2. Indirect fire requires a 20s guidance time, during which no other actions can be executed.
3. Impact points are randomly distributed within a 20m radius around the target location.

## Notes

- One episode lasts 1,000 frames (the demo uses 3,000 frames?).

- Capture point coordinates: `(2.71 E, 39.76 N)` (capture can begin within a **100m** radius of the capture point center). All units except missile launchers and aircraft can perform capture operations.

## Q&A

1. Multi-process or multi-threaded interaction is not supported: when more than one simulator instance is launched, the previous one closes immediately. (No multi-threading / multi-processing.)
2. Rendering cannot be disabled: setting `env.SetRender(False)` still renders the scene, and environment inference runs at under `40fps` on average (executing `env.step(action)` and `get_states(env)`). (You can directly close the frontend map UI.)
3. Unit initial deployment questions:
   1. Initial position issue: the reference document only states an initial deployment area of $20\times 20$ without exact coordinates—does this refer to the entire island area, or are initial deployment positions already fixed to the coordinates given in the code? (Approximate coordinates based on the island operational area.)
   2. Initial ammunition loadout issue: a tank's maximum combined capacity for armor-piercing + high-explosive shells is 60 rounds (the same applies to the grenade/howitzer launcher), and the demo splits them evenly by default—can we configure the counts of the two shell types ourselves? (Yes, ammunition counts can be configured freely.)

4. Is there a specific unit capture command, or does holding the capture point with no enemy units inside for 40 frames count as a successful capture? (Correct.)
5. Tanks have two detection methods—400m vision and 2,500m infrared. Does that mean a tank's detection range is 2,500m while its vision is used for direct fire? (Correct.)
6. What are the exact damage radii of high-explosive shells and short-range missiles? (15m and 30m.) Can interceptor missiles attack air-to-ground missiles and aircraft (listed as targetable units in the table on page 15, yet absent from the attack targets in the table on page 32)? (Interceptor missiles can only attack short-range missiles.)
7. What is the difference in commands between direct fire and indirect fire, given that `_Attack_Action` only takes the target's longitude and latitude? Or does the environment automatically check whether the target is within line of sight to decide between direct and indirect fire? (Indirect fire mainly includes a guidance phase, requiring an extra 20s for guidance.)

# BUGs

> All of the bugs below have already been resolved.

## Armored Vehicle Boarding Issue

Taking the Blue side as an example, the infantry assigned to an armored vehicle in the demo could not board. Testing it myself confirmed that checking the infantry status dictionary before and after boarding showed no change at all, and real-time rendering also showed that the infantry were not riding on the armored vehicle.

```python
# 初始化self.iftr[3]和self.whc[3]位置相同
def mytest(self):
    if self.num == 100:  # 上车
        print("iftr:", self.status[self.iftr[3]])  # 检查步兵状态
        self._On_Board_Action(self.whc[3], self.iftr[3])
    if self.num == 150:  # 装甲车移动
        print("iftr:", self.status[self.iftr[3]])  # 二者状态完全没有改变
        self._Move_Action(self.whc[3], 2.7, 39.7, 0)
    if self.num == 500:  # 停车
        self._Change_State(self.whc[3], 1)
    if self.num == 550:  # 下车
        self._Off_Board_Action(self.whc[3])
    if self.num == 600:  # 步兵移动
        self._Move_Action(self.iftr[3], 2.75, 39.7, 0)
```

## Line-of-Sight Issues

### Issue 1

Why is it that when the Red aircraft is initialized at `[2.8,39.65,1128]` (bottom-right corner of the map) and the Blue missile launcher at `[2.8,39.85,22]` (top-right corner of the map), the detection output on the very first step shows that the missile launcher can detect the aircraft's position? The distance between them should be `22235.49` m (around 22km), whereas the manual specifies a detection range of only 4km—how was it detected?

### Issue 2

Why are two tanks unable to detect each other when I initialize one tank from each side in the middle of the map, 100m apart—specifically Red at `[2.7, 39.75, 250]` and Blue at `[2.701166, 39.749973, 224]`?

# Algorithm Design

The entire codebase is divided into three main classes: `BaseAgent` (overall commander), `UnitAgent` (individual unit), and `UnitControler` (unit policy controller), along with constants recorded in `constant.py`.

## Core Approach

Since this was my first time entering this competition, I did not design overly complex tactics. Instead, I configured movement and attack behaviors for each unit: the attack strategy is simply tracking + firing, and the capture strategy ensures there is always one unit inside the capture zone (when the previous unit is defeated, the next unit moves in to take its place).

> In this competition, I did not use infantry RPGs because infantry die too easily, so they stayed embarked in armored vehicles at all times. My primary offensive weapons were tanks, aircraft missiles, and RPGs on assault trucks—which also meant aircraft were essentially untargetable.

`UnitAgent` controls each individual combat unit. Its core command methods include (see below for more methods):

- Attack target `attack`: specifies the selected weapon, checks whether it still has remaining ammunition, and fires if available.

- Gaussian-noisy directional movement `move_target` and Gaussian-noisy circular movement `move_circle`: both are implemented via a differential step. Specifically, we first compute the direction vector toward the target, construct a rotation matrix using an angle perturbed by Gaussian noise, apply that rotation matrix to the direction vector to obtain a noisy target heading, and then compute the point 100m ahead along that noisy direction from the unit's current position as the movement waypoint for the current step.

`UnitControler` makes per-step decisions for `UnitAgent` and has three distinct decision states (subclasses):

- Path patrol `Seach`: fixes a patrol route `path` along which the unit shuttles back and forth for reconnaissance.
- Point patrol `Patrol`: fixes a center point so the unit orbits around it in circular motion.
- Track and engage `Follow`: first tracks a target by its ID, moving toward the target's last seen position; once the target becomes stationary, the unit maintains circular motion within weapon range so it keeps moving while attacking, until the target disappears from sensors, at which point it stops firing and the commander transitions it to the next state.

`BaseAgent` is the overall commander, with two subclasses `RedAgent` and `BlueAgent` for the Red and Blue sides respectively. Its responsibilities are:

1. Deploying initial positions and ammunition loadouts for each unit (handled by the organizer's program during the actual competition).
2. Assigning initial strategies to each unit: tanks perform search duties, fast-moving units (armored vehicles and missile launchers) perform capture duties, and spare units patrol different areas.
3. When enemy units are detected, selecting idle units (those currently patrolling and not tasked with capture) capable of engaging the target, and switching their state to track-and-engage.

> On the Red side, missile launchers simply bombard the capture point repeatedly in a loop: because missiles can automatically acquire valid targets within a certain radius, they can easily hit enemies without manual guidance.

Below is an overview of each module in the code:

## Constants

Because the default unit IDs are overly verbose, the names are simplified first:

```python
name2aux = {
  'tank': 'MainBattleTank',
  'howitzer': 'Howitzer',
  'infantry': 'Infantry',
  'armor': 'ArmoredTruck',
  'wheel': 'WheeledCmobatTruck',
  'missile': 'missile_truck',
  'plane': 'ShipboardCombat_plane',
}
```

It records initial ammunition loadouts per unit type (`weapon_unit_init`), attack ranges per weapon (`bullet_range`), map boundaries (`map_corner`), the target capture point (`target_lla`), Red and Blue initial coordinates (`red_initial_lla`, `blue_initial_lla`), detection ranges per unit type (`detection_range`), fixed patrol points and search paths (`patrol_point`, `search_path`), and the initial controller assignments for Red and Blue (`red_init_controler`, `blue_init_controler`).

It also includes two helper functions:

- `check_in_boundary`: checks whether a unit is out of bounds.
- `check_weapon2target`: checks whether a given weapon category can engage a target.

## BaseAgent (Commander)

`BaseAgent` has two subclasses, `RedAgent` and `BlueAgent`, serving as the overall commanders for the Red and Blue sides. `BaseAgent` maintains the following attributes:

- `units`, `units_flatten`, `units_id`: `units` is a dictionary mapping each abbreviated unit type name to a list of `UnitAgent` instances of that type; the other two store flattened/indexed representations of `units`.
- `cmd`: a list recording all commands generated by the commander in the current step, aggregating commands from all units.
- `step_num`: records the total number of elapsed steps for time-based strategy transitions.
- `state`: the state dictionary returned by the environment at the current step.
- `detection`: all enemy units detected at the current moment.
- `detection_history`: records the last detected position and timestamp for each enemy unit, keyed by enemy ID.
- `detection_forget_time`: forgetting threshold; if an enemy ID remains undetected continuously beyond this duration, tracking is abandoned.

Methods:

- `deploy`: initializes unit deployment (used only for local testing; initialized by the organizer during the competition).
- `update_state`: updates the internal state using the environment's `state`, updates parameters for every unit in `units`, refreshes `detection_history` in `BaseAgent`, checks for newly detected enemy targets or forgotten units, and updates each unit's state accordingly.

## UnitAgent (Unit)

`UnitAgent` controls an individual combat unit, stored inside the commander's `units` and driven by a `UnitControler`. It maintains the following attributes:

- `name`, `id`: the abbreviated type name and full unit ID.
- `weapons`: a dictionary mapping weapon names to their remaining ammunition and cooldown timers.
- `position`, `position_last`: the unit's current coordinates and its coordinates at the previous step.
- `alive`: indicates whether the unit is still alive.
- `cmd`: references the same command list as its parent commander for appending actions.
- `controler`: the unit's active policy `Controler`, which is one of `SearchControler`, `PatrolControler`, or `FollowControler`.
- `last_patrol_controler`: the previous patrol controller, allowing the unit to resume patrolling after finishing an attack task.
- `rotation_direction`: indicates whether circular movement is clockwise or counterclockwise, used to avoid getting stuck at map boundaries.

Methods:

- `deploy`: deploys the unit (used only for local testing; initialized by the organizer during the competition).
- `move_target`, `move_circle`: Gaussian-noisy point-to-point movement and circular movement, implemented as described in the Core Approach section above.
- `attack`, `find_attack_weapon`: attacks a target and selects a usable weapon from the currently available weapons.
- `update`: updates the unit's state, such as weapon status, survival status, and position.
- `reset`: resets all states.
- `change_state`: transitions the unit's stance, where `0`, `1`, and `2` represent moving, stationary, and concealed states respectively.
- `on_board_action`, `off_board_action`: embarking and disembarking operations for infantry.

## Controler (Unit Policy Control)

`Controler` has three subclasses: `SearchControler` (path patrol), `PatrolControler` (point patrol), and `FollowControler` (track and engage). Their respective behaviors are described in the **Core Approach** section above; their implementations are straightforward and omitted here. Below are the attributes maintained by `Controler`:

- `unit`, `aux_unit`: the primary controlled unit and an auxiliary unit (which can only be an infantry unit, so an armored vehicle and its infantry squad are controlled together as a single entity).
- `mode`: a string indicating the current mode (`search`, `patrol`, or `follow`).
- `boarding`: when `unit` is an armored vehicle, tracks whether it currently carries embarked infantry.

Methods to implement:

- `step(detection)`: determines the unit's concrete action—such as moving or firing—based on current detection information.
- `update_boarding_state`: updates whether infantry are currently embarked.
- `board`: performs infantry boarding; if the distance between the infantry and the vehicle exceeds 200m, the vehicle moves toward the infantry, otherwise it issues the boarding command.

## Summary

No overly complex strategies were designed, and there is plenty of room for improvement, such as:

- Movement actions easily get stuck on steep terrain elevations, relying solely on random noise to escape;
- Enabling attacks on enemy units while they are still moving;
- Improving the Red missile launcher strategy rather than endlessly bombarding a fixed point;
- Adding disembark-and-attack tactics for infantry instead of keeping them inside vehicles all the time;
- Implementing better target-prioritization logic in the commander rather than immediately dispatching units to track and attack upon first detection.

Winning second place in my very first competition was still quite rewarding! 😆

> Unfortunately, in the finals, there seemed to be an issue with the point-patrol coordinates: all of my armored vehicles got stuck at the edge of the map, so once the capturing unit was defeated, no replacement units arrived. The Red side lost, costing us the match.
