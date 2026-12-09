---
title: ROS 2 Notes
hide: true
lang: en
math: true
abbrlink: 30945-en
date: 2025-01-12 10:07:41
index_img:
banner_img:
category:
- Robotics
- ROS
tags:
---

> Most of the topic architecture diagrams in this post come from [YouTube - Articulated Robotics](https://www.youtube.com/@ArticulatedRobotics). His video series is an excellent, thorough resource for learning ROS 2 and building a mobile robot.

## Debugging Tools
`rqt` is a handy ROS 2 debugging tool that visualizes the graph of nodes and topics. Run `rqt`, then open `Plugins -> Introspection -> Node Graph` from the top menu bar to launch the node graph plugin.

## Project Initialization
> For a starter template to set up a robot project, see [GitHub - joshnewans/my_bot](https://github.com/joshnewans/my_bot). For a full differential-drive robot and Gazebo simulation example built on top of that template, see [GitHub - joshnewans/articubot_one](https://github.com/joshnewans/articubot_one/tree/420dc2b4d1a14274d38e3e3c76f7aa0ee7842427).

Initialize a Python package:
```bash
ros2 pkg create --build-type ament_python my_python_package
```
Initialize a CMake package:
```bash
ros2 pkg create my_cmake_package
```
You can also include Python scripts and assets inside a CMake package—just add the following to `CMakeLists.txt`:
```cmake
install(
  DIRECTORY directory1 directory2 directory3 ...
  DESTINATION share/${PROJECT_NAME}
)
```

Build the workspace with `colcon` (install `colcon` via `sudo apt install python3-colcon-common-extensions`):
```bash
cd /ros2_ws
colcon build --symlink-install  # Build all packages
colcon build --symlink-install --packages-select <package1> ...  # Build specific packages
```
`--symlink-install` creates symbolic links for files that do not require compilation—such as Python scripts, URDF files, and YAML configs—so edits take effect immediately on the next run without rebuilding.

## Conda Installation
> Reference: [CSDN - https://blog.csdn.net/FRIGIDWINTER/article/details/136502435](https://blog.csdn.net/FRIGIDWINTER/article/details/136502435), though the actual setup is much simpler.

Installation is straightforward—just three commands:

```bash
# Must be Python 3.10 (Humble) or Python 3.8 (Foxy)
conda create -n ros2 python=3.10  # Python version must match the ROS 2 default
conda activate ros2
pip install colcon-common-extensions  # Only this package is required

# Install essential packages
pip install numpy matplotlib lark pyqt opencv-python
# For Foxy, pin empy to this specific version
pip install empy==3.3.4
```

Let's run a quick test:
```bash
ros2 pkg create my_test  # Create a test package named my_test

# First edit CMakeLists.txt so it installs the Python script
vim my_test/CMakeLists.txt
# Add the following line:
install(PROGRAMS scripts/my_test.py DESTINATION lib/${PROJECT_NAME})

# Then create and configure the script
mkdir my_test/scripts
touch my_test/scripts/my_test.py
chmod +x my_test/scripts/my_test.py
```

With `my_test.py` written (shown below), simply activate the `ros2` Conda environment before building so it uses the Conda Python environment by default:

```bash
conda activate ros2  # Activate the Conda environment
colcon build --symlink-install  # Build the package
source install/setup.sh
ros2 run my_test my_test.py  # Run the node
```

**Note**: `#!/usr/bin/env python3` is required at the top of the script (hardcoding the Python path also works, though it is not recommended), and you must grant execute permissions with `chmod +x path/to/your/script.py`.

{% spoiler "my_test.py" %}
```python
#!/usr/bin/env python3
import sys
import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from threading import Thread

class MyTestNode(Node):
    def __init__(self):
        super().__init__('my_test_node')
        self.get_logger().info('MyTestNode has been initialized!')
        self.hello_publisher = self.create_publisher(String, 'hello_topic', 10)
        self.hello_publisher_thread = Thread(target=self.publish_hello)
        self.hello_publisher_thread.start()

    def publish_hello(self):
        msg = String()
        msg.data = 'Hello, ROS 2!'
        rate = self.create_rate(1.0)
        while rclpy.ok():
            self.hello_publisher.publish(msg)
            self.get_logger().info('Published: "%s"' % msg.data)
            rate.sleep()


if __name__ == '__main__':
    rclpy.init()
    print(sys.version)
    print("Hello, ROS 2!")
    rclpy.spin(MyTestNode())
    rclpy.shutdown()
```
{% endspoiler %}

## Launch Files

### Basic Commands
#### Launch File Basics
A launch file only needs to implement a `generate_launch_description` function that returns a `launch.LaunchDescription` instance.
#### Running a Launch File
Create a `*.launch.py` file, typically placed under the package's `launch/` directory:
```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription, ExecuteProcess
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch_ros.actions import Node
from launch.conditions import IfCondition
def generate_launch_description():
  return LaunchDescription([  # Define actions to launch
    # Define CLI arguments for the launch file
    # Usage: ros2 launch *.launch.py robot_name:=cubot
    DeclareLaunchArgument(  
      name='robot_name',  # Argument name: robot_name
      default_value='cubot',  # Default value
      description='Define your robot name'  # Argument description
    ),
    DeclareLaunchArgument(  
      name='rviz',  # Argument name: rviz
      default_value=false,  # Default value
      description='Run Rviz2'  # Argument description
    ),
    ExecuteProcess(cmd=['gazebo'], output='screen'),  # Shell command to execute
    # Launch a node, equivalent to:
    # ros2 run turtlesim turtlesim_node
    Node(  
      package='turtlesim',  # Package name
      executable='turtlesim_node',  # Executable name
      arguments=[...]  # Command-line arguments to pass
      parameters=[{'data': 123}]  # Node parameters, stored under turtlesim_node/data in ros2 param
      remappings=[('origin_topic', 'target_topic')]  # Remap origin_topic created by the node to target_topic
      name='turtlesim_node'  # Node name
    ),
    Node(
      package='rviz2',
      executable='rviz2',
      name='rviz2',
      output='screen',
      condition=IfCondition(LaunchConfiguration("rviz")),  # Launch this node only when rviz is true
      parameters=[{'use_sim_time': LaunchConfiguration('use_sim_time')}]
    ),
    # Include another launch file, equivalent to:
    # ros2 launch *.launch.py
    IncludeLaunchDescription(
      # Path to the launch file to include
      PythonLaunchDescriptionSource(description_launch_path),  # When path is a FindPackage substitution
      # description_launch_path,  # When path is a plain string
      launch_arguments={
        'use_sim_time': str(use_sim_time),
        'publish_joints': 'false',
      }.items()  # Note: must be converted to an iterator via .items()
    )
  ])
```
#### Getting Absolute Paths by Package Name
```python
from launch.substitutions import PathJoinSubstitution
from launch_ros.substitutions import FindPackageShare, FindPackagePrefix
# /ros2_ws/install/<package_name>/share/<package_name>
path_install_pkg = FindPackageShare('package_name')
# /ros2_ws/install/<package_name>/share/<package_name>/config/robot.urdf
path_urdf = PathJoinSubstitution([
  path_install_pkg, 'config', 'robot.urdf'
])
# /ros2_ws/install/<package_name>
path_prefix_pkg = FindPackagePrefix('package_name')
```
{% spoiler "Legacy method using get_package_share_directory" %}
```python
from ament_index_python.packages import get_package_share_directory, get_package_prefix
# /ros2_ws/install/<package_name>/share/<package_name>
path_install_pkg = get_package_share_directory('package_name')
# /ros2_ws/install/<package_name>
path_prefix_pkg = get_package_prefix('package_name')
```
{% endspoiler %}

### Loading URDF
#### Parsing a Xacro File
```python
import xacro
path_xacro_file = ".../xx.xacro"
robot_xacro = xacro.process_file(path_xacro_file)
robot_description = robot_xacro.toxml()  # Convert to URDF XML format
```
#### Reading a URDF File
```python
with open(path_urdf_file, 'r') as urdf_file:
  robot_description = urdf_file.read()  # Read directly
```

## Working with URDF
### Brief Overview of the URDF Format
[YouTube - How do we describe a robot? With URDF! | Getting Ready to build Robots with ROS #7](https://www.youtube.com/watch?v=CwdbsvcpOHM) gives an excellent explanation. Fundamentally, a URDF describes the spatial transforms (`joint`s) connecting pairs of rigid bodies (`link`s), as illustrated below.

This robot has 4 links (`Base`, `Slider`, `Arm`, `Camera`) with relative transforms between adjacent pairs. Each parent-to-child transform is expressed via 3D translation and Euler-angle rotation through `Slider Joint` (from `Base` to `Slider`, and similarly for the rest), `Arm Joint`, and `Cam Joint`. Notice that only one link in the entire robot has no parent joint—typically called `Base` or `base_link`, which serves as the robot's origin.
![URDF joint and link example](/figures/robotics/ros/ros2_note/urdf_joint_and_link.png)

> Two URDF examples for reference: a hand-written Xacro simple mobile robot [GitHub - demo/robot_main.xacro](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/description/demo/robot_main.xacro), and a detailed mesh-based robot exported with `sw2urdf` [GitHub - cubot_v2/urdf/cubot_v2_sw2urdf.urdf](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/description/cubot_v2/urdf/cubot_v2_sw2urdf.urdf).

A URDF is simply an XML document containing the following elements:
1. The first line must be `<?xml version="1.0" ?>`.
2. All content must be enclosed inside `<robot name="your_robot_name"> ... </robot>`.

    Excluding plugins and extensions, a URDF only requires two primary tag types:

3. `<link name="**_link">`: Defines a rigid body and typically includes three child tags:
    - `<visual>`: Visual rendering properties:
        - `<geometry>`: Geometric primitive (commonly `cylinder`, `sphere`, or `box`)
        - `<origin xyz="* * *" rpy="* * *">`: Origin of `<geometry>`, relative to the frame defined by the link's parent `joint`
        - `<material>`: Surface color/material
    - `<collision>`: Collision volume:
        - `<geometry>`: Collision geometry (can match `<visual><geometry>` or be a simplified proxy)
        - `<origin xyz="* * *" rpy="* * *">`: Origin of `<geometry>`, relative to the frame defined by the link's parent `joint`
    - `<inertial>`: Inertial properties:
        - `<mass>`: Mass in kilograms (`kg`)
        - `<origin xyz="* * *" rpy="* * *">`: Center of mass position, relative to the frame defined by the link's parent `joint`
        - `<inertial>`: 3x3 inertia tensor; formulas for simple shapes are listed on [Wikipedia - List of moments of inertia](https://en.wikipedia.org/wiki/List_of_moments_of_inertia) (for complex assemblies, model them in SolidWorks and export directly to URDF—see [Converting SolidWorks Models to URDF](./#converting-solidworks-models-to-urdf))

4. `<joint name="**_joint" type="...">`: Defines the Euler-angle transform between two link frames and its joint `type`. The four most common types—`revolute`, `prismatic`, `continuous`, and `fixed`—are illustrated below. A joint can include up to five child tags:
    - `<parent link="**_link">`: Parent link
    - `<child link="**_link">`: Child link
    - `<origin xyz="* * *" rpy="* * *">`: Transform of the child link frame relative to the parent link frame
    - `<axis xyz="1 0 0">`: Axis of motion for the joint type, such as the axis of rotation for `revolute` (omitted for `fixed` joints)
    - `<limit lower=* upper=* velocity=* effort=*>`: Motion, velocity, and effort limits (optional)

![Common URDF joint types](/figures/robotics/ros/ros2_note/urdf_common_joint_types.png)

### Visualizing a URDF Model
Using [GitHub - wty-yy/ros-car-cubot tag:v2-cubot-sim-demo](https://github.com/wty-yy/ros-car-cubot/tree/v2-cubot-sim-demo) as an example, [`launch/rsp.launch.py`](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/launch/rsp.launch.py) converts the Xacro file into URDF, publishes it to `/tf` and `/robot_description` via `robot_state_publisher`, and exposes the URDF content in the `/robot_state_publisher` node's `robot_description` parameter:
![URDF robot_state_publisher architecture](/figures/robotics/ros/ros2_note/urdf_rsp_struct.png)
> Diagram from [YouTube - Creating a rough 3D model of our robot with URDF 208s](https://www.youtube.com/watch?v=BcjHyhV0kIs&t=208s).

If you open `rviz2` at this stage to view the robot model, you will notice that the two wheels do not render properly. This is because their joints are `continuous`—their transforms vary over a range, and `robot_state_publisher` has no current joint values for them. We therefore need a `joint_state_publisher` to publish dummy values on `/joint_states` so `robot_state_publisher` knows the current transforms (on physical hardware, `/joint_states` is supplied by the robot itself). Running [`launch/display.launch.py`](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/launch/display.launch.py) displays the complete robot. The full node graph is shown above, and the visual comparison is shown below.
| No joint state | With joint state |
|-|-|
|![No joint state](/figures/robotics/ros/ros2_note/rsp_no_joint_state.png)|![With joint state](/figures/robotics/ros/ros2_note/rsp_with_joint_state.png)|

### Converting SolidWorks Models to URDF
#### Exporting a ROS 1 URDF from SolidWorks
> First install the SolidWorks add-in [ros/solidworks_urdf_exporter](https://github.com/ros/solidworks_urdf_exporter) and export the assembly as a ROS 1 URDF. For a detailed walkthrough with video, see [CSDN - Exporting URDF from SolidWorks Models (Detailed Guide)](https://blog.csdn.net/weixin_42899627/article/details/141901240).

The main thing to keep in mind is to minimize the number of links and define a dedicated coordinate system for every link (add a reference point first, then define the X, Y, and Z axes). During export, assign each link to its corresponding coordinate system.
> Assigning coordinate systems to some links while leaving others unassigned will trigger an export error.

| Links | Coordinate Systems |
|-|-|
|![Links in SolidWorks](/figures/robotics/ros/ros2_note/sw2urdf_sw_links.png)|![Coordinate systems in SolidWorks](/figures/robotics/ros/ros2_note/sw2urdf_sw_axises.png)|
#### Converting a ROS 1 URDF to ROS 2
Here we use fish1sheep's conversion script [GitHub - sw2urdf_ROS2](https://github.com/fish1sheep/sw2urdf_ROS2), along with my fork that adds a few convenience features: [GitHub - wty-yy/sw2urdf_ROS2](https://github.com/wty-yy/sw2urdf_ROS2). Usage (also documented in the repo's `README.md`):

1. Export the assembly as a ROS 1 URDF package folder using [ros/solidworks_urdf_exporter](https://github.com/ros/solidworks_urdf_exporter), referred to below as `urdf_proj`:
    ```bash
    # Exported directory structure from solidworks_urdf_exporter should look like this:
    path/to/urdf_proj
    ├── CMakeLists.txt
    ├── config
    ├── export.log
    ├── launch
    ├── meshes
    ├── package.xml
    ├── textures  # Fine if absent
    └── urdf
    ```
2. Update `base_link` in `insert_urdf.py` to match the name of your robot's root link (the first link you configured, `base_link` by default; since a `base_footprint` frame is added as the ground reference, adjust the `xyz` offset of `base_footprint_joint` to fit your robot).
3. Inside your ROS 2 workspace, run `python3 dir_ros2.py`, **navigate into** the `urdf_proj` folder, and confirm. Output like the following indicates success:
    {% spoiler "Successful export output" %}
    ```bash
    Selected directory: path/to/urdf_proj
    Successfully deleted the 'launch' folder.
    Successfully deleted the 'CMakeLists.txt' file.
    Successfully deleted the 'package.xml' file.
    Successfully created an empty 'launch' folder.
    Successfully saved 'display.launch.py' as: path/to/urdf_proj/launch/display.launch.py
    Successfully saved 'CMakeLists.txt' as: path/to/urdf_proj/CMakeLists.txt
    Successfully saved 'package.xml' as: path/to/urdf_proj/package.xml
    Content successfully inserted into path/to/urdf_proj/urdf/urdf_proj.urdf at line 7
    Content successfully inserted into path/to/urdf_proj/urdf/model.sdf at line 1
    Directory /root/.gazebo/models/urdf_proj already exists.
    File path/to/urdf_proj/urdf/model.sdf successfully copied to /root/.gazebo/models/urdf_proj.
    Successfully saved 'sdf.config' as: /root/.gazebo/models/urdf_proj
    Target directory /root/.gazebo/models/urdf_proj/meshes already exists!
    Target directory /root/.gazebo/models/urdf_proj/materials/textures already exists!
    File path/to/urdf_proj/urdf/model.sdf successfully deleted.
    Successfully saved 'gazebo.launch.py' as: path/to/urdf_proj/launch/gazebo.launch.py
    ```
    {% endspoiler %}
4. Copy the converted ROS 2 URDF package `urdf_proj` into your ROS 2 workspace (for example, `/ros2_ws/src`) and run:
```bash
cp -r path/to/urdf_proj /ros2_ws/src
cd /ros2_ws
colcon build --symlink-install
source ./install/setup.sh

ros2 launch urdf_proj display.launch.py  # Launch RViz2 to visualize the robot
# Or
ros2 launch urdf_proj gazebo.launch.py  # Launch Gazebo simulation
```

| RViz2 | Gazebo |
|-|-|
|![RViz2](/figures/robotics/ros/ros2_note/rviz2_cubot_urdf.png)|![Gazebo](/figures/robotics/ros/ros2_note/gazebo_cubot_urdf.png)|

#### Fixing URDF Failing to Open in Gazebo
> References: [Robotics Stack Exchange - Where does Gazebo set the GAZEBO_MODEL_PATH environment variable?](https://robotics.stackexchange.com/questions/1170/where-does-gazebo-set-the-gazebo-model-path-environment-variable), [GitHub panda_simulator issues - How do I add an .stl to the gazebo simulation?](https://github.com/justagist/panda_simulator/issues/58).

When running `ros2 launch urdf_proj gazebo.launch.py`, **Gazebo may hang indefinitely on the startup screen**. This happens because Gazebo cannot locate the `STL` meshes—specifically, the `package` referenced in `package://.../*.STL` is missing from the `GAZEBO_MODEL_PATH` environment variable.

Because `echo $GAZEBO_MODEL_PATH` is empty by default (Gazebo 11 did not set it on my machine), assigning a custom path directly without including Gazebo's default model directories will prevent Gazebo from opening altogether. First make sure the default paths are preserved (for example, add `export GAZEBO_MODEL_PATH=/usr/share/gazebo-11/models:${HOME}/.gazebo/models` to `~/.bashrc`, replacing `gazebo-11` with your installed Gazebo version), then append your package path in the launch file.

To update `launch/gazebo.launch.py` (automatically generated by the SolidWorks-to-URDF converter), add the following snippet:

```python
from ament_index_python.packages import get_package_prefix

package_name = 'cubot_v2_sw2urdf'
pkg_share = os.pathsep + os.path.join(get_package_prefix(package_name), 'share')
if 'GAZEBO_MODEL_PATH' in os.environ:  # Executed if GAZEBO_MODEL_PATH is set in ~/.bashrc
    os.environ['GAZEBO_MODEL_PATH'] += pkg_share
else:  # Replace gazebo-11 with your installed Gazebo version
    os.environ['GAZEBO_MODEL_PATH'] = "/usr/share/gazebo-11/models" + pkg_share
```

{% spoiler "Complete gazebo.launch.py file" %}
```python
import launch
import launch_ros
from ament_index_python.packages import get_package_share_directory, get_package_prefix
from launch.launch_description_sources import PythonLaunchDescriptionSource
import os


def generate_launch_description():
    # Get default path
    robot_name_in_model = "cubot_v2_sw2urdf"
    urdf_tutorial_path = get_package_share_directory('cubot_v2_sw2urdf')
    default_model_path = os.path.join(
        urdf_tutorial_path, 'urdf', 'cubot_v2_sw2urdf.urdf')

    # Read URDF file content
    with open(default_model_path, 'r') as urdf_file:
        robot_description = urdf_file.read()

    robot_state_publisher_node = launch_ros.actions.Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        parameters=[{'robot_description': robot_description}]
    )

    # Include another launch file for Gazebo
    launch_gazebo = launch.actions.IncludeLaunchDescription(
        PythonLaunchDescriptionSource([get_package_share_directory(
            'gazebo_ros'), '/launch', '/gazebo.launch.py']),
    )

    # Request Gazebo to spawn the robot
    spawn_entity_node = launch_ros.actions.Node(
        package='gazebo_ros',
        executable='spawn_entity.py',
        arguments=['-topic', '/robot_description',
                   '-entity', robot_name_in_model])

    package_name = 'cubot_v2_sw2urdf'
    pkg_share = os.pathsep + os.path.join(get_package_prefix(package_name), 'share')
    if 'GAZEBO_MODEL_PATH' in os.environ:
        os.environ['GAZEBO_MODEL_PATH'] += pkg_share
    else:
        os.environ['GAZEBO_MODEL_PATH'] = "/usr/share/gazebo-11/models" + pkg_share

    return launch.LaunchDescription([
        robot_state_publisher_node,
        launch_gazebo,
        spawn_entity_node
    ])
```
{% endspoiler %}

Run `ros2 launch urdf_proj gazebo.launch.py` again and Gazebo will open cleanly.

## Working with Gazebo
### Controlling a Simulated Model with Gazebo Controller Plugins
Spawning a bare model in Gazebo (without any controllers) is straightforward—see [launch/launch_sim.launch.py](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/launch/launch_sim.launch.py)—and only takes three steps:
1. Start `robot_state_publisher` to publish `/robot_description` and `/tf`.
2. Launch an empty Gazebo world: `ros2 launch gazebo_ros gazebo.launch.py`.
3. Spawn the model into Gazebo: `ros2 run gazebo_ros spawn_entity.py -topic robot_description -entity <your_robot_name>`.

When you open `rviz2`, you can see the robot model, but without a controller attached, the wheel joint states will not display properly. There are two controller options:
1. `ros2_controller`: Controls both real hardware and Gazebo simulations; configuration is more involved and is covered later in this post.
2. `gazebo_controller`: Uses a Gazebo plugin to control the simulated model directly; we will start with this approach.

Add the Gazebo controller plugin to your URDF (see the full placement in [cubot_v2_sw2urdf.urdf #215](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/description/cubot_v2/urdf/cubot_v2_sw2urdf.urdf#L215C2-L215C9), and refer to the plugin docs at [gazebo_plugins.doc - GazeboRosDiffDrive](https://docs.ros.org/en/rolling/p/gazebo_plugins/generated/classgazebo__plugins_1_1GazeboRosDiffDrive.html)). Gazebo will then publish the simulated wheel transforms directly to `/tf` (instead of going through `/joint_states`).

{% spoiler "Differential drive control plugin" %}
```xml
<gazebo>
  <plugin name="diff_drive" filename="libgazebo_ros_diff_drive.so">
    <!-- Plugin documentation: https://docs.ros.org/en/rolling/p/gazebo_plugins/generated/classgazebo__plugins_1_1GazeboRosDiffDrive.html -->
    <!-- Wheel Information: left and right wheel joints -->
    <left_joint>left_wheel_joint</left_joint>
    <right_joint>right_wheel_joint</right_joint>
    <!-- wheel separation: distance between wheel frame centers (0.175 * 2 in robot_main) -->
    <wheel_separation>0.35</wheel_separation>
    <!-- wheel diameter: diameter of both wheels (radius 0.05 * 2) -->
    <wheel_diameter>0.1</wheel_diameter>

    <!-- Limits -->
    <max_wheel_torque>200</max_wheel_torque>
    <max_wheel_acceleration>10.0</max_wheel_acceleration>

    <!-- Output: odom is Gazebo's virtual reference frame; base_link transforms relative to it -->
    <odometry_frame>odom</odometry_frame>
    <robot_base_frame>base_footprint</robot_base_frame>

    <publish_odom>true</publish_odom>
    <publish_odom_tf>true</publish_odom_tf>
    <publish_wheel_tf>true</publish_wheel_tf>
  </plugin>
</gazebo>
```
{% endspoiler %}

**Note**: When using Gazebo control, because the robot moves and its origin shifts over time, you need a fixed world reference frame—called **`odometry_frame`** in Gazebo and conventionally named `odom`. The robot's base frame (`base_link` or `base_footprint`) then transforms relative to `odom`, as configured in the plugin above.

| Gazebo Controller Plugin Architecture | Gazebo and RSP Architecture |
|-|-|
|![Gazebo controller plugin architecture](/figures/robotics/ros/ros2_note/gazebo_control_plugin_part_struct.png)|![Gazebo and RSP architecture](/figures/robotics/ros/ros2_note/gazebo_control_plugin_full_struct.png)|

![Node graph for Gazebo + diff_drive + RSP + teleop_twist_keyboard](/figures/robotics/ros/ros2_note/gazebo_rsp_teleop_twist_keyboard.png)

### Configuring Friction and Colors in Gazebo
```xml
<gazebo reference="**_link">
  <!-- Link color in Gazebo; colors defined directly in URDF are ignored -->
  <material>Gazebo/Blue</material>
  <!-- Link friction coefficients; configure mu1 and mu2 together -->
  <mu1 value="0.001"/>
  <mu2 value="0.001"/>
</gazebo>
```

## Teleop Remote Controllers
### Controller Input
Once the `/cmd_vel` topic is running, we need to publish control messages of the matching type—such as `Twist`, which carries three linear velocity components and three angular velocity components. For a differential-drive robot, only linear `x` and angular `z` are needed (see [launching in Gazebo simulation](./#controlling-a-simulated-model-with-gazebo-controller-plugins)), allowing us to drive it with a keyboard or gamepad.
#### Keyboard Input
You can send `Twist` commands using `teleop_twist_keyboard`:
```bash
sudo apt install ros-${ROS_DISTRO}-teleop-twist-keyboard
ros2 run teleop_twist_keyboard teleop_twist_keyboard
```
Drive the robot using the 9 keys below (make sure the terminal window is focused):
```bash
Moving around:
   u    i    o
   j    k    l
   m    ,    .
```

#### Gamepad Input
> Reference launch file: [GitHub - launch/joy.launch.py](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/launch/joy.launch.py); configuration file: [GitHub - config/joystick.yaml](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/config/joystick.yaml).

```bash
# Install joystick-related packages
sudo apt install "ros-${ROS_DISTRO}-joy*"
```

First start the joystick reader node with `ros2 run joy joy_node`, inspect the live controller stream using `ros2 topic echo /joy`, and note the indices of the axes and buttons you want to bind. Then create a configuration file mapping each `teleop_twist` action to the corresponding joystick axis or button:

> Note: Axis indices refer to continuous analog axes, while button indices refer to discrete buttons—the two are indexed separately.

```bash
# Map teleop_twist parameters to gamepad controls for driving the robot (Xbox Series controller)
teleop_node:
  ros__parameters:
    # Axis for forward/backward linear motion (typically right stick Y-axis)
    axis_linear.x: 4  # Right stick Y-axis (forward/reverse)

    # Axis for angular yaw motion (typically right stick X-axis)
    axis_angular.yaw: 3  # Right stick X-axis (turning)

    # Deadman button that must be held to drive the robot
    enable_button: 4  # Enable button (LB)
    enable_turbo_button: 5  # Turbo boost button (RB)

    # Scaling factors for linear and angular velocities
    scale_linear: 0.5  # Linear velocity scale
    scale_angular: 0.5  # Angular velocity scale
    scale_linear_turbo: 1.0  # Turbo linear velocity scale
    scale_angular_turbo: 1.0  # Turbo angular velocity scale
```

I wrote a launch file that starts Gazebo, `robot_state_publisher`, and the joystick node together: [GitHub - launch/launch_all_sim_rsp_joy.launch.py](https://github.com/wty-yy/ros-car-cubot/blob/v2-cubot-sim-demo/launch/launch_all_sim_rsp_joy.launch.py). Launching it produces the following node graph:
![Gazebo + RSP + joystick node graph](/figures/robotics/ros/ros2_note/gazebo_rsp_joystick_node_graph.png)

Now you can drive the simulated robot directly with a gamepad—even while the terminal is in the background—as shown below:
{%
    dplayer
    "url=/figures/robotics/ros/ros2_note/gazebo_rsp_joystick_control.mp4"
    "loop=yes"  // loop playback
    "theme=#FADFA3"   // theme color
    "autoplay=true"  // autoplay
    "screenshot=true" // allow screenshot
    "hotkey=true" // enable hotkeys (e.g., space to pause)
    "preload=auto" // preload: auto
    "volume=0.9"  // initial volume
    "playbackSpeed=1"// playback speed (1x, 1.5x, 2x, etc.)
    "lang=en"// language
    "mutex=true"// pause other players when playing
%}

## ROS 2 Controller
> Related tutorials (using a differential-drive mobile robot as an example):
> 1. Using Gazebo simulation as the hardware interface: [YouTube - Solving the problem EVERY robot has (with ros2_control)](https://www.youtube.com/watch?v=4QKsDf1c4hc)
> 2. Using a real robot driver as the hardware interface: [YouTube - Using ros2_control to drive our robot (off the edge of the bench...)](https://www.youtube.com/watch?v=4VVrTCnxvSw)
> 3. Writing a custom hardware interface: [YouTube - You can use ANY hardware with ros2_control](https://www.youtube.com/watch?v=J02jEKawE5U)
> 4. Official ROS 2 `ros2_control` examples (a good starting point for building a custom hardware interface): [GitHub - ros2_control_demos](https://github.com/ros-controls/ros2_control_demos)

```bash
# Install ros2_control packages
sudo apt install ros-${ROS_DISTRO}-ros2-control ros-${ROS_DISTRO}-ros2-controllers
```

The architecture of `ros2_control` can be summarized by the diagram below. From left to right, it consists of three layers: **control commands**, **controllers**, and **hardware interfaces (drivers)**. The implementation language and interface contracts across every layer must match for the pipeline to run cleanly.
![ros2_control mobile robot example](/figures/robotics/ros/ros2_note/ros2_control_car_example.png)

A detailed breakdown of each layer is shown below. Once the driver and controller are in place, you only need to configure two files (YAML and URDF) to bring up both. As shown, the hardware interface uses either a simulator or a physical robot (one or the other). Below we walk through using Gazebo and real hardware as the hardware interface.
![ros2_control architecture diagram](/figures/robotics/ros/ros2_note/ros2_controller_struct.drawio.png)

### Simulated Hardware Interface with GazeboSystem
```bash
sudo apt install ros-${ROS_DISTRO}-gazebo-ros2-control
```
Full source code: [GitHub - v2.1-cubot-gazebo-ros2-control](https://github.com/wty-yy/ros-car-cubot/tree/v2.1-cubot-gazebo-ros2-control)

Usage: run [`launch_sim.launch.py`](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/launch/launch_sim.launch.py) or [`launch_all_sim_rsp_joy.launch.py`](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/launch/launch_all_sim_rsp_joy.launch.py), then start keyboard teleoperation:
```bash
ros2 run teleop_twist_keyboard teleop_twist_keyboard --ros-args -r /cmd_vel:=/diff_cont/cmd_vel_unstamped
```
You can now send keyboard commands to `DiffDriveController` to drive the robot. (Unlike the `gazebo_ros_diff_drive` plugin in [v2-cubot-sim-demo](https://github.com/wty-yy/ros-car-cubot/tree/v2-cubot-sim-demo), each keypress moves the robot a short distance before stopping, and driving in a full circle back to the origin may show slight drift between Gazebo and RViz2.)

---

Enabling `ros2_control` only requires changes in four places:

1. Add the YAML file [`config/my_controllers.yaml`](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/config/my_controllers.yaml), which configures:
    - The controller names managed by `controller_manager`—here, `diff_cont` (`DiffDriveController`) and `joint_broad` (`JointStateBroadcaster`).
    - Per-controller parameters—here, `diff_cont` defines the driven wheel joints, wheel separation, wheel radius, update rate, and related settings.
2. Update the URDF file [`description/ros2_control.xacro`](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/description/ros2_control.xacro):
    - Use `gazebo_ros2_control/GazeboSystem` as the simulated hardware plugin and configure simulation parameters such as maximum velocity (for velocity control).
    - Because `GazeboSystem` launches `controller_manager` automatically, pass `config/my_controllers.yaml` into the plugin initialization on [line 26](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/description/ros2_control.xacro#L26).
3. Update [`description/robot.xacro`](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/description/robot.xacro): replace the previous `gazebo_control.xacro` include.
4. Update the launch file [`launch/launch_sim.launch.py`](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/launch/launch_sim.launch.py) to spawn both controllers (`ros2 run controller_manager spawner [diff_cont|joint_broad]`), matching the controller names declared in `my_controllers.yaml` in Step 1.

> Make sure `use_sim_time` is set to `true` across simulation nodes (configured in [launch/launch_sim.launch.py](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/launch/launch_sim.launch.py)).

**Note**: You do not need to launch `controller_manager` separately. When `ros2 run gazebo_ros spawn_entity.py -topic robot_description -entity my_cubot` runs, Gazebo parses the URDF, loads the `GazeboSystem` plugin, and starts `controller_manager` automatically, so spawning it again is unnecessary.

**Watch out**: When writing [`config/my_controllers.yaml`](https://github.com/wty-yy/ros-car-cubot/blob/v2.1-cubot-gazebo-ros2-control/config/my_controllers.yaml), do **not** put a decimal point in `controller_manager`'s `update_rate`—otherwise it fails to start silently with no error message 😑.

> Since Gazebo already provides the simulated hardware interface out of the box, the setup is very clean!

### Real Hardware Interface

Full source code: [GitHub - v2.2-cubot-real-ros2-control](https://github.com/wty-yy/ros-car-cubot/tree/v2.2-cubot-real-ros2-control)

When targeting physical hardware, you need to write your own hardware interface. Following [YouTube - You can use ANY hardware with ros2_control](https://www.youtube.com/watch?v=J02jEKawE5U), Josh Newans starts from [GitHub - ros2_control_demos](https://github.com/ros-controls/ros2_control_demos) and adds serial communication to interface with an Arduino.

Because I rewrote the Arduino PID firmware ([GitHub - wty-yy/arduino_pid_controlled_motor](https://github.com/wty-yy/arduino_pid_controlled_motor/)), I also made minor updates to [GitHub - wty-yy/diffdrive_arduino](https://github.com/wty-yy/diffdrive_arduino). Once the custom driver is ready, the configuration mirrors `GazeboSystem` across four files:

1. Update the URDF file [`description/ros2_control.xacro`](https://github.com/wty-yy/ros-car-cubot/blob/v2.2-cubot-real-ros2-control/description/ros2_control.xacro): specify our custom `diffdrive_arduino/DiffDriveArduinoHardware` as the hardware plugin (the **plugin name** is declared in [diffdrive_arduino.xml](https://github.com/wty-yy/diffdrive_arduino/blob/master/diffdrive_arduino.xml)) and set hardware parameters such as joint names, baud rate, and encoder counts per revolution.
2. Update [`description/robot.xacro`](https://github.com/wty-yy/ros-car-cubot/blob/v2.2-cubot-real-ros2-control/description/robot.xacro): replace the previous `gazebo_control.xacro` include.
3. Add the YAML file [`config/my_controllers.yaml`](https://github.com/wty-yy/ros-car-cubot/blob/v2.2-cubot-real-ros2-control/config/my_controllers.yaml), configuring:
    - The controller names managed by `controller_manager`—here, `diff_cont` (`DiffDriveController`) and `joint_broad` (`JointStateBroadcaster`).
    - Per-controller parameters—here, `diff_cont` defines the driven wheel joints, wheel separation, wheel radius, update rate, maximum velocity, and related settings.
4. Add the launch file [`launch/launch_robot.launch.py`](https://github.com/wty-yy/ros-car-cubot/blob/v2.2-cubot-real-ros2-control/launch/launch_robot.launch.py). Pay **close attention** to three key details here:
    1. Set `use_sim_time` to `false` in `robot_state_publisher` ([line 22](https://github.com/wty-yy/ros-car-cubot/blob/v2.2-cubot-real-ros2-control/launch/launch_robot.launch.py#L22)).
    2. Because `GazeboSystem` is no longer starting `controller_manager` automatically, we must launch the `controller_manager` node explicitly and pass in both the URDF and controller config. **This is critical—check here first if startup fails** ([line 31](https://github.com/wty-yy/ros-car-cubot/blob/v2.2-cubot-real-ros2-control/launch/launch_robot.launch.py#L31)): in ROS 2 Humble, `controller_manager` reads the URDF from `~/robot_description` by default, so we must remap that topic.
    3. Both controller spawners must wait until `controller_manager` is running, so [line 59](https://github.com/wty-yy/ros-car-cubot/blob/v2.2-cubot-real-ros2-control/launch/launch_robot.launch.py#L59) uses `OnProcessStart` to run `ros2 run controller_manager spawner [diff_cont|joint_broad]`, matching the controller names defined in `my_controllers.yaml` in Step 3.

Upon successful startup, you will see log output similar to the following:
![Successful ros2_control startup log](/figures/robotics/ros/ros2_note/ros2_controller_start_success.png)

Commands to launch the teleop controllers:
```bash
ros2 launch cubot joy.launch.py  # Start gamepad teleop
ros2 run teleop_twist_keyboard teleop_twist_keyboard --ros-args -r  /cmd_vel:=/diff_cont/cmd_vel_unstamped  # Start keyboard teleop
```

Control verification tests:
1. Check whether driving 1 m forward matches one grid square in RViz2 (`i` for forward, `,` for reverse on the keyboard).
2. Check in-place rotation (`j` counterclockwise, `l` clockwise).
3. Test smooth continuous control with a gamepad.

If the first two tests are inaccurate, tune the PID gains in [arduino_pid_controlled_motor/pid.h](https://github.com/wty-yy/arduino_pid_controlled_motor/blob/master/pid.h) using the following tuning procedure (suggested by DeepSeek):
1. Tune `Kp` first: set `Ki` and `Kd` to `0`, and adjust `Kp` until the system responds quickly without excessive oscillation.
2. Add `Kd`: once `Kp` is tuned, introduce `Kd` to damp oscillations and speed up settling.
3. Tune `Ki` last: add `Ki` to eliminate steady-state error, taking care not to make `Ki` too large.

My final tuned values were: `kp=15, ki=0, kd=0.1`.

{%
    dplayer
    "url=/figures/robotics/ros/ros2_note/cubot_real_ros2_control.mp4"
    "loop=yes"  // loop playback
    "theme=#FADFA3"   // theme color
    "autoplay=true"  // autoplay
    "screenshot=true" // allow screenshot
    "hotkey=true" // enable hotkeys (e.g., space to pause)
    "preload=auto" // preload: auto
    "volume=0.9"  // initial volume
    "playbackSpeed=1"// playback speed (1x, 1.5x, 2x, etc.)
    "lang=en"// language
    "mutex=true"// pause other players when playing
%}
