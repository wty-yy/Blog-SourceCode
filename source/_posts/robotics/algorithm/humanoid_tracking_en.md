---
title: Humanoid Whole-Body Tracking (WBT) Codebase Analysis
hide: true
lang: en
math: true
category:
  - Robotics
abbrlink: 13726-en
date: 2026-04-20 14:21:28
index_img:
banner_img:
tags:
---

This post examines recent open-source Whole-Body Tracking (WBT) algorithms for the 29-DoF Unitree G1 using retargeted motion capture data, analyzing their observations, rewards, and network design, including:
1. Q. Liao et al., “BeyondMimic: From Motion Tracking to Versatile Humanoid Control via Guided Diffusion,” arXiv.org. Accessed: Mar. 17, 2026. Available: https://arxiv.org/abs/2508.08241v4



## BeyondMimic

The original [GitHub - HybridRobotics/whole_body_tracking](https://github.com/HybridRobotics/whole_body_tracking) repository relies heavily on unnecessary W&B upload features—including uploading the motion data itself, which fails on standard accounts. I created a modified fork at [GitHub - wty-yy-mini/whole_body_tracking](https://github.com/wty-yy-mini/whole_body_tracking); simply follow the steps in the modified `README.md` in order to run it.

Code structure:
{% spoiler "Code Structure" %}
```bash
whole_body_tracking
├── data  # Tracking data
│   ├── dailylife_back_2_3.csv
│   └── dailylife_back_2_3.npz
├── logs  # Training results
│   └── rsl_rl
│       └── g1_flat
│           └── 2026-04-14_16-28-15_dailylife_back_2_3
│               ├── exported
│               │   └── policy.onnx
│               └── model_2500.pt
├── scripts
│   ├── csv_to_npz.py  # Convert qpos csv to npz
│   ├── replay_npz.py  # Visualize tracking data
│   └── rsl_rl
│       ├── cli_args.py
│       ├── play.py
│       └── train.py
└── source
    └── whole_body_tracking
        ├── pyproject.toml
        ├── setup.py
        └── whole_body_tracking
            ├── robots
            │   ├── actuator.py
            │   ├── g1.py
            │   └── smpl.py
            ├── tasks
            │   └── tracking
            │       ├── config
            │       │   ├── g1
            │       │   │   ├── agents
            │       │   │   │   └── rsl_rl_ppo_cfg.py
            │       │   │   └── flat_env_cfg.py
            │       │   └── humanoid
            │       │       ├── agents
            │       │       │   └── rsl_rl_ppo_cfg.py
            │       │       └── flat_env_cfg.py
            │       ├── mdp
            │       │   ├── commands.py
            │       │   ├── events.py
            │       │   ├── observations.py
            │       │   ├── rewards.py
            │       │   └── terminations.py
            │       └── tracking_env_cfg.py
            └── utils
                ├── exporter.py
                └── my_on_policy_runner.py
```
{% endspoiler %}

### Retargeted Motion Data Processing

The retargeted CSV source files—such as the [LAFAN1 Dataset - g1](https://huggingface.co/datasets/lvhaidong/LAFAN1_Retargeting_Dataset/tree/main/g1)—only contain 30 fps `qpos` data with shape `(T, 3+4+29)`, representing:
- `root_pos`: `(x, y, z)`
- `root_rot`: `(x, y, z, w)` quaternion
- `dof`: rotation angles of the 29 joints

The [`csv_to_npz.py`](https://github.com/wty-yy-mini/whole_body_tracking/blob/main/scripts/csv_to_npz.py) script converts the 30 fps CSV file into a 50 fps NPZ file containing the following keys:
- `fps`: 50
- `joint_pos`: `(T, 29)` joint positions
- `joint_vel`: `(T, 29)` joint velocities
- `body_pos_w`: `(T, 30, 3)` position of each body in the world frame
- `body_quat_w`: `(T, 30, 4)` orientation quaternion of each body in the world frame
- `body_lin_vel_w`: `(T, 30, 3)` linear velocity of each body in the world frame
- `body_ang_vel_w`: `(T, 30, 3)` angular velocity of each body in the world frame

The exact computation procedure is as follows:

#### MotionLoader Data Processing

This stage loads the `qpos` data, interpolates it to the target frequency, and differentiates it to obtain velocities.

`MotionLoader` reads the CSV file to extract `qpos`, obtaining the root `pos` and `rot_wxyz` (after quaternion format conversion) relative to the world frame along with the DoF joint positions, and resamples the sequence to the target frequency via interpolation:

Given a time span $[t_0, t_T]$ linearly partitioned at export step $dt = 1/50$ into discrete timestamps $[t_1, t_2, ..., t_N]$, we compute the nearest frame index $i = \lfloor T\frac{t_i}{(t_T - t_0)} \rfloor$ and blending factor $\alpha = T\frac{t_i}{(t_T - t_0)} - i$, and apply two types of interpolation:
- Linear interpolation: `dof_pos`, `root_pos`
- Spherical linear interpolation (SLERP): `root_rot`

The required velocity quantities are then computed:
- `torch.gradient`: computes `root_lin_vel` and `dof_vel`, $x_i = (1-\alpha) t_i + \alpha t_{i+1}$
- $\mathrm{SO}(3)$ rotation differentiation: computes `root_ang_vel`

#### Simulator Forward Kinematics

Using Isaac Sim (MuJoCo would also work), forward kinematics alone is evaluated (without calling `sim.step()`) to obtain **every body's state in the world frame** (the `body_*` fields). Running forward kinematics in the simulator requires:
- root state: `pos`, `rot`, `lin_vel`, `ang_vel`
- dof state: `dof_pos`, `dof_vel`

The core kinematic evaluation flow in IsaacLab is as follows (see the `step` function in [manager_based_env.py](https://github.com/isaac-sim/IsaacLab/blob/main/source/isaaclab/isaaclab/envs/manager_based_rl_env.py)):

There are two main object instances:
- `sim: SimulationContext`: the simulator context wrapper around the backend supported by Isaac Sim (e.g., PhysX).
- `scene: InteractiveScene`: the scene object containing all entities, such as the robot `robot: Articulation`, assets like `ground: AssetBase`, etc.

Here, `scene` serves as the user-facing interface to `sim`: `scene` creates entities in `sim` and updates their states; after `sim` steps physics forward, `scene` refreshes its state so we can read the required data and subsequently command the robot entity through `scene`. Specifically:
- `scene` pushes state updates to `sim`, for example:
    - Writing target states via `robot.write_root_state_to_sim(root_states)` for `root_state` and `robot.write_joint_state_to_sim(joint_pos, joint_vel)` for `joint_state`
    - Calling `scene.write_data_to_sim()`, which invokes each entity's `write_data_to_sim` method to flush pending updates into `sim`
- `sim.step()` advances the physics simulation (not needed here during forward-kinematics visualization/replay)
- `sim.render()` renders the current `sim` viewport
- `scene.update(sim.get_physics_dt())` advances the scene timestamp and updates each entity's state; for instance:
    - For `Articulation`, robot state is fetched directly from `sim` upon access, while `scene.update` only updates required derived buffers such as `joint_acc`

Since `MotionLoader` has already computed all of these quantities at the target frequency, we can write them directly into `sim`, call `scene.update`, and read out the forward kinematics from `Articulation` to obtain the imitation reference data.

### Heuristic Hyperparameter Design

In the appendix `Heuristically Designed Paramters` of the original paper, the authors design the joint PD gains and action scaling factors as follows:

Let $\omega=10\cdot 2\pi$ be the natural frequency (10 Hz), $\xi=2$ be the damping ratio, $I_{\text{rotor},j}$ be the rotor inertia of joint $j$, and $k_{\text{g},j}$ be the gear ratio. Then $I_j = k_{\text{g},j}^2 I_{\text{rotor},j}$ is the reflected inertia (armature) of the joint.

The PD gains for joint $j$ are defined as $k_{\text{p},j} = I_j\omega^2$ and $k_{\text{d},j} = 2I_j\xi\omega$.

The action scaling factor is computed as $\alpha_j = \frac{\tau_{\text{max},j}}{4k_{\text{p},j}}$.

In the codebase, see the top and bottom of [GitHub - whole_body_tracking/robots/g1.py](https://github.com/wty-yy-mini/whole_body_tracking/blob/main/source/whole_body_tracking/whole_body_tracking/robots/g1.py). The benefit of this formulation is that it eliminates manual gain tuning and derives principled PD gains directly from the robot's physical parameters for both training and real-world deployment.

The **rationale behind this PD design** is as follows.

Let $q^*$ be the target position and $e=q-q^*$ be the position error, so $\dot{e} = \dot{q}$ and $\ddot{e} = \ddot{q}$. The joint dynamics equation is:
$$
\begin{aligned}
I\ddot{q} + k_{\text{d}}\dot{q} + k_{\text{p}}(q-q^*) =&\ 0\\
I\ddot{e} + k_{\text{d}}\dot{e} + k_{\text{p}}e =&\ 0
\end{aligned}
$$
Substituting the heuristic PD gains yields:
$$
\begin{aligned}
I\ddot{e} + 2I\xi\omega\dot{e} + I\omega^2 e =&\ 0\\
\ddot{e} + 2\xi\omega\dot{e} + \omega^2 e =&\ 0
\end{aligned}
$$
This is a standard second-order linear ODE in $e$ parameterized by $\omega$ and $\xi$, which offers two key advantages:

1. Normalizes across physical differences between joints by canceling out the joint-specific inertia $I_j$.
2. Unifies tuning into two interpretable hyperparameters: $\omega$ controls how fast a joint responds, and $\xi$ controls damping ($\xi < 1$ produces spring-like oscillation, while $\xi > 1$ yields a smooth, overdamped transition to the target position).

[Gemini-Generated Visualization Demo](/posts/13727/)

### Environment Command Sampling

A timestamp is sampled from the trajectory as the starting time of the current tracking episode, and the robot state is reset directly to the corresponding reference state with added randomization:
- `joint_pos`: uniform random offset in `(-0.1, 0.1)` rad
- root linear and angular velocities: uniform random offsets sampled from the following ranges:
    ```python
    VELOCITY_RANGE = {
        "x": (-0.5, 0.5),
        "y": (-0.5, 0.5),
        "z": (-0.2, 0.2),
        "roll": (-0.52, 0.52),
        "pitch": (-0.52, 0.52),
        "yaw": (-0.78, 0.78),
    }
    ```

Adaptive Sampling: The trajectory is partitioned into 1-second bins that track previous tracking failure counts, smoothed via an exponential moving average (EMA coefficient `0.001`). Starting timestamps are then drawn from a multinomial distribution over these bins.

A non-causal 1D convolution (looking only at subsequent bins, analogous to how a causal Transformer attends only to preceding tokens) can also be applied over a window of length $K$ to compute weighted bin probabilities—intuitively allowing a failure at the current timestamp to increase sampling probability for preceding timestamps—using an exponential kernel:
$$
k = [1,\lambda, \lambda^2, ..., \lambda^{K-1}]
$$

However, in the codebase the window length is set to $K=1$, so this non-causal exponential weighting is effectively unused.

### Observations

The observations provided in BeyondMimic **cannot be deployed directly on real hardware**; the hardware-deployable version in Unitree's `unitree_rl_lab` removes `motion_anchor_pos_b` and `base_lin_vel`.

None of the observations below use frame stacking.

#### Actor Observations

| Variable | Dim | Description | Noisy |
| --- | --- | --- | --- |
| `command` | 29+29 | Target joint positions `joint_pos` and velocities `joint_vel` | No |
| `motion_anchor_pos_b` | 3 | Target anchor position in the robot's current anchor frame | Yes |
| `motion_anchor_ori_b` | 6 | First two columns of the target anchor rotation matrix in the robot's current anchor frame | Yes |
| `base_lin_vel` | 3 | Root linear velocity in the robot body frame | Yes |
| `base_ang_vel` | 3 | Root angular velocity in the robot body frame | Yes |
| `joint_pos_rel` | 29 | Joint position offset relative to the default pose | Yes |
| `joint_vel` | 29 | Joint velocities | Yes |
| `last_actions` | 29 | Actions from the previous step | No |

> Both linear and angular velocities are measured relative to the world frame and transformed into the robot's body frame.

This totals `58 + 3 + 6 + 3 + 3 + 29 + 29 + 29 = 160` dimensions. Here, `anchor_body` refers to `torso_link` (the robot's torso). Note that `torso_link` is not the root; on the G1, the default root is `pelvis`, connected via the following kinematic chain:
```txt
pelvis  (root/base)
  -> waist_yaw_link
    -> waist_roll_link
      -> torso_link
```

#### Critic Privileged Observations

| Variable | Dim | Description |
| --- | --- | --- |
| Noise-free Actor Observations | 160 | All actor terms without noise |
| `body_pos` | 14 * 3 | Positions of the 14 key bodies in the robot's current anchor frame |
| `body_ori` | 14 * 6 | First two columns of the rotation matrices of the 14 key bodies in the robot's current anchor frame |

This totals `160 + 14*3 + 14*6 = 286` dimensions. The 14 key bodies configured in `MotionCommand.motion.body_names` are:

```python
# Lower body
pelvis
left_hip_roll_link      # hip
left_knee_link          # knee
left_ankle_roll_link    # ankle
right_hip_roll_link
right_knee_link
right_ankle_roll_link
# Torso
torso_link
# Upper body
left_shoulder_roll_link # shoulder
left_elbow_link         # elbow
left_wrist_yaw_link     # wrist
right_shoulder_roll_link
right_elbow_link
right_wrist_yaw_link
```

### Rewards

#### Preliminaries

First, we introduce the Gaussian-shaped exponential reward. Given $N$ state error vectors $e_i$ between the current and target states, let the mean squared error be $\bar{e}=\frac{1}{N}\sum_{i=1}^{N}||e_i||^2$. Modeling it with a zero-mean Gaussian with variance $\sigma^2$, $\bar{e}\sim\mathcal{N}(0,\sigma^2)$, the Gaussian-shaped exponential reward (omitting constant normalization factors) is defined as:
$$
r_{\text{Gauss}}(\bar{e},\sigma) = \exp\left(-\frac{\bar{e}}{\sigma^2}\right)
$$

Let the minimum rotation angle between two rotation matrices $R_1, R_2$ be (which can equivalently be computed from quaternions):
$$
\Theta(R_1, R_2) = \arccos\left(\frac{\text{trace}(R_1^TR_2) - 1}{2}\right)
$$

We also define the following notation for the reward terms below:

At the current timestep, body $i$ in the reference motion has world-frame position $p_i^{\text{ref}}=\left[p_{x,i}^{\text{ref}}, p_{y,i}^{\text{ref}}, p_{z,i}^{\text{ref}}\right]$ and rotation matrix $R_i^{\text{ref}}$.
Body $i$ of the simulated robot has world-frame position $p_i=\left[p_{x,i}, p_{y,i}, p_{z,i}\right]$ and rotation matrix $R_i$.

One body is designated as the anchor (`torso_link` in the code), whose index is denoted $i_{\text{a}}$.

---

There are 9 reward terms in total, grouped as follows:

#### Anchor Body Pose Error

Position error: $0.5 \cdot r_{\text{Gauss}}(||p_{i_{\text{a}}}^{\text{ref}} - p_{i_{\text{a}}}||^2, 0.3)$

Orientation error: $0.5 \cdot r_{\text{Gauss}}(\Theta(R_{i_{\text{a}}}^{\text{ref}}, R_{i_{\text{a}}})^2, 0.4)$

#### Reference Body Pose Error

Because the robot inevitably accumulates global position and orientation drift during rollout, position and rotation compensation must be introduced. BeyondMimic computes this compensation as follows:

- Position compensation: $p_{\Delta}=\left[p_{x,i_{\text{a}}}, p_{y,i_{\text{a}}}, p^{\text{ref}}_{z,i_{\text{a}}}\right]$. Note that only the z-axis uses the reference position, enforcing that the robot maintains the reference height.
- Rotation compensation: $R_{\Delta} = R_z\left(\text{yaw}\left(R_{i_{\text{a}}}(R_{i_{\text{a}}}^{\text{ref}})^{-1}\right)\right)$, where only yaw rotation around the z-axis is compensated ($\text{yaw}$ extracts the z-axis yaw angle from a rotation matrix, and $R_z(\theta)$ is the rotation matrix about the z-axis by angle $\theta$).

Together, $(p_{\Delta}, R_{\Delta})$ forms an affine rigid transformation (translation + rotation) applied to shift the reference bodies into the robot-aligned frame. The desired world-frame position and orientation of body $i$ are:

$$
\begin{cases}
p_i^{\text{des}} = p_{\Delta} + R_{\Delta}\left(p_i^{\text{ref}}-p_{i_\text{a}}^{\text{ref}}\right)\\
R_i^{\text{des}} = R_{\Delta}R_i^{\text{ref}}
\end{cases}
$$

Using the 14 key bodies defined in [Observations - Critic Privileged Observations](./#critic-privileged-observations), indexed by $\{i_{\text{key}}\}_{i_{\text{key}}=1}^{N_{\text{key}}}$, the body pose tracking rewards are defined as:

- Compensated position error: $r_{\text{Gauss}}\left(\frac{1}{N_{\text{key}}}\sum_{i_{\text{key}}} ||p_{i_{\text{key}}}^{\text{des}} - p_{i_{\text{key}}}||^2, 0.3\right)$
- Compensated orientation error: $r_{\text{Gauss}}\left(\frac{1}{N_{\text{key}}}\sum_{i_{\text{key}}} \Theta(R_{i_{\text{key}}}^{\text{des}}, R_{i_{\text{key}}})^2, 0.4\right)$
- Global linear velocity error: $r_{\text{Gauss}}\left(\frac{1}{N_{\text{key}}}\sum_{i_{\text{key}}} ||v_{i_{\text{key}}}^{\text{ref}} - v_{i_{\text{key}}}||^2, 1.0\right)$
- Global angular velocity error: $r_{\text{Gauss}}\left(\frac{1}{N_{\text{key}}}\sum_{i_{\text{key}}} ||\omega_{i_{\text{key}}}^{\text{ref}} - \omega_{i_{\text{key}}}||^2, 3.14\right)$

#### Regularization Rewards

- L2 first-order action rate penalty: $-0.1 \cdot ||a_t - a_{t-1}||^2$
- L1 soft joint limit penalty: $-10 \cdot |\text{radians by which } q_t \text{ exceeds soft joint limits}|$
- Undesired contact penalty: $-0.1 \cdot |\text{number of non-foot/non-hand bodies with contact force} > 1\text{ N over the past 3 physics steps}|$

### Domain Randomization

#### Physical Contact Parameters (Physics Material)

IsaacLab's built-in `randomize_rigid_body_material` function is used to randomize surface contact properties across all rigid bodies of the robot with the following ranges:
- Static friction: $[0.3, 1.6]$
- Dynamic friction: $[0.3, 1.2]$
- Restitution: $[0.0, 0.5]$
- Number of random material buckets: $64$ (pre-generated upfront and randomly assigned to environments)
- Resampling frequency: once at environment/robot initialization

Notably, for each robot instance in an environment, every body's collision geometry (referred to as a collision shape in Isaac Sim) samples a material bucket independently, rather than sharing a single material tuple across all bodies as in Isaac Gym. The bucket count is capped because PhysX supports at most 64,000 distinct physics materials within a single scene.

The default physics material is configured in `ManagerBasedRLEnvCfg.sim.physics_material`:
```python
static_friction: float = 0.5
dynamic_friction: float = 0.5
restitution: float = 0.0
friction_combine_mode: Literal["average", "min", "multiply", "max"] = "average"
```

#### Default Joint Positions

- Randomizes the default joint positions across all joints with an offset in $[-0.01, 0.01]$
- Resampling frequency: once at initialization

This domain randomization accounts for zero-point joint calibration errors, since default joint positions are used to compute relative joint positions in `joint_pos_rel` and when executing actions via `JointPositionActionCfg(use_default_offset=True)`.

#### Random Torso Center-of-Mass Offset

Sampled independently per environment, applying a center-of-mass (CoM) offset exclusively to the torso within the following bounds (in meters):

- $\mathrm{d}x \in (-0.025, 0.025)$
- $\mathrm{d}y \in (-0.05, 0.05)$
- $\mathrm{d}z \in (-0.05, 0.05)$
- Resampling frequency: once at initialization

This likely models payload or mass distribution variations on the torso.

#### Random External Velocity Perturbations

Rather than integrating actual external forces, random velocity perturbations are applied directly to the root linear and angular velocities:

- Trigger interval: $(1.0, 3.0)$ s
- Root velocity perturbation ranges match those used in [Environment Command Sampling](./#environment-command-sampling)

### Termination Conditions

- Absolute difference between the world-frame z-coordinates of the anchor and reference anchor exceeds $0.25$
- Absolute difference between the z-components of the projected gravity vectors in the local frames of the anchor and reference anchor exceeds $0.8$ (the z-component of projected gravity is yaw-invariant)
- Absolute difference between the world-frame z-coordinates of any end-effector body (the 4 hands and feet) and its compensated reference body exceeds $0.25$
