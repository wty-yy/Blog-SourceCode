---
title: Getting Started with ROS1
hide: true
lang: en
math: true
abbrlink: 19333-en
date: 2024-12-09 11:11:26
index_img:
banner_img:
category:
- Robotics
- ROS
tags:
---

# ROS
This guide follows the official [ROS/Tutorials](http://wiki.ros.org/ROS/Tutorials). We start with ROS1 rather than ROS2 because many existing robotics projects still rely on ROS1, and ROS1 and ROS2 are incompatible in many areas—for example, ROS2 no longer uses `catkin` for building, and many package names differ—so starting with ROS1 is a practical choice.

## What Is ROS?
As described in the official [ROS/Introduction](http://wiki.ros.org/cn/ROS/Introduction), ROS is a meta-operating system for robot control: it can drive individual motors at the low level while also handling high-level decision-making with sensors such as LiDAR and depth cameras. At runtime, ROS behaves like a distributed system capable of running multiple independent processes called **nodes**.

Communication within ROS supports several mechanisms: synchronous **services**, asynchronous **topics**, and a **Parameter Server** for storing configuration data.

ROS officially supports Python, C++, and Lisp. Let's start by installing ROS1 with Docker.

## Installation
As noted on [ROS/Installation](http://wiki.ros.org/Installation), the longest-supported ROS1 distribution is **ROS Noetic**, which targets Ubuntu 20.04 (newer Ubuntu releases cannot install it natively 😭). Rather than reinstalling the host OS just for ROS, using Docker lets us run ROS cleanly and switch between different ROS versions effortlessly 🤗.

For Docker installation and common commands, see this [blog post](/posts/51856-en/). Once Docker is installed, you can pull my prebuilt ROS1 image directly from Docker Hub (1.33 GB download; includes NVIDIA CUDA 11.8 support, `zsh`, `tmux`, `git`, and common tools):
```bash
docker pull wtyyy/ros:ros1-noetic-cuda11.8.0-ubuntu20.04  # Enable a proxy or mirror if needed
xhost +local:root  # Allow X11 GUI visualization
CATKIN_WORKSPACE=/home/yy/Coding/learn/catkin  # Host directory for storing your catkin workspace

# Launch the container!
# The NVIDIA/GPU flags enable hardware-accelerated X11 rendering;
# if you do not have an NVIDIA GPU, you can omit them (keeping them does no harm)
docker run -it \
	--name ${USER}_learn_ros \
	--gpus all \
	-e NVIDIA_DRIVER_CAPABILITIES=all \
	-e "__NV_PRIME_RENDER_OFFLOAD=1" \
	-e "__GLX_VENDOR_LIBRARY_NAME=nvidia" \
	--net=host \
	--privileged \
	-e "DISPLAY" -e "QT_X11_NO_MITSHM=1" \
	-v "/dev:/dev" \
	-v "/tmp/.X11-unix:/tmp/.X11-unix" \
	-v "$CATKIN_WORKSPACE:/catkin" \
	wtyyy/ros:ros1-noetic-cuda11.8.0-ubuntu20.04 zsh
```

(Alternatively, you can install ROS natively by following the official [ROS/Installation Ubuntu](http://wiki.ros.org/Installation/Ubuntu) guide.)

## 1 Beginner Tutorials
### 1.1 Configuring the ROS Environment
Load the ROS environment variables with `source /opt/ros/noetic/setup.sh`, which adds ROS tools and packages to your shell paths.
> In the Docker image above, `source /opt/ros/noetic/setup.zsh` is already appended to `~/.zshrc`, so the ROS environment is loaded automatically.

Next, create a catkin workspace. On a standard setup, create it under your home directory with `mkdir -p ~/catkin/src`.
> In the Docker image, the host `$CATKIN_WORKSPACE` directory is mounted at `/catkin`, so you only need to create `/catkin/src`.

Then run `catkin_make` inside `/catkin` (essentially equivalent to `cmake -B build && cd build && make`). This automatically generates a `devel` directory containing a `setup.sh` script; sourcing that script overlays your workspace on top of the system ROS environment.

Verify that your workspace is included by inspecting the `ROS_PACKAGE_PATH` environment variable:
```bash
echo $ROS_PACKAGE_PATH
> /catkin/src:/opt/ros/noetic/share
```

### 1.2 Navigating the ROS Filesystem
This section covers how to locate and inspect installed ROS packages in the filesystem.

#### Package Navigation Commands
1. `rospack find <pkg_name>`: Prints the filesystem path to `pkg_name`. Example: `rospack find roscpp`.
2. `roscd <pkg_name[/subdir]>`: Similar to `cd`, changes directly into the package directory or one of its subdirectories. Example: `roscd roscpp/cmake`.
3. `roscd log`: Changes into the ROS log directory (available once you have run a ROS program).
4. `rosls <pkg_name[/subdir]>`: Similar to `ls`, equivalent to `ls $(rospack find pkg_name)[/subdir]`. Example: `rosls roscpp/cmake`.

### 1.3 ROS Package Structure
At minimum, a `catkin` package contains two files:
```bash
package/
  CMakeLists.txt  # CMake build instructions
  package.xml  # Package metadata and dependencies
```

A workspace containing multiple packages looks like this:
```bash
catkin/
  src/
    CMakeLists.txt  # Top-level CMake file (auto-generated)
    package1/
      CMakeLists.txt  # CMake file for package1
      package.xml  # Package manifest for package1
      srv/  # Custom service definitions (*.srv)
      msg/  # Custom message definitions (*.msg)
      scripts/  # C++/Python scripts
      launch/  # roslaunch multi-node launch files (*.launch)
    package2/
      CMakeLists.txt  # CMake file for package2
      package.xml  # Package manifest for package2
    ...
```

#### Creating an Empty Package
Create a new empty package using `catkin_create_pkg <pkg_name> [dep1] [dep2] ...`. For example:
```bash
cd /catkin/src
catkin_create_pkg tutorials std_msgs rospy roscpp
```
This creates a package containing `CMakeLists.txt`, `package.xml`, `src/`, and `include/`.

Next, build the workspace and source the generated setup script to register the new package:
```bash
cd /catkin
catkin_make
source ./devel/setup.sh
```

#### Inspecting Package Dependencies
1. `rospack depends1 <pkg_name>`: Lists direct (first-order) dependencies declared in the package's `package.xml`. For example, `rospack depends1 tutorials` lists `std_msgs`, `rospy`, and `roscpp`.
2. `rospack depends <pkg_name>`: Recursively lists all transitive dependencies.

#### Inspecting package.xml
Per the official [package.xml/Format 2](http://wiki.ros.org/catkin/package.xml) specification, XML uses tags similar to HTML in the form `<tag attr="value">content</tag>`. Format 2 requires at least the following five tags:
1. `<name>`: Package name.
2. `<version>`: Version number, which must consist of three dot-separated integers.
3. `<description>`: Short description of the package.
4. `<maintainer>`: Maintainer name and contact email.
5. `<license>`: Software license used by the package.

> Optional metadata tags such as `<url>` and `<author>` can also be added; see the template `package.xml` generated by `catkin_create_pkg`.

{% spoiler "Minimal package.xml Example" %}
```xml
<?xml version="1.0"?>
<package format="2">
  <name>tutorials</name>
  <version>0.0.0</version>
  <description>The tutorials package</description>

  <!-- One maintainer tag required, multiple allowed, one person per tag -->
  <!-- Example:  -->
  <!-- <maintainer email="jane.doe@example.com">Jane Doe</maintainer> -->
  <maintainer email="root@todo.todo">root</maintainer>


  <!-- One license tag required, multiple allowed, one license per tag -->
  <!-- Commonly used license strings: -->
  <!--   BSD, MIT, Boost Software License, GPLv2, GPLv3, LGPLv2.1, LGPLv3 -->
  <license>TODO</license>
</package>

```
{% endspoiler %}

After declaring those five tags, specify the package's dependencies using `*depend` tags:
- `<depend>`: The most convenient shorthand; combines `build`, `build_export`, and `exec` dependencies.
- `<build_depend>`: Dependencies needed at build time to locate packages (analogous to CMake's `find_package(...)`).
- `<build_export_depend>`: Dependencies whose headers are exposed to downstream packages (analogous to CMake's `target_include_directories(...)`).
- `<exec_depend>`: Dependencies needed at runtime, such as shared libraries (analogous to CMake's `target_link_libraries(...)`).
- `<test_depend>`: Dependencies required only for unit tests (should not be duplicated in `export` or `exec`).
- `<buildtool_depend>`: Required tag specifying the build tool itself—typically `catkin`.
- `<doc_depend>`: Dependencies used for generating documentation.

The simplified `tutorials/package.xml` from above looks like this:
```xml
<?xml version="1.0"?>
<package format="2">
  <name>tutorials</name>
  <version>0.0.0</version>
  <description>The tutorials package</description>
  <maintainer email="root@todo.todo">root</maintainer>
  <license>TODO</license>

  <buildtool_depend>catkin</buildtool_depend>
  <depend>roscpp</depend>
  <depend>rospy</depend>
  <depend>std_msgs</depend>
</package>
```

> You can also add an `<export>` tag at the end to group multiple packages into a metapackage.

### 1.4 Building ROS Packages

This section explains how `catkin_make` builds a workspace under the hood. It is essentially a thin wrapper around `cmake` and `make`—the two workflows below are equivalent:
```bash
# First
cd /catkin
catkin_make
# Second
cd /catkin/src
catkin_init_workspace  # Creates a top-level CMakeLists.txt for all packages under src/
mkdir ../build && cd ../build
# Configure the build: install target goes to ../install (if installed), devel setup files go to ../devel
cmake ../src -DCMAKE_INSTALL_PREFIX=../install -DCATKIN_DEVEL_PREFIX=../devel
make  # Compile
# (Optional) Equivalent to `catkin_make install`
make install  # (Optional) Install the built packages into /catkin/install
```

Instead of installing into the workspace's `../install` directory, you can also install directly into the global ROS prefix in a single `catkin_make` command:
```bash
catkin_make -DCMAKE_INSTALL_PREFIX=/opt/ros/noetic install
```

### 1.5 ROS Nodes
First install the `ros-tutorials` package via `apt install ros-noetic-ros-tutorials` (needed if you did not install `desktop-full`).

A running ROS system can be viewed as a **Computation Graph** composed of the following concepts:
1. **Nodes**: Executable processes that communicate with one another by exchanging data over topics.
2. **Messages**: ROS data types used when nodes exchange data over a topic via subscribing (receiving messages) or publishing (sending messages) — **synchronous**.
3. **Topics**: Named buses over which nodes send messages (publish) and receive messages (subscribe) — **asynchronous**.
4. **Master**: Name registration and lookup service that enables nodes to discover one another.
5. **rosout**: The ROS equivalent of `stdout`/`stderr` logging.
6. **roscore**: Bundles the Master, `rosout`, and the Parameter Server (covered later).

![ROS Graph](/figures/robotics/ros/ros1_tutorial/ROS_graph.drawio.png)

Let's walk through a basic ROS workflow:

1. Run `roscore` in a terminal. This must be running before starting any other ROS node (running it in a dedicated `tmux` window in the background while launching nodes in other windows is convenient).
2. In a new terminal, inspect active nodes with `rosnode`. Running `rosnode list` shows all currently running nodes (only `/rosout` at this point).
3. Launch a node with `rosrun <pkg_name> <node_name>`, for example `rosrun turtlesim turtlesim_node` to open the turtle simulator window.
4. Launching the same node a second time with the default name will shut down the existing instance due to a name conflict. To run multiple instances, assign a new name with a [remapping argument](http://wiki.ros.org/Remapping%20Arguments) `__name:=<new_name>`, e.g., `rosrun turtlesim turtlesim_node __name=my_turtle`, which opens a second turtle window 🐢🐢.
5. Verify node connectivity with `rosnode ping <node_name>`.

### 1.6 ROS Topics
Keep `turtlesim_node` running and launch `rosrun turtlesim turtle_teleop_key` in another terminal so you can drive the turtle using the arrow keys.

#### Visualizing the Node Graph with rqt
Install `rqt` to visualize how nodes and topics connect:
```bash
apt-get install ros-noetic-rqt
apt-get install ros-noetic-rqt-common-plugins

rosrun rqt_graph rqt_graph  # Visualize the node graph
rqt_graph  # Can also be launched directly
```
<img src=/figures/robotics/ros/ros1_tutorial/ros1_1_5_rosgraph.png width=50%></img>
Each oval represents a node, arrows indicate the direction of message flow, and the arrow labels show topic names. Here there is a single topic, `/turtle1/cmd_vel`, to which `/teleop_turtle` publishes and `/yy_turtle` subscribes.

#### rostopic Commands
Use `rostopic` subcommands to inspect and interact with topics:
1. `rostopic list`: Lists active topics (pass `-v` for verbose publisher/subscriber details).
2. `rostopic echo </topic_name>`: Prints messages published to the topic in real time.
3. `rostopic type </topic_name>`: Prints the message type of the topic (determined by the publisher; both publisher and subscriber must use the same type).
4. `rostopic pub [args] </topic_name> <data_type> -- <data>`: Publishes a message `data` of type `data_type` to the topic. Use `args` to set a publishing rate (by default it publishes once and waits).
5. `rostopic hz </topic_name>`: Reports the rate (in Hz) at which messages arrive on the topic.

Run `rostopic echo /turtle1/cmd_vel`, switch back to the teleop terminal, and move the turtle to see the outgoing messages. Check the message type with `rostopic type /turtle1/cmd_vel`, which returns `geometry_msgs/Twist`.

Inspect the message fields with `rosmsg show geometry_msgs/Twist`—or combine both in a single pipeline via `rostopic type /turtle1/cmd_vel | rosmsg show`:
```bash
geometry_msgs/Vector3 linear
  float64 x
  float64 y
  float64 z
geometry_msgs/Vector3 angular
  float64 x
  float64 y
  float64 z
```

Knowing the message schema, you can publish velocity commands directly via `rostopic pub`:
```bash
rostopic pub -r 1 /turtle1/cmd_vel geometry_msgs/Twist -- '[2.0, 0.0, 0.0]' '[0.0, 0.0, 0.8]'
```
- `-r 1`: Publishes messages to the topic at 1 Hz.
- `/turtle1/cmd_vel` is the topic name and `geometry_msgs/Twist` is the message type.
- `--`: Marks the end of CLI options before the message arguments (optional if all payloads are quoted with `''` or `""`, but required when unquoted negative numbers appear).
- `'[2.0, 0.0, 0.0]' '[0.0, 0.0, 0.8]'`: Message payload written in ROS command-line YAML syntax ([reference](http://wiki.ros.org/ROS/YAMLCommandLine)).

Open two separate terminals and publish these two commands simultaneously:
```bash
rostopic pub -r 1 /turtle1/cmd_vel geometry_msgs/Twist '[2, 0, 0]' '[0, 0, 2]'
rostopic pub -r 1 /turtle1/cmd_vel geometry_msgs/Twist '[3, 0, 0]' '[0, 0, -2]'
```
You will get the trajectory pattern shown below:
<img src=/figures/robotics/ros/ros1_tutorial/ros1_1_5_draw_circle.png width=50%></img>

Run `rostopic hz /turtle1/color_sensor` to check the publishing rate of the simulator's sensor/render loop (125 Hz on my machine).

Run `rostopic echo /turtle1/pose` to see what fields are published on the pose topic:
```bash
x: 3.218510150909424
y: 7.931597709655762
theta: 2.8436872959136963
linear_velocity: 2.0
angular_velocity: 0.800000011920929
```
You can plot these numeric fields in real time with `rosrun rqt_plot rqt_plot`. In the top-left input box, add each of the following fields using the `+` button on the right:
```bash
/turtle1/pose/x
/turtle1/pose/y
/turtle1/pose/theta
```
If the plot scrolls too quickly, the x-axis window is too narrow. Click the second-to-last toolbar icon to widen the span between `X-Axis, Left` and `Right` (changing either bound adjusts the span, and auto-scroll preserves the new width):

|Configuring the X-Axis Range|Plotted Curves|
|-|-|
|![Configuring the X-Axis Range](/figures/robotics/ros/ros1_tutorial/ros1_1_5_plot_config.png)|![Plotted Curves](/figures/robotics/ros/ros1_tutorial/ros1_1_5_rqt_plot.png)|

### 1.7 ROS Services

Services provide another communication mechanism between ROS nodes. Unlike topics—which are asynchronous (a publisher emits data while subscribers optionally listen)—services are synchronous RPC-style interactions: a client sends a **request** and immediately receives a **response**.

Common `rosservice` commands:
```bash
rosservice list  # List active services (add -n to show which node provides each service)
rosservice info </srv_name>   # Show details for a service: type, args, URI, and node
rosservice call </srv_name> -- <msg>  # Call a service with a request matching `rosservice args </srv_name>`
rosservice find </srv_msg> | rossrv show  # Find services using a given service type
```

Note the two parallel message-inspection tools:
- For topics: `rosmsg show <topic_msg>` inspects the message fields, or directly `rostopic type </topic_name> | rosmsg show`.
- For services: `rossrv show <srv_msg>` inspects the request/response fields, or directly `rosservice type </srv_name> | rossrv show`.

#### Trying It Out
Running `rosservice list` displays the services exposed by `turtlesim`, including:
```bash
/clear  # Clear the drawing trails
/kill  # Remove a turtle
/reset  # Reset the simulation
/spawn  # Spawn a new turtle
...
```

Suppose we want to spawn a new turtle. First inspect what arguments `/spawn` expects via `rosservice info /spawn`:
```bash
Node: /turtlesim  # Providing node
URI: rosrpc://yy-ASUS-TUF-Gaming-A15-FA507XV:41699  # RPC URI
Type: turtlesim/Spawn  # Service message type
Args: x y theta name  # Request arguments: initial position, heading angle, and turtle name
```

Spawn a second turtle with `rosservice call /spawn 5 5 3 "turtle2"`, then check the available turtle topics:
```bash
rostopic list | grep turtle
> /turtle1/cmd_vel
> /turtle1/color_sensor
> /turtle1/pose
> /turtle2/cmd_vel
> /turtle2/color_sensor
> /turtle2/pose
```

Now you can control both turtles simultaneously:
```bash
rostopic pub -r 1 /turtle1/cmd_vel geometry_msgs/Twist '[3, 0, 0]' '[0, 0, 2]'
rostopic pub -r 1 /turtle2/cmd_vel geometry_msgs/Twist '[3, 0, 0]' '[0, 0, -2]'
```

<img src=/figures/robotics/ros/ros1_tutorial/ros1_1_7_double_turtles.png width=50%></img>

#### rosparam (Parameter Server)
See the [official documentation](https://wiki.ros.org/Parameter%20Server). The Parameter Server acts like a global key-value store supporting YAML data types: integers, floats, booleans, dictionaries, and lists (pretty much standard Python data types 😂).

Common commands:
- `rosparam set </param_name> -- <data>`: Sets `param_name` to a YAML value `data`.
- `rosparam get </param_name>`: Retrieves the value of `param_name`.
- `rosparam load <file_name.yaml> [namespace]`: Loads parameters from `file_name.yaml` into `namespace`.
- `rosparam dump <file_name.yaml> [namespace]`: Dumps parameters under `namespace` into `file_name.yaml`.
- `rosparam delete </param_name>`: Deletes a parameter.
- `rosparam list`: Lists all parameter names.

Examples:
- Set a new parameter: `rosparam set /hi -- "[1,2,{'a':3, '3': 0.14},1.2]"` (just like Python literals, dictionary keys must be strings).
- Run `rosparam list` to see all existing parameters.
- Run `rosparam get /hi` to print the parameter value in YAML format.
- Run `rosparam dump test.yaml /turtlesim` to save all `/turtlesim` parameters to `test.yaml`.
- Run `rosparam load test.json /turtlesim` to load saved parameters back into `/turtlesim`.
- Run `rosparam set /turtlesim/background_r 150` to set the red channel of the turtlesim background color to `150`.
- Run `rosservice call /reset` to apply the parameter change—the background color updates immediately!

<img src=/figures/robotics/ros/ros1_tutorial/ros1_1_7_change_background.png width=50%></img>

### 1.8 Logging, Debugging, and roslaunch

#### Logging and Debugging
Install the `rqt` packages if you have not already:
```bash
apt install ros-noetic-rqt ros-noetic-rqt-common-plugins
```
Launch the log viewer with `rosrun rqt_console rqt_console` and the log-level filter with `rosrun rqt_logger_level rqt_logger_level` to inspect logs in real time.

Start a turtle simulator node (`rosrun turtlesim turtlesim_node`) and spawn another turtle (`rosservice call /spawn 1 5 0 ""`); you will see `Info` messages appear in `rqt_console`.

Next, drive the turtle into a wall with `rostopic pub /turtle1/cmd_vel geometry_msgs/Twist -r 1 "[1,0,0]" "[0,0,0]"`. Once it hits the boundary, `rqt_console` starts showing `Warn` messages.

In `rqt_logger_level`, you can filter messages by verbosity level. Selecting Nodes: `/turtlesim`, Loggers: `ros.turtlesim`, and Levels: `Debug` causes `rqt_console` to display the turtle's live pose logs. Log severity levels from highest to lowest priority are:
```bash
Fatal
Error
Warn
Info
Debug
```

Setting a logger to a given level outputs all messages at that priority level and above.

#### Launching Two Synchronized Turtles with roslaunch
Using `*.launch` files, we can start multiple instances of the same node cleanly separated by namespaces. Navigate back to the `tutorials` package with `roscd tutorials` (if you deleted it or forgot to `source` the workspace, recreate it following [Reference: Creating an Empty Package](/posts/19333-en/#creating-an-empty-package)).

```bash
roscd tutorials
mkdir launch && cd launch
vim turtlemimic.launch  # or open with VS Code
```

Paste the launch file below. It launches `rosrun turtlesim turtlesim_node` twice under separate namespaces (`turtlesim1` and `turtlesim2`), prefixing all associated parameters, topics, and node names accordingly.

Meanwhile, `rosrun turtlesim mimic` forwards motion commands from `turtlesim1` to `turtlesim2`:
```xml
<!-- Start of launch file -->
<launch>

  <!-- Launch the first turtlesim window under the "turtlesim1" namespace
       to isolate its nodes, topics, and parameters from the second window -->
  <group ns="turtlesim1">
    <node pkg="turtlesim" name="sim" type="turtlesim_node"/>
  </group>

  <group ns="turtlesim2">
    <node pkg="turtlesim" name="sim" type="turtlesim_node"/>
  </group>

  <!-- Launch the mimic node from turtlesim to forward commands
       from turtlesim1 to turtlesim2 -->
  <node pkg="turtlesim" name="mimic" type="mimic">
    <remap from="input" to="turtlesim1/turtle1"/>
    <remap from="output" to="turtlesim2/turtle1"/>
  </node>

</launch>
```
Save the file and run `roslaunch tutorials turtlemimic.launch` to bring up both turtle windows. Publishing to `turtlesim1` with `rostopic pub /turtlesim1/turtle1/cmd_vel geometry_msgs/Twist -r 1 '[2,0,0]' '[0,0,4]'` now drives both turtles in sync.
> Open question: Why does publishing directly to `turtlesim2` here cause it to move only a tiny distance per step?

Run `rqt` in a terminal and open `Plugins > Introspection > Node Graph` (or launch `rqt_graph` directly), then choose `Nodes/Topics (active)` to inspect the active graph:
<img src=/figures/robotics/ros/ros1_tutorial/ros1_1_8_mimic_node_graph.png width=100%></img>

### 1.9 Introduction to msg and srv
- `msg` (message definition files sent over topics): Plain-text files describing a data structure made up of typed fields.
- `srv` (service definition files for RPC communication): Plain-text files describing a service's data format, split into **request** and **response** sections.

By convention, `msg` files live in a package's `msg/` directory and `srv` files live in `srv/`.

#### msg
A `.msg` file is a simple text file where each line has the form `type name`. Supported field types include:
- `int8, int16, int32, int64, uint[8|16|32|64]`
- `float32, float64`
- `string`
- `time, duration`
- Other `.msg` types (nested messages)
- Variable-length arrays and fixed-length arrays

There is also a special `Header` type typically placed on the first line of a message definition. It automatically expands to `std_msgs/msg/Header.msg`:

```msg
uint32 seq
time stamp
string frame_id
```

As an example, create `/catkin/src/tutorials/msg/test.msg` in our `tutorials` package:
```msg
Header header
string s
float32[2] abc
int32 i
```
Run `source /catkin/devel/setup.sh` followed by `rosmsg show tutorials/test` to inspect the resolved message schema:
```msg
std_msgs/Header header
  uint32 seq
  time stamp
  string frame_id
string s
float32[2] abc
int32 i
```

To use `test.msg` from C++ or Python code, configure code generation at build time by editing two files:
- Edit `package.xml`: uncomment the two lines below (for build-time message generation and runtime message handling):
    ```xml
<build_depend>message_generation</build_depend>
<exec_depend>message_runtime</exec_depend>
    ```
- Edit `CMakeLists.txt` (under `src/tutorials/`):
    1. Add `message_generation` to `find_package(...)`.
    2. Add `message_runtime` to `CATKIN_DEPENDS` inside `catkin_package(...)` (so downstream packages depending on this package automatically pull in `message_runtime`).
    3. Update `add_message_files(...)` to list your message file:
    ```cmake
add_message_files(
  FILES
  test.msg  # your .msg filename
)
    ```
    4. Uncomment `generate_messages(...)`:
    ```cmake
generate_messages(
  DEPENDENCIES
  std_msgs
)
    ```
Now rebuild with `cd /catkin && catkin_make`. Once compilation finishes, the generated message bindings can be found at:
- C++: `/catkin/devel/include/tutorials/test.h`
- Python: `/catkin/devel/lib/python3/dist-packages/tutorials/msg/_test.py`

You can now serialize and deserialize this custom message in your code.

#### srv

Create the `srv/` directory with `roscd tutorials && mkdir srv`, then copy an existing service definition from another package as a template:
```bash
roscd tutorials/src/
roscp rospy_tutorials AddTwoInts.srv test_srv.srv

cat test_srv.srv
> int64 a  # Request fields
> int64 b
> ---
> int64 sum  # Response field
```

Verify that ROS recognizes the new service definition by running `rossrv show tutorials/test_srv.srv`, which should display the exact contents of `test_srv.srv`.

Just as with `.msg` files, enable code generation for `test_srv.srv`:
- Edit `package.xml`: uncomment the same two lines as before:
    ```xml
<build_depend>message_generation</build_depend>
<exec_depend>message_runtime</exec_depend>
    ```
- Edit `CMakeLists.txt` (under `src/tutorials/`):
    1. Add `message_generation` to `find_package(...)` (same as for `msg`).
    2. Update `add_service_files(...)`:
    ```cmake
add_service_files(
  FILES
  test_srv.srv  # your .srv filename — make sure it does not share a name with any *.msg file!
)
    ```
    3. Uncomment `generate_messages(...)`:
    ```cmake
generate_messages(
  DEPENDENCIES
  std_msgs
)
    ```

Rebuild with `cd /catkin && catkin_make`. After the build succeeds, the generated service bindings appear at:
- C++: `/catkin/devel/include/tutorials/[test_srv.h, test_srvRequest.h, test_srvResponse.h]`
- Python: `/catkin/devel/lib/python3/dist-packages/tutorials/srv/_test_srv.py`

Your code can now send service requests and handle responses using `test_srv`.


### 1.10 ROS Python Scripts
#### Running Python Scripts
Create `tmp.py` under `/catkin/src/tutorials/scripts/` and import `rospy` to interact with ROS:
```python
import rospy
# Remove these two imports if you do not have custom msg/srv definitions
from tutorials.msg import test  # Custom message defined earlier
from tutorials.srv import test_srv  # Custom service defined earlier

def play():
  topics = rospy.get_published_topics()  # List currently published topics
  print(topics)

if __name__ == '__main__':
  play()
```

If your script uses custom types under `srv/` or `msg/`, first configure `package.xml` and `CMakeLists.txt` as shown in [Introduction to msg and srv](/posts/19333-en/#19-introduction-to-msg-and-srv), then register your Python script in `CMakeLists.txt`:
```cmake
# Required so rosrun can locate the Python script after building;
# optional during quick direct testing, but recommended for finished packages
catkin_install_python(PROGRAMS
  scripts/easy_play_turtle.py
  DESTINATION ${CATKIN_PACKAGE_BIN_DESTINATION}
)
```
Finally, rebuild with `catkin_make`.

1. Running a script directly:
    1. If it does not depend on custom workspace packages, run it directly in the terminal.
    2. If it imports custom message/service types from the current workspace, run `source /catkin/devel/setup.sh` first to update `PYTHONPATH`, then run the script directly.
    {% spoiler "VS Code Cannot Locate Custom Packages" %}
Press `Ctrl+Shift+P`, type `workspace settings`, press Enter to open workspace settings, and add the following paths:
```python
{
  ...,
  "python.analysis.extraPaths": [
    "/opt/ros/noetic/lib/python3/dist-packages",  # ROS Python libraries
    "/catkin/devel/lib/python3/dist-packages",  # Custom workspace Python packages
  ],
  ...
}
```
    {% endspoiler %}
2. Running via `rosrun`: for a script named `easy_play_turtle.py`, simply run `rosrun tutorials easy_play_turtle.py`.

#### Testing msg and srv
Create the following three scripts inside `/catkin/src/tutorials/scripts/`:
{% spoiler "talker.py" %}
```python
import rospy, os
os.environ['ROSCONSOLE_FORMAT'] = '[${severity}] [${time:%Y-%m-%d %H:%M:%S}]: ${message}'
from std_msgs.msg import Header
from tutorials.msg import test
from tutorials.srv import test_srv, test_srvRequest, test_srvResponse
from threading import Thread
from typing import List

def talker():
  counter = 0
  pub = rospy.Publisher('my_topic', test, queue_size=10)
  rate = rospy.Rate(10) # 10hz
  while not rospy.is_shutdown():
    header = Header(seq=123, stamp=rospy.Time.now(), frame_id='id=1')
    counter += 1
    info = [header, 'str', [1.0, 2.0], counter]
    info = test(*info)
    rospy.loginfo(info)
    pub.publish(info)
    rate.sleep()

def adder():
  def add(req: test_srvRequest):  # service process handle
    ret = test_srvResponse(req.a + req.b)
    rospy.loginfo(f"[ADDer] [{req.a} + {req.b} = {ret.sum}]")
    return ret
  srv = rospy.Service('my_service', test_srv, add)
  print("Adder is ready!")

if __name__ == '__main__':
  rospy.init_node('node_talker', anonymous=True)
  threads: List[Thread] = []
  try:
    threads.append(Thread(target=talker, daemon=True))
    threads.append(Thread(target=adder, daemon=True))
    for thread in threads: thread.start()
    for thread in threads: thread.join()
  except rospy.ROSInterruptException:
    pass
```
{% endspoiler %}

{% spoiler "topic_listener.py" %}
```python
import rospy, os
os.environ['ROSCONSOLE_FORMAT'] = '[${severity}] [${time:%Y-%m-%d %H:%M:%S}]: ${message}'
from tutorials.msg import test


def callback(data: test):
    rospy.loginfo(f"{rospy.get_caller_id()} I heard:")
    rospy.loginfo(f"  Header: seq={data.header.seq}, stamp={data.header.stamp.to_sec()}, frame_id={data.header.frame_id}")
    rospy.loginfo(f"  String: {data.s}")
    rospy.loginfo(f"  Float32[2]: {data.abc}")
    rospy.loginfo(f"  Int32: {data.i}")

def listener():
    rospy.init_node('listener', anonymous=True)
    rospy.Subscriber('my_topic', test, callback)
    rospy.spin()

if __name__ == '__main__':
    listener()
```
{% endspoiler %}

{% spoiler "add_two_ints_client.py" %}
```python
import sys
import rospy
from tutorials.srv import AddTwoInts, AddTwoIntsResponse

def add_two_ints_client(x, y):
  rospy.wait_for_service('my_service')
  try:
    add_two_ints = rospy.ServiceProxy('my_service', AddTwoInts)
    resp1: AddTwoIntsResponse = add_two_ints(x, y)
    return resp1.sum
  except rospy.ServiceException as e:
    print("Service call failed: %s"%e)

def usage():
  return "%s [x y]"%sys.argv[0]

if __name__ == "__main__":
  if len(sys.argv) == 3:
    x = int(sys.argv[1])
    y = int(sys.argv[2])
  else:
    print(usage())
    sys.exit(1)
  print("Requesting %s+%s"%(x, y))
  print("%s + %s = %s"%(x, y, add_two_ints_client(x, y)))
```
{% endspoiler %}

Usage: start `talker.py` first, then run `topic_listener.py` to receive messages or run `add_two_ints_client.py 3 5` where the two trailing arguments are the integers to sum.

Each script's role:
1. `talker.py`: Publishes messages to a topic while concurrently serving an addition service across two threads.
2. `topic_listener.py`: Subscribes to the topic and prints incoming messages.
3. `add_two_ints_client.py`: Accepts two integers from the command line, sends an addition request to the service, and prints the returned sum.

> Every script that calls `rospy.log*()` includes the line below; otherwise, the default timestamp is printed as a raw Unix epoch number with zero readability 😵‍💫:
> ```python
> os.environ['ROSCONSOLE_FORMAT'] = '[${severity}] [${time:%Y-%m-%d %H:%M:%S}]: ${message}'
> ```

Let's break down each of the three scripts:

**`talker.py`**
##### Node Initialization
1. `rospy.init_node('node_talker', anonymous=True)`: Registers the current Python process as a ROS node named `node_talker` (`anonymous=True` appends a unique timestamp/suffix so duplicate instances do not kill existing nodes with the same name).
##### Topic Publishing
2. `pub = rospy.Publisher('my_topic', test, queue_size=10)`: Creates a publisher for a topic:
    - `'my_topic'`: Name of the target topic.
    - `test`: Message class (generated from `msg/test.msg`). If `my_topic` does not exist yet, it is registered with type `test`; otherwise, ROS checks that the type matches the existing topic and raises an error on mismatch.
    - `queue_size=10`: Maximum number of outgoing messages buffered in memory. Because network I/O rarely lags behind memory writes at low rates, setting `100` or `1000` is fine; omitting `queue_size` can trigger synchronous blocking behavior and is generally unsafe.
3. `rate = rospy.Rate(10)`: Paired with `rate.sleep()` to maintain a 10 Hz publishing loop.
4. `pub.publish`: Suppose a topic uses message type `test` with fields `int32 a` and `int32 b`, imported via `from *.msg import test`. There are three equivalent ways to publish:
    - `pub.publish(test(a=10,b=20))`: Pass an explicitly instantiated message object.
    - `pub.publish(10, 20)`: Pass positional arguments unpacked in field order (**does not recursively unpack nested messages**), equivalent to `pub.publish(*args) = pub.publish(test(*args))`.
    - `pub.publish(a=10, b=20)`: Pass keyword arguments, equivalent to `pub.publish(**kwargs) = pub.publish(test(**kwargs))`.
    > Under the hood, all three forms instantiate the message object before publishing.
##### Logging
5. `rospy.loginfo(...)`: Publishes log messages to the `/rosout` topic ([reference](http://wiki.ros.org/rospy/Overview/Logging)); matching helpers include `rospy.logwarn(...)`, `rospy.logerr(...)`, etc.
    > Internally implemented by `_rosout` in `/opt/ros/noetic/lib/python3/dist-packages/rospy/impl/rosout.py`.
##### Service Initialization (Response)
6. `rospy.Service('my_service', test_srv, add)`: Registers a service named `my_service` using service type `test_srv`, invoking `add` to process each incoming request and return a response.

---

**`topic_listener.py`**
##### Topic Subscribing
1. `rospy.Subscriber('my_topic', test, callback)`: Structured similarly to `rospy.Service`:
    - `'my_topic'`: Name of the topic to subscribe to.
    - `test`: Expected message type.
    - `callback`: Function invoked whenever a new message arrives.
2. `rospy.spin()`: Blocks until the node is shut down (similar in spirit to `cv2.waitKey()`, keeping the process alive to dispatch callbacks).

---

**`add_two_ints_client.py`**
##### Service Requests
1. `rospy.wait_for_service('my_service')`: Blocks until `my_service` becomes available.
    > The corresponding helper for topics is `rospy.wait_for_message(topic_name)`.
2. `req = rospy.ServiceProxy('my_service', AddTwoInts)`: Creates a callable client handle for invoking the service:
    - Service name: `'my_service'`.
    - Service type: `AddTwoInts`.
    - The returned callable `req` accepts arguments just like `pub.publish`: an instantiated request object, positional arguments, or keyword arguments—for example, `req(x, y) <=> req(AddTwoIntsRequest(x, y))`. Calling it returns an `AddTwoIntsResponse` object (the service type name suffixed with `Response`).

#### Drawing Shapes with PID-Controlled Turtles
Next, let's write a Python node that uses PID controllers to regulate the turtle's linear velocity (`linear.x`) and angular velocity (`angular.z`). First launch the simulator with `rosrun turtlesim turtlesim_node`, then create `.../tutorials/scripts/play_turtle.py`:
{% spoiler "play_turtle.py" %}
```python
import rospy
import os
from geometry_msgs.msg import Twist
from turtlesim.msg import Pose
from std_srvs.srv import Empty
from turtlesim.srv import Kill, Spawn
import numpy as np
import math
import tyro
from dataclasses import dataclass
os.environ['ROSCONSOLE_FORMAT'] = '[${severity}] [${time:%Y-%m-%d %H:%M:%S}]: ${message}'

@dataclass
class Args:
  fig_id: int = 0
  """the id of figure"""
  reset: bool = True
  """If True, the /reset topic will be traggled"""
  name: str = "turtle1"
  """The name of turtle in turtlesim"""
  hz: int = 10
  """The hz of publish rate"""
  # 1~4hz GG
  # >= 5hz interesting PID control
  # 10hz 34.475s
  # 100hz 35.738s
  # unlimited 35.885s

args = tyro.cli(Args, return_unknown_args=True)[0]

# preprocess fig, turtle_name
ts = np.linspace(0, 2 * np.pi, 30)
xs = 16 * np.sin(ts) ** 3
ys = 13 * np.cos(ts) - 5 * np.cos(2*ts) - 2 * np.cos(3*ts) - np.cos(4*ts)
fig = np.concatenate([xs.reshape(-1,1), ys.reshape(-1,1)], 1)
if args.fig_id == 0:
  scale = np.array([5, 5])
  translation = np.array([2.5, 1])
elif args.fig_id == 1:
  scale = np.array([10, 10])
  translation = np.array([0, 0])
if args.fig_id in [0, 1]:
  for i in range(2):
    fig[:,i] = (fig[:,i] - fig[:,i].min()) / (fig[:,i].max() - fig[:,i].min())
  fig = fig * scale.reshape(1, 2) + translation.reshape(1, 2)
turtle_name = args.name

class PID:
  def __init__(self, Kp, Ki, Kd):
    self.Kp, self.Ki, self.Kd = Kp, Ki, Kd
    self.integral, self.prev_error = 0, 0

  def __call__(self, error):
    self.integral += error
    derivative = error - self.prev_error
    ret = (
      self.Kp * error +
      self.Ki * self.integral +
      self.Kd * derivative
    )
    self.prev_error = error
    return ret

  def reset(self):
    self.integral, self.prev_error = 0, 0

K_linear_p = 1.5
K_linear_i = 0e-6
K_linear_d = 0.1
linear_pid = PID(K_linear_p, K_linear_i, K_linear_d)

K_angular_p = 8.0
K_angular_i = 0.00
K_angular_d = 0.1
angular_pid = PID(K_angular_p, K_angular_i, K_angular_d)

class Player:

  def __init__(self):
    self.x, self.y, self.theta = 0, 0, 0

    rospy.init_node(f'play_{turtle_name}')
    srv_reset = rospy.ServiceProxy('/reset', Empty)
    srv_kill = rospy.ServiceProxy('/kill', Kill)
    if args.reset:
      srv_reset()
    try:
      rospy.loginfo(f"Try to kill {turtle_name}")
      srv_kill(turtle_name)
    except: ...
    srv_spawn = rospy.ServiceProxy('/spawn', Spawn)
    srv_spawn(x=fig[0][0], y=fig[0][1], theta=math.pi/2, name=turtle_name)
    rospy.Subscriber(f'/{turtle_name}/pose', Pose, self.callback)
    self.pub = rospy.Publisher(f"/{turtle_name}/cmd_vel", Twist, queue_size=100)

  def go_target(self, x, y):
    print("Target:", x, y)
    rate = rospy.Rate(args.hz)
    while not rospy.is_shutdown():
      target = np.array([x, y], np.float)
      now = np.array([self.x, self.y])
      dis_error = np.sum((target - now) ** 2) ** 0.5

      target_theta = math.atan2(*(target - now)[::-1])
      ang_error = (target_theta - self.theta + math.pi) % (2 * math.pi) - math.pi

      vel_msg = Twist()
      vel_msg.linear.x = linear_pid(dis_error)
      vel_msg.angular.z = angular_pid(ang_error)
      self.pub.publish(vel_msg)
      if dis_error < 0.1: break
      rate.sleep()

  def callback(self, data: Pose):
    self.x, self.y, self.theta = data.x, data.y, data.theta

  def run(self):
    for pos in fig:
      self.go_target(*pos)
      linear_pid.reset()
      angular_pid.reset()

if __name__ == '__main__':
  player = Player()
  player.run()

```
{% endspoiler %}

After building with `catkin_make`, run the two nodes in separate terminals:
```bash
rosrun tutorials play_turtle.py --fig-id 0 --reset --name turtle1  # Terminal 1
rosrun tutorials play_turtle.py --fig-id 1 --no-reset --name turtle2  # Terminal 2
```

Alternatively, create `draw_double_love.launch` inside `launch/` and start everything in one command via `roslaunch tutorials draw_double_love.launch`:
{% spoiler "launch/draw_double_love.launch" %}
```xml
<launch>
  <node pkg="turtlesim" name="sim" type="turtlesim_node"/>
  <group ns="play1">
    <node pkg="tutorials" name="play" type="play_turtle.py"
      args="--fig-id 0 --no-reset --name turtle1"
      output="screen"/>
  </group>
  <group ns="play2">
    <node pkg="tutorials" name="play" type="play_turtle.py"
      args="--fig-id 1 --no-reset --name turtle2"
      output="screen"/>
  </group>
</launch>
```
{% endspoiler %}

Key implementation details to watch out for:
1. **PID gain tuning**: Experimenting with different gain combinations is insightful, though aggressive gains can easily make the controller unstable.
2. **Wrapping angular error**: After computing the raw angle difference `ang_error`, apply $(\delta+\pi)\%(2\pi) - \pi$ to wrap angles outside $[-\pi,\pi]$ back into the principal interval. For example, when $\alpha_{target}=0.8\pi,\alpha_{now}=-0.8\pi$, the raw difference is $\delta=\alpha_{target}-\alpha_{now}=1.6\pi$, even though the two headings are very close and only require turning by $-0.4\pi$. Turning through $1.6\pi$ instead can destabilize the PID loop.
3. **Control frequency**: Try varying `--hz 10` (default `10`). Lower frequencies cause severe oscillation or failure in PID tracking, whereas much higher frequencies show diminishing returns.
4. **Ignoring ROS launch arguments**: When `*.launch` starts a node, `roslaunch` automatically passes ROS command-line arguments (CLAs) such as `__name:=` and `__log:=` to Python. Your CLI parser must ignore unknown arguments—pass `return_unknown_args=True` in `tyro`, or use `parser.parse_known_args()` with `argparse`.
5. **Printing node logs**: By default, `info` logs emitted by nodes started via `*.launch` are not printed to the terminal; add `output="screen"` to display them.


|Drawing Process|Result|
|-|-|
|![Drawing double hearts](/figures/robotics/ros/ros1_tutorial/ros1_1_10_turtle_double_loves.gif)|![Result](/figures/robotics/ros/ros1_tutorial/ros1_1_10_turtle_double_loves.png)|


### 1.11 Recording Topics with rosbag
#### Recording a Bag
Create a working directory with `mkdir ~/bagfiles && cd ~/bagfiles`, then run `rosbag record -a` to record messages from all active topics until stopped. For example:
```bash
rosrun turtlesim turtlesim_node
rosbag record -a  # Start recording
rosrun tutorials play_turtle.py  # Run the drawing script
# Once drawing finishes, press Ctrl+C to stop recording
```
When stopped, a `*.bag` file is saved in the current directory. Run `rosbag info *.bag` to inspect metadata such as total duration and message counts per topic, and replay recorded messages as follows:
```bash
rosbag play *.bag  # Replay all recorded messages at 1x speed
rosbag play -r 2 *.bag  # Replay at 2x speed
```
After resetting with `rosservice call /reset`, running two replays at 1x speed plus one replay at 2x speed produces the result below:
<img src=/figures/robotics/ros/ros1_tutorial/ros_1_11_bag_play.png width=50%></img>

To record only specific topics instead of everything, specify them explicitly:
```bash
# -O sets the output filename to draw_love.bag
# Trailing arguments list the topics to record
rosbag record -O draw_love /turtle1/cmd_vel
```
Replaying with `rosbag play draw_love.bag` reproduces the same trajectory as the full-topic recording above.

#### Saving Messages as YAML
A `.bag` file stores timing and publish-rate metadata alongside message payloads. If you only want the raw message data in YAML format, capture `rostopic echo <topic_name> | tee <filename>.yaml` during playback:
```bash
rostopic echo /turtle1/cmd_vel | tee cmd_vel.yaml  # Terminal 1
rosbag play 2024-12-16-14-11-27.bag -i  # Terminal 2; -i (immediate) plays back all messages without waiting
```
Opening `cmd_vel.yaml` then shows every recorded message in plain YAML.
