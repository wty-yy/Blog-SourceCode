---
title: Isaac Sim Notes
hide: true
lang: en
math: true
abbrlink: 53877-en
date: 2025-04-17 15:58:37
index_img:
banner_img:
category:
- Robotics
- Simulator
tags:
---

These notes are based on Isaac Sim 4.5.0, referencing the [official documentation](https://docs.isaacsim.omniverse.nvidia.com/latest/index.html). All examples from this blog are available at [wty-yy/isaac-sim-use-cases](https://github.com/wty-yy/isaac-sim-use-cases).

The official Isaac Sim documentation contains a wealth of code samples and tutorials, though they can feel somewhat scattered. Here, I reorganize the workflow and summarize the key concepts. First, here are the essential documentation and reference links:

1. Latest 4.5.0 Isaac Sim documentation: [Isaac Sim Documentation](https://docs.isaacsim.omniverse.nvidia.com/latest/index.html)
2. Legacy 4.2.0 Isaac Sim documentation: [Isaac Sim 4.2.0 (OLD)](https://docs.omniverse.nvidia.com/isaacsim/latest/index.html)
3. Official extensions documentation: [Omniverse Extensions](https://docs.omniverse.nvidia.com/extensions/latest/index.html)
4. Official USD editor documentation: [Omniverse Kit](https://docs.omniverse.nvidia.com/kit/docs/kit-manual/latest/guide/kit_overview.html)
5. Glossary: [Reference Glossary](https://docs.isaacsim.omniverse.nvidia.com/latest/reference_material/reference_glossary.html)

> If anything in the 4.5.0 docs feels unclear—especially GUI operations—check the 4.2.0 tutorials, which include more animated GIFs and visual walkthroughs.

## Installation
First, you need a machine with an NVIDIA GPU (RTX 3070 or higher). You can verify hardware compatibility in [Isaac Sim Requirements](https://docs.isaacsim.omniverse.nvidia.com/latest/installation/requirements.html).

Installing Isaac Sim: starting from `4.5.0`, prebuilt Isaac Sim executables can be downloaded directly from the official site for both Linux and Windows. All steps below were performed on Ubuntu 24.04 (Windows should be largely similar). There are three common installation methods:

> If you already use Conda, the second method (`pip`) is recommended for convenience—and if you later install [IsaacLab](https://isaac-sim.github.io/IsaacLab/main/index.html) for reinforcement learning, you can install it directly on top of the same environment.

1. Binary package: [Download Isaac Sim](https://docs.isaacsim.omniverse.nvidia.com/latest/installation/download.html)
    - After installing, you can also set up a Conda environment following [Advanced: Running with Anaconda](https://docs.isaacsim.omniverse.nvidia.com/latest/installation/install_python.html#advanced-running-with-anaconda).
    - **Recommended post-setup for Conda**: Running `source $ISAAC_PATH/setup_conda_env.sh` manually every time you activate the environment is tedious. You can automate it on environment activation:
        ```bash
        conda activate isaac-sim
        cd $CONDA_PREFIX/etc/conda/activate.d
        vim isaacsim_hook.sh
        # ================= Add the following to the file =================
        #!/bin/bash
        source <replace-with-IsaacSim-install-path>/setup_conda_env.sh
        ```
        This automatically loads Isaac Sim's environment variables whenever you activate the Conda environment.
2. Installing via `pip` into an environment: [Install Isaac Sim using PIP](https://docs.isaacsim.omniverse.nvidia.com/latest/installation/install_python.html#install-isaac-sim-using-pip). This installs Isaac Sim inside Conda's `site-packages` directory, making the files slightly harder to locate, though there are otherwise no drawbacks.
3. Docker installation: [Install Container](https://docs.isaacsim.omniverse.nvidia.com/latest/installation/install_container.html)

**Notes**:
1. The very first launch of Isaac Sim is quite slow because it compiles a large number of shaders and files. You can watch CPU usage in a system monitor—once CPU utilization drops, compilation is complete.
2. Keep your network proxy/VPN active when using Isaac Sim, as it may need to download robot and environment assets from Omniverse Nucleus servers; otherwise it may appear to hang. You can monitor network download traffic to check whether Isaac Sim is actively fetching assets or stuck.

## Fundamentals
### Isaac Sim Architecture
#### Workflows
According to [IsaacSim/workflows](https://docs.isaacsim.omniverse.nvidia.com/latest/introduction/workflows.html), Isaac Sim can be driven in three ways:
1. Interactive GUI:
    - Launch: If installed via `pip`, simply run `isaacsim`. If installed from the binary package, run `./isaac-sim.sh` in the installation directory to open the GUI.
    - Recommended tutorials: Follow [GUI/tutorial](https://docs.isaacsim.omniverse.nvidia.com/latest/gui/index.html#tutorials) to build a simple mobile robot (the legacy 4.2.0 tutorial [Build Your First Virtual World](https://docs.omniverse.nvidia.com/isaacsim/latest/gui_tutorials/index.html) covers the same material with more animated GIFs). Whenever you encounter an unfamiliar panel, consult [GUI/Windows](https://docs.isaacsim.omniverse.nvidia.com/latest/gui/index.html#windows).
    - Use case: Convenient for inspecting and editing robot models, assembling scenes, and visually debugging while running Python code.
2. Extensions:
    - Launch:
        - Using the Interactive Examples extension: see the official guide [Interactive Examples](https://docs.isaacsim.omniverse.nvidia.com/latest/introduction/examples.html#interactive-examples), or check [wty-yy/isaac-sim-use-cases: Interactive Usage](https://github.com/wty-yy/isaac-sim-use-cases/blob/master/interactive/README.md) for how to create and launch custom scripts.
        - Other extensions: Every panel in the GUI can be thought of as an extension, managed under `Window > Extensions`.
    - Recommended tutorials:
        - Controlling the simulation via Python scripts: read through [Core API Tutorial Series](https://docs.isaacsim.omniverse.nvidia.com/latest/core_api_tutorials/index.html#core-api-tutorial-series).
        - Sample exploration: browse examples of interest in [Examples Reference Table](https://docs.isaacsim.omniverse.nvidia.com/latest/introduction/menu_examples.html#examples-reference-table).
        - Writing extensions: [Extension Template Generator](https://docs.isaacsim.omniverse.nvidia.com/latest/utilities/extension_template_generator.html).
        - OmniGraph tutorials: [Omniverse Extensions/OmniGraph](https://docs.omniverse.nvidia.com/extensions/latest/ext_omnigraph.html).
    - Use case: When you edit code, Interactive Examples hot-reloads immediately; clicking `LOAD` applies your changes right away, making it ideal for iterating on scripts and testing robots.
3. Standalone Python:
    - Launch:
        - Run directly via `python.sh <script_path>` (`python.bat` on Windows).
        - **Recommended**: Launch from a Conda environment (following either the **Binary package** or **pip** method in [Installation](./#installation)), activate `isaac-sim`, and run `python <script_path>`.
    - Recommended tutorials: Under `$ISAAC_PATH/standalone_examples/api` in the Isaac Sim installation directory, you will find standalone API examples for each extension.
    - Use case: Launches the simulation directly from Python. The downside is startup overhead per run, so it is most commonly used for RL training.
#### Key Concepts and Core API Relationships
![Core API call relationships diagram](/figures/robotics/simulator/isaac_sim_note/WorldSceneStage.png)

The official [Core API Overview](https://docs.isaacsim.omniverse.nvidia.com/latest/python_scripting/core_api_overview.html#application-vs-simulation-vs-world-vs-scene-vs-stage) introduces all these interfaces. Below is my mental model based on how they fit together in code:
- `Prim` (Primitive): Represents an object's intrinsic definition, such as mass, geometry, and joint connections.
- `Attri` (Attribute): Represents an object's runtime properties in the environment, such as position, orientation, velocity, and acceleration.
- `USD`: Contains `Prim`s and their corresponding `Attri`s—that is, object descriptions along with transforms and metadata (a USD file acts as a `Stage`, and can also be referenced into another `Stage`/USD).
- `Simulation`: Updates `Prim` attributes (`Attri`) according to simulation logic and physics.
- `Stage`: Manages all `Prim`s and their associated `Attri`s.
- `World`: Manages both `Simulation` and `Stage`, binding them together into a runnable simulation scene with start/reset controls.
- `Scene`: Manages `Prim`s and `Attri`s at a higher level—adding `Prim`s to the `Stage`, initializing attributes, and assigning `prim_path`s.
- `App`: Top-level management of the `Simulation`, handling rendering and user interaction (adding objects, pausing/stepping the simulation, etc.).

I summarize these relationships in the diagram below; the common API sections later in this post follow the same breakdown:
![Isaac Sim Core API relationship graph](/figures/robotics/simulator/isaac_sim_note/isaac_sim_core_api_graph.drawio.png)

## Common GUI Operations
### Keyboard Shortcuts
Reference: [isaacsim/reference_keyboard_shortcuts](https://docs.isaacsim.omniverse.nvidia.com/latest/gui/reference_keyboard_shortcuts.html)

Viewport navigation (see [Ext/Viewport/navigation](https://docs.omniverse.nvidia.com/extensions/latest/ext_core/ext_viewport/navigation.html)):
- Minecraft-style Creative Fly Mode:
    - `Right-click + W/S/A/D`: Fly forward/backward/left/right
    - `Right-click + Q/E`: Move down/up
    - `Right-click + Scroll / Ctrl / Shift`: Adjust / decrease / increase fly speed
- Focus on an object: Select the object and press `F`
- Capture Viewport screenshots:
    - `F10`: Capture the current viewport frame to `~/Documents/Kit/shared/screenshots`
    - Continuous frame capture: See [Ext/Movie Capture](https://docs.omniverse.nvidia.com/extensions/latest/ext_core/ext_movie-capture.html)
### Tips
- Persistent Menus: Every menu in Isaac Sim can be torn off by clicking the horizontal bar at the top and dragging it out, keeping it permanently visible. See [Ext/viewport/Persistent Menus](https://docs.omniverse.nvidia.com/extensions/latest/ext_core/ext_viewport/persistent-menus.html).
- Left Toolbar:
    - Transform Manipulator: See [Ext/Viewport/Transform Manipulator](https://docs.omniverse.nvidia.com/extensions/latest/ext_core/ext_viewport/transform-manipulator.html). Includes Translation (`W`), Rotation (`E`), and Scale (`R`).
        Translation and Rotation have two coordinate modes—**Local** and **Global** (toggle by pressing the same shortcut twice, or clicking the small triangle `>` under the gizmo after selecting an object and clicking the globe icon). They transform relative to the object's local frame or the world frame, respectively. To see the difference, add a Cube, rotate it to an arbitrary angle, and toggle between Local and Global.
    - Transform Context Menu: See [Ext/Viewport/Transform Context Menu](https://docs.omniverse.nvidia.com/extensions/latest/ext_core/ext_viewport/transform-context-menu.html). Clicking the small `>` triangle opens the context toolbar, containing space switching (Local/Global), Snapping (`S`), and pivot/coordinate toggles.
        To use Snapping, right-click the magnet icon on the left toolbar and choose `Grid`, `Prim`, or `Surface` mode so translation snaps to the selected constraint.
- Saving USD files and importing only the robot as a reference: See [USD/Working with USD](https://docs.isaacsim.omniverse.nvidia.com/latest/omniverse_usd/intro_to_usd.html#isaac-sim-app-tutorial-intro-usd). Before saving a USD, isolate the robot under its own root `Xform` (in the Stage tree, drag the robot's `Xform` to the top level, or select it and click `Edit > Unparent`), then right-click the `Xform` and select `Set as Default Prim`. When importing via `Add Reference` or Python later, only contents under `defaultPrim` will be loaded.

    There are two ways to add a reference in the GUI:
    1. Top-left menu: `File > Add Reference` and select the USD file.
    2. Open the `Content` browser at the bottom (or `Window > Browsers > Content`), locate the USD file, right-click it, and choose `Add at Current Selection`.
- Joint Visualization: When adding a `RevoluteJoint` manually, it helps to visualize its axis and frames. Click the eye icon in the top Viewport toolbar > `Show By Type > Physics > Joints`.

## Important Notes
URDF, MJCF, and USD are all configuration formats for describing robots (the latter two can also encode rich environment data). Each uses different terminology for rigid body components:
| URDF | MJCF | USD |
| - | - | - |
| Link | Body | Rigid |
### Joint Definition
In URDF and MJCF files, links/bodies form a strict parent-child hierarchy, where a child link's frame is defined relative to its parent link via a coordinate transform. Consequently, defining a joint only requires specifying the joint frame relative to the parent link.

> The experiment below assumes you know how to add a `RevoluteJoint`. Complete [Assemble a Simple Robot](https://docs.isaacsim.omniverse.nvidia.com/latest/gui/tutorial_gui_simple_robot.html) first. The USD file used in this experiment is [revolute_joint.usd](https://github.com/wty-yy/isaac-sim-use-cases/blob/master/usd_demos/revolute_joint.usd).

In USD, however, rigid bodies do not inherently encode relative parent-child transforms between one another—each rigid body's pose is stored independently. To define a joint, you bind two rigid bodies as parent and child (`body0` and `body1`) and specify the joint frame relative to both, resulting in two transforms in Isaac Sim:
- `Local Position/Rotation 0`: Transform from `body0` (parent frame) to the joint frame, denoted $R_1$
- `Local Position/Rotation 1`: Transform from `body1` (child frame) to the joint frame, denoted $R_2$

Thus, the transform from the parent frame to the child frame implied by the joint is $R_1 R_2^{-1}$ (note that both $R_1$ and $R_2$ target the joint frame).

Since the child body's pose is already defined independently in USD, what happens if the joint's implied transform conflicts with it? See the video below:

{%
    dplayer
    "url=/figures/robotics/simulator/isaac_sim_note/revolute_joint_missing_position.mp4"
    "loop=yes"  // loop playback
    "theme=#FADFA3"   // theme color
    "autoplay=true"  // autoplay
    "screenshot=true" // allow screenshot
    "hotkey=true" // enable hotkeys (e.g., space to pause)
    "preload=auto" // preload mode
    "volume=0.9"  // initial volume
    "playbackSpeed=1"// playback speed (1x, 1.5x, 2x, etc.)
    "lang=en"// language
    "mutex=true"// pause other players when playing
%}

> To display joint frames, enable Joint Visualization as described in [Common GUI Operations / Tips](./#tips).

When the child frame computed by the joint mismatches the child rigid body's pose in USD, a blue wireframe indicates the joint's expected pose while green shows the actual USD pose. As soon as simulation starts, the physics solver applies a huge impulse to snap the child body to the expected pose—which is almost never what you want.

Computing $R_2$ manually from $R_1$ to match the current USD pose is tedious. Instead, move and rotate the joint frame directly using the left-toolbar Translation/Rotation gizmos—Isaac Sim automatically updates both $R_1$ and $R_2$ to stay consistent with the child body's current pose. If you need exact coordinates, drag it close with the gizmo first and then fine-tune the numerical fields.

## Common APIs
### Simulation
In standalone scripts, **you must instantiate `SimulationApp` before importing any other `isaacsim.*` packages so those modules become available**, and configure whether to run with the GUI enabled (see the source code for full configuration options):
```python
from isaacsim.simulation_app import SimulationApp
SimulationApp({"headless": False})
```

### World
```python
from isaacsim.core.api.world import World
world = World(
    physics_dt=None,  # Physics step size, defaults to 60 Hz
    rendering_dt=None,  # Rendering step size (camera rendering, etc.; also runs in headless mode), defaults to 60 Hz
    stage_units_in_meters=None,  # Unit scale factor, defaults to 0.01 (centimeters)
    backend='numpy',  # [numpy, torch, warp], defaults to numpy
    device=None  # Execution device when using torch or warp: cpu / cuda / cuda:0
)
# Common usage
world = World(stage_units_in_meters=1.0)
world = World(stage_units_in_meters=1.0, backend='torch', device='cuda')
```

#### Environment Stepping
```python
world.step(render=True)  # Whether to run a rendering step; if False, only steps physics
world.render()  # Run a rendering step only
world.stop()  # Pause the simulation; both physics and rendering steps become 0
```
Let the rendering step size be $\delta_{render}$ and the physics step size be $\delta_{physics}$.
`world.step(render=True)` behaves in two regimes:
- When $\delta_{render} \geqslant \delta_{physics}$: it executes $\lfloor\delta_{render}/\delta_{physics}\rfloor$ physics steps, followed by one rendering step.
- When $\delta_{render} < \delta_{physics}$: it executes only one rendering step per call; after accumulating $\lceil\delta_{physics}/\delta_{render}\rceil - 1$ rendering steps, the next call executes one physics step and one rendering step.

For reference test code, see `${ISAAC_PATH}/standalone_examples/api/isaacsim.core.api/time_stepping.py`.

#### GUI FPS Calculation
Given physics step size $\delta_{physics}$, rendering step size $\delta_{render}$, physics step compute time $T_{physics}$, and rendering step compute time $T_{render}$, the FPS displayed in the GUI is:
$$
\text{FPS}_{gui}=\frac{1}{\frac{T_{physics}}{\delta_{physics}} + \frac{T_{render}}{\delta_{render}}}
$$


### Scene
`Scene` adds `XForm` objects (wrapping `Prim` and `Attri`) to the `Stage` via `scene.add(obj: SingleXFormPrim)`. Helpers in `utils` can construct various standard primitives as `SingleXFormPrim` instances:
```python
from isaacsim.core.api.scenes import Scene
scene = Scene()
```
#### Creating a Ground Plane
```python
scene.add_ground_plane(color=np.array([1,1,1]))
scene.add_default_ground_plane()
```

### Stage
`stage` is a USD stage handle. To add USD objects manually to `stage`, obtain the handle first and then use the APIs covered in [pxr-usd-api](./#pxr-usd-api):
```python
import omni.usd  # Obtain the C++ stage handle
stage = omni.usd.get_context().get_stage()
```

Other useful helpers:
```python
from isaacsim.core.utils.stage import add_reference_to_stage, get_stage_units
```
- `add_reference_to_stage(usd_path, prim_path)`: Adds another USD file as a reference in the current Stage (placed at the origin by default).
- `get_stage_units`: Returns the unit scale of the current Stage (`default_units / get_stage_units()` converts into Stage units; defaults to `1.0` when `stage_units_in_meters=1.0`).

### Replicator
Replicator enables spawning randomized instances—varying environment lighting, surface materials, object poses, etc.—for Synthetic Data Generation (SDG) and data augmentation. A major convenience is that it provides simple Python APIs to create common USD primitives (boxes, ellipsoids, lights, cameras, etc.) without having to call the low-level `pxr` C++ bindings directly (which lack IDE autocompletion and require checking the [pxr-usd-api docs](https://docs.omniverse.nvidia.com/kit/docs/pxr-usd-api/latest/pxr.html)).

Official tutorials:
- Latest tutorial: [Isaac Sim Doc/Replicator](https://docs.isaacsim.omniverse.nvidia.com/latest/replicator_tutorials/index.html)
- Legacy tutorial: [Omniverse Extensions/Replicator](https://docs.omniverse.nvidia.com/extensions/latest/ext_replicator.html)

#### Creating Environment Lighting
```python
import omni.replicator.core as rep
```

### Utils
#### Setting the Initial Default Camera View
```python
from isaacsim.core.utils.viewports import set_camera_view
set_camera_view(eye=(10, 10, 10), target=(0, 0, 0))
```
For Interactive scripts, call this inside `setup_post_load`; for Standalone scripts, call it before `world.reset()`.
#### Creating a Cuboid
```python
from isaacsim.core.api.scenes import Scene
from scipy.spatial.transform import Rotation as R  # Needed for quaternion conversion

self.scene: Scene = self.world.scene
# Convert Euler angles to quaternion (w, x, y, z)
euler_angles = [0, 45, 30]
quat = R.from_euler('xyz', euler_angles, degrees=True).as_quat()[[3, 0, 1, 2]]
# Instantiate cuboid
cube1 = DynamicCuboid(
    prim_path="/World/Cube1", name='Cube1', color=np.array([0, 1, 0]),
    position=np.array([0, 0, 4]), scale=np.array([2, 3, 1]),
    orientation=np.array(quat)
)
# Add to scene
self.scene.add(cube1)
```

### pxr-usd-api
`pxr` is the Python binding for OpenUSD's C++ API:
- Python API (signatures only): [pxr-usd-api](https://docs.omniverse.nvidia.com/kit/docs/pxr-usd-api/latest/pxr.html)
- Full C++ API reference: [openusd-api](https://openusd.org/release/api/index.html)
- C++ API class index: [openusd-api/classes](https://openusd.org/release/api/classes.html)
- Python vs. C++ naming conventions: [USD/api-notes](https://developer.nvidia.com/usd/apinotes)

Functions in `pxr` operate directly on a `stage` handle, obtained after app startup via `stage = omni.usd.get_context().get_stage()`.

For full code examples, see [wty-yy/isaac-sim-use-cases - pxr_demos](https://github.com/wty-yy/isaac-sim-use-cases/tree/master/interactive/my_hello_world/pxr_demos).

You can inspect available classes and methods with `dir()`:
```python
from pxr import UsdLux
print(dir(UsdLux))
# Output:
# ['BlackbodyTemperatureAsRgb', 'BoundableLightBase', 'CylinderLight', 'DiskLight', 'DistantLight', 'DomeLight', 'GeometryLight', 'LightAPI', 'LightFilter', 'LightListAPI', 'ListAPI', 'MeshLightAPI', 'NonboundableLightBase', 'PluginLight', 'PluginLightFilter', 'PortalLight', 'RectLight', 'ShadowAPI', 'ShapingAPI', 'SphereLight', 'Tokens', 'VolumeLightAPI', '_CanApplyResult', '__MFB_FULL_PACKAGE_NAME', '__builtins__', '__cached__', '__doc__', '__file__', '__loader__', '__name__', '__package__', '__path__', '__spec__']
```

Example script: [wty-yy/isaac-sim-use-cases/pxr_demos/pxr_demo.py](https://github.com/wty-yy/isaac-sim-use-cases/blob/master/interactive/my_hello_world/pxr_demos/pxr_demo.py)

#### Creating Lights
```python
from pxr import UsdLux, Sdf, Gf

# Get UsdStagePtr
stage = omni.usd.get_context().get_stage()

# Create a distant (directional) light
light_path = "/World/DistantLight"  # Set prim_path
light = UsdLux.DistantLight.Define(self.stage, Sdf.Path(light_path))  # Create DistantLight instance
light.CreateIntensityAttr(2e5)  # Set light intensity
light.CreateColorAttr(Gf.Vec3f(0.2, 0.1, 0.5))  # Set RGB color
light.AddRotateXYZOp().Set(Gf.Vec3f(-45, 0, 0))  # Set rotation


# Create a sphere light
light_path = "/World/SphereLight"  # Set prim_path
light = UsdLux.SphereLight.Define(stage, Sdf.Path(light_path))  # Create SphereLight instance
light.CreateIntensityAttr(2e5)  # Set light intensity
light.CreateColorAttr(Gf.Vec3f(0, 1, 1))  # Set RGB color
light.AddScaleOp().Set(Gf.Vec3f(3, 1, 3))  # Set scale
light.AddTranslateOp().Set(Gf.Vec3f(2, 0, 2))  # Set translation
```

#### Creating a Plane
```python
# Create a plane
plane_path = "/World/Plane"  # Set prim_path
plane = UsdGeom.Plane.Define(self.stage, Sdf.Path(plane_path))  # Create Plane instance
plane.CreateLengthAttr(10)  # Length along y (when normal is Z)
plane.CreateWidthAttr(20)  # Width along x (when normal is Z)
plane.CreateAxisAttr('Z')  # Normal axis ['X', 'Y', 'Z']
UsdPhysics.CollisionAPI.Apply(plane.GetPrim())  # Apply default collision API
```

#### Creating a Cuboid
Using `pxr` directly to create collision-enabled objects is not recommended—the default collision parameters differ from Isaac Sim's defaults and can cause tunneling/penetration bugs. Prefer [`isaacsim.core.api.scenes.Scene`](./#creating-a-cuboid):
```python
# Create Cube (BAD)
cube_path = "/World/Cube"
cube = UsdGeom.Cube.Define(self.stage, Sdf.Path(cube_path))
cube.AddScaleOp().Set(Gf.Vec3f(1, 0.5, 1))
cube.AddTranslateOp().Set(Gf.Vec3f(0, 0, 4))
cube.AddRotateXYZOp().Set(Gf.Vec3f(-45, 0, 0))  # Set rotation
cube.CreateDisplayColorAttr([Gf.Vec3f(0, 1, 0)])
UsdPhysics.CollisionAPI.Apply(cube.GetPrim())
UsdPhysics.RigidBodyAPI.Apply(cube.GetPrim())
```

### Sensors
#### Camera
Reference: [sensors/Camera Sensors](https://docs.isaacsim.omniverse.nvidia.com/latest/sensors/isaacsim_sensors_camera.html). Basic usage for capturing RGB images:

Many additional annotators are also available via `camera.add*`, such as 2D/3D bounding boxes, semantic segmentation, motion vectors, and more.

```python
from isaacsim.sensors.camera import Camera
import isaacsim.core.utils.numpy.rotations as rot_utils  # Wraps scipy.spatial.transform.Rotation
# Initialization
camera = Camera(
    "/World/Camera",  # prim_path
    position=(150, 0, 20),
    resolution=(width, height),
    frequency=fps,  # Only affects self.camera.get_current_frame()
    # Automatically enforces (1/render_dt) % fps == 0, interpolating rendered frames for current_frame
    orientation=rot_utils.euler_angles_to_quats(np.array([0, 2, 180]), degrees=True)
)
# Call when the environment starts
camera.initialize()
world.add_render_callback("render_step", render_step)
# Typically fetched on each render step
def render_step(dt):
    img = camera.get_rgb()  # fps = 1 / render_dt
    img = self.camera.get_current_frame()['rgba'][...,:3].astype(np.uint8)  # fps = frequency
    ...  # Record or process the image
```
