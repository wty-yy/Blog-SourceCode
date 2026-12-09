---
title: Pinhole Camera Model Principles and Calibration
hide: true
lang: en
math: true
abbrlink: 44869-en
date: 2024-07-02 20:29:56
index_img:
banner_img:
category:
 - Robotics
tags:
---

> Using the Intel RealSense D435i depth camera as an example, this post walks through obtaining camera intrinsics and distortion parameters with ROS1 + RealSense + Kalibr, followed by two methods for estimating camera extrinsics.

## Pinhole Camera Model

First, let's clarify the relationship among the three coordinate systems:

![Coordinate system transformations](/figures/robotics/camera_calibration/坐标系转换.png)

Pixel coordinate system: a 2D coordinate system $p\text{-} xy$ with its origin at the center of the image plane, measured in pixels, with coordinates denoted $(u,v)$.

Camera coordinate system: a 3D coordinate system $O\text{-}X_cY_cZ_c$ with its origin at the pinhole (optical center), measured in meters, with coordinates denoted $(x_c,y_c,z_c)$.

World coordinate system: a 3D coordinate system $O_w\text{-}X_wY_wZ_w$ whose origin can be placed at any point in 3D space, measured in meters, with coordinates denoted $(x_w,y_w,z_w)$.

> Note: $z_c$ is the depth value recorded in a depth camera's depth map, measured in meters.

The transformation between the pixel coordinate system and the camera coordinate system is:
$$
\begin{bmatrix}
u\\v\\1
\end{bmatrix} =
\begin{bmatrix}
f_x&0&u_0\\
0&f_y&v_0\\
0&0&1
\end{bmatrix}
\begin{bmatrix}
x_c/z_c\\y_c/z_c\\1
\end{bmatrix} = K
\begin{bmatrix}
x_c'\\y_c'\\1
\end{bmatrix}
$$
where $K$ is the intrinsic matrix ($f_x,f_y$ are $\text{focal length} \times \text{scale factor}$ along the two axes, respectively), and $x_c',y_c'$ are the normalized camera coordinates prior to undistortion. Applying the radial-tangential undistortion mapping $f_{dist}$:
$$
\begin{cases}
x_c'\gets x_c'(1+k_1r^2+k_2r^4+k_3r^6)+2p_1xy+p_2(r^2+2x^2),\\
y_c'\gets y_c'(1+k_1r^2+k_2r^4+k_3r^6)+p_1(r^2+2y^2)+2p_2xy.\\
\end{cases}\iff \boldsymbol{x}'_c \gets f_{dist}(\boldsymbol{x}'_c)
$$
where $r^2=(x'_c)^2+(y'_c)^2$. From this, we obtain the undistorted camera coordinates:
$$
\begin{bmatrix}
x_c\\y_c\\z_c
\end{bmatrix} \gets
\begin{bmatrix}
x'_c\\y'_c\\1
\end{bmatrix}z_c\iff f_{proj}\left((x_c,y_c,z_c)^T\right):=(x_c/z_c,y_c/z_c,1)^T
$$
where $f_{proj}$ is the projection mapping (whose inverse is $f_{proj}^{-1}(x)=z_c\cdot x$). The transformation between the camera coordinate system and the world coordinate system is:
$$
\begin{bmatrix}
x_c\\y_c\\z_c
\end{bmatrix} = 
R\begin{bmatrix}
x_w\\y_w\\z_w
\end{bmatrix} + \boldsymbol{t}\tag{1}
$$
where $R$ is the rotation matrix (an orthogonal matrix with determinant $1$) and $\boldsymbol{t}$ is the translation vector. Putting everything together, let the world coordinates be $\boldsymbol{x}_w\in\mathbb{R}^3$ and the homogeneous pixel coordinates be $\boldsymbol{x}_{img} \in\mathbb{R}^3$ (padded with $1$ in the $z$-component). The complete projection pipeline is:
$$
\boldsymbol{x}_{img} = Kf_{dist}^{-1}f_{proj}(R\boldsymbol{x}_{w}+\boldsymbol{t})\iff \boldsymbol{x}_w=R^{-1}\left(z_{c}\cdot f_{dist}(K^{-1}\boldsymbol{x}_{img})-t\right)\tag{2}
$$
where $K$ is the intrinsic matrix, $f_{dist}$ denotes the undistortion mapping, $f_{dist}^{-1}$ denotes the lens distortion introduced by the camera itself, $f_{proj}$ denotes the projection mapping, $R$ is the rotation matrix, $\boldsymbol{t}$ is the position of the world coordinate origin expressed in the camera coordinate system, and $z_c$ is the depth value measured by the depth camera. The left-hand equation describes **how a pinhole camera captures an image**, whereas the right-hand equation describes **back-projecting a pixel from a depth camera image to world coordinates** (commonly used in computer vision).

## Installing ROS1, RealSense SDK, and Kalibr with Docker
We use the Kalibr toolbox to estimate the camera's distortion parameters. Following the [official installation guide](https://github.com/ethz-asl/kalibr/wiki/installation), I tried both approaches: building from source first, and then installing via Docker.

{% spoiler Building Kalibr from Source (Failed 😢) %}
It turned out that the system ships with Python 3.10, whereas building Kalibr requires Boost compiled against Python 3.8. Downgrading Python conflicts with ROS1, which automatically pulls in the newer version, leaving no clean workaround (my failed attempt is documented below):

1. Install ROS1: follow [BiliBili - Installing ROS1 Noetic Ninjemys via apt on Ubuntu 22.04](https://www.bilibili.com/read/cv30135783/).
2. Install Python packages: I used `mamba` (`conda` works the same way) to create a new `python 3.8.*` environment and installed the dependencies with `pip`: `pip install catkin-tools osrf-pycommon scipy matplotlib wxpython pyx `

3. Build errors encountered:
   - `fatal error: libv4l2.h: No such file or directory`: run `sudo apt install libv4l-dev`.
   - `fatal error: pyconfig.h: No such file or directory`: locate `pyconfig.h` using `find /usr/include -name pyconfig.h`. For example, mine returned `/usr/include/python3.10/pyconfig.h`, meaning the header lives in `/usr/include/python3.10/`. Following [this Stack Overflow answer](https://stackoverflow.com/a/22674820), add it to the environment variable: `export CPLUS_INCLUDE_PATH="$CPLUS_INCLUDE_PATH:/usr/include/python3.10/"`.
   - `fatal error: boost/detail/endian.hpp: No such file or directory`: similarly, locate `boost/detail/endian.hpp` (mine was under `/usr/include/`) and add it to the C++ include path via `export CPLUS_INCLUDE_PATH="$CPLUS_INCLUDE_PATH:/usr/include/"`. **Note**: my `/detail` directory did not contain `endian.hpp`, so I also created a symlink: `sudo ln -sf /usr/include/boost/endian.hpp /usr/include/boost/detail/endian.hpp`.
   - `fatal error: stdlib.h: No such file or directory`: similarly, locate `stdlib.h` and add `CPLUS_INCLUDE_PATH="$CPLUS_INCLUDE_PATH:/usr/include/c++/11/"`.
   - Even after fixing these, linking with `boost` kept failing with `libboost_python310.so.1.74.0 (3.10, Boost_PYTHON_VERSION=3.8)`. I also tried downloading `boost` and manually building it for `python 3.8`, which still failed, so I eventually gave up on a native build.
{% endspoiler %}

**Installing Kalibr via Docker (Success)**: Note that Docker only provides Kalibr itself; you still need ROS1 installed on the host machine to capture data from the camera.

1. Install ROS1: refer to [BiliBili - Installing ROS1 Noetic Ninjemys via apt on Ubuntu 22.04](https://www.bilibili.com/read/cv30135783/).

2. Install Docker: refer to [Tencent Cloud - Detailed Guide to Installing Docker on Ubuntu](https://cloud.tencent.com/developer/article/2309562). Be sure to **configure the user group**, otherwise you will have to prefix every command with `sudo`. (For common Docker commands, see my notes in [MyBlog - Docker Installation and Common Commands](/posts/51856-en/).)

3. Accelerate Docker with a proxy: Since public Docker registry mirrors in mainland China were shut down on June 6, 2024, connecting to Docker Hub now requires a proxy—see [MyBlog - Docker Proxy Acceleration](/posts/51856-en/#docker-proxy-acceleration). (Legacy method: update the Docker registry mirror and DNS settings following [CSDN - Fixing Slow or Hanging Docker Image Pulls](https://blog.csdn.net/m0_65933139/article/details/130181525); a single mirror is enough—I used `https://ustc-edu-cn.mirror.aliyuncs.com`—and **be sure to verify whether your DNS was modified**.)

> I also uploaded my preconfigured Ubuntu 20.04 Kalibr image to Docker Hub at [wtyyy/kalibr2004](https://hub.docker.com/repository/docker/wtyyy/kalibr2004/general). You can `pull` it directly and launch it with the command in step 4.

4. Install Docker-Kalibr: refer to the [official guide - Using the Docker Images](https://github.com/ethz-asl/kalibr/wiki/installation#using-the-docker-images) and for GUI visualization see [CSDN - Visualizing Docker Containers with ROS (e.g., Gazebo, RViz)](https://blog.csdn.net/zkk9527/article/details/121159353):

   ```bash
   FOLDER=/home/wty/Programs/kalibr/data  # Local data directory (**change this to your own path**)
   xhost +local:root  # Grant root local X11 display access for visualizing ROS images
   docker run -it \  # Start an interactive terminal
   	--privileged \  # Grant host root privileges to access external hardware devices
   	--net=host \  # Share the host network so http_proxy/https_proxy work directly
   	-e "DISPLAY" -e "QT_X11_NO_MITSHM=1" \  # Environment variables for GUI rendering
   	-v "/dev:/dev" \  # Mount host devices to access the camera
       -v "/tmp/.X11-unix:/tmp/.X11-unix:rw" \  # X11 forwarding socket
       -v "$FOLDER:/data" \  # Mount local data directory to /data inside the container
       kalibr  # Image name to run
   # Single-line version
   docker run -it --privileged --net=host -e "DISPLAY" -e "QT_X11_NO_MITSHM=1" -v "/dev:/dev" -v "/tmp/.X11-unix:/tmp/.X11-unix:rw" -v "$FOLDER:/data" kalibr
   ```

5. Load the environment inside Docker:

   ```bash
   source devel/setup.bash
   ```

   You can append this line to `~/.bashrc`. Note that after modifying a container, you should commit the changes to an image with `docker commit kalibr kalibr:v1` (renaming/tagging from `kalibr -> kalibr:v1`), and launch future containers from the new `kalibr:v1` image. To clean up unused images and containers, see [How to Cleanly Remove Docker Images and Containers](https://blog.csdn.net/u014282578/article/details/127866389). Sample camera calibration datasets can be downloaded [here](https://github.com/ethz-asl/kalibr/issues/514).

6. Next, install RealSense™ SDK 2.0. Follow the [official guide - Linux Distribution](https://github.com/IntelRealSense/librealsense/blob/master/doc/distribution_linux.md#installing-the-packages) to install `librealsense2-dkms, librealsense2-utils`, plug in the camera, and run `realsense-viewer`. If the visualization interface shown below appears, the installation succeeded (remember to toggle on the camera streams in the left sidebar):

<div align='center'>
   <img src=/figures/robotics/camera_calibration/realsense_viewer1.png width=49%></image>
   <img src=/figures/robotics/camera_calibration/realsense_viewer2.png width=49%></image>
</div>

### Intrinsic Calibration (Direct Retrieval)
> The intrinsic matrix $K$ of the D435i can be read directly via the RealSense SDK (which is more accurate), or estimated during the distortion calibration procedure described below.

To publish the camera stream as ROS topics (in ROS, each hardware device must be launched as a node, listed with `rosnode list`; each node exposes various topics carrying data and parameters, listed with `rostopic list` and inspected with `rostopic echo ${topic-name}`; launching the D435 camera requires the RealSense ROS packages), **retrieve the intrinsics** as follows:

First, lock the camera resolution to match what your Python pipeline reads—here we set it to `1280x720` by editing `rs_camera.launch`:

```bash
cd /opt/ros/noetic/share/realsense2_camera/launch/rs_camera.launch
# Around line 26, set infra_width and infra_height to 1280x720
<arg name="infra_width"         default="1280"/>
<arg name="infra_height"        default="720"/>
# Around line 33, set color_width and color_height to 1280x720
<arg name="color_width"         default="1280"/>
<arg name="color_height"        default="720"/>
```

Run `roslaunch realsense2_camera rs_camera.launch` to start the camera node, inspect the active topics with `rostopic list` (left), and echo the camera info using `rostopic echo /camera/color/camera_info` (right):

![Retrieving the camera intrinsic matrix via ROS + RealSense](/figures/robotics/camera_calibration/ROS+RealSense获取相机内参矩阵.png)

The intrinsic matrix `K: [908.2644653320312, 0.0, 650.677978515625, 0.0, 907.4638671875, 370.1951904296875, 0.0, 0.0, 1.0]` is the row-major flattened $3\times 3$ matrix, whose non-zero entries correspond to $f_x,u_0,f_y,v_0$ (the values differ from those obtained in the ROS2 section because a different camera unit was used).

### Distortion Coefficient Calibration
> References: Kalibr [official tutorial](https://github.com/ethz-asl/kalibr/wiki/multiple-camera-calibration) and [CSDN - Step-by-Step Calibration Guide for Intel RealSense D435i](https://blog.csdn.net/weixin_42705114/article/details/109721864).

#### Viewing the Live Camera Feed

First, let's verify how to view the live camera stream in `rviz`. Start the camera node with `roslaunch realsense2_camera rs_camera.launch`, open a second terminal (e.g., via `tmux` or by attaching to the Docker container in `vscode`), and run `rviz`. In the RViz window, navigate to `Add -> By topic -> /camera/color/image_raw/image -> OK` to display the live camera image (drag the panel out from the sidebar to resize it):

<div align='center'>
    <image src=/figures/robotics/camera_calibration/rviz使用1.png width=39%></image>
    <image src=/figures/robotics/camera_calibration/rviz使用2.png width=19%></image>
    <image src=/figures/robotics/camera_calibration/rviz使用3.png width=39%></image>
</div>


#### Obtaining a Calibration Target

**Method 1** (Generate locally)

Calibration requires a printed calibration target. Following the official configuration template, create the target config file in the shared directory:

```bash
❯ cat /data/april.yaml
target_type: 'aprilgrid'    # gridtype
tagCols: 6                  # number of apriltags
tagRows: 6                  # number of apriltags
tagSize: 0.088              # size of apriltag, edge to edge [m]
tagSpacing: 0.3             # ratio of space between tags to tagSize
```

Generate the corresponding target `pdf` file with:

```bash
kalibr_create_target_pdf --type apriltag --nx 6 --ny 6 --tsize 0.088 --tspace 0.3 /data/target.pdf
```

You will now find `target.pdf` in your host shared directory `$FOLDER`, ready for printing. (However, this default board is very large and does not fit on A4 paper; manually adjusting the dimensions works but is tedious, so Method 2 below is recommended.)

---

**Method 2** (Generate online — recommended, prints directly on A4 paper)
Visit [calib.io/Pattern Generator](https://calib.io/pages/camera-calibration-pattern-generator) and configure the following parameters:
```bash
Target Type: Kalibr/AprilGrid
Board Width [mm]: 297
Board Height [mm]: 210
Rows: 5
Columns: 6
Tag Size [mm]: 19
```
This generates the [PDF file](/figures/robotics/camera_calibration/targetboard_A4_kalibr_aprilgrid_200x150_5x6_19.pdf), which you can print directly on A4 paper. The matching target configuration file is:
```bash
❯ cat /data/april.yaml
target_type: 'aprilgrid'    # gridtype
tagCols: 6                  # number of apriltags
tagRows: 5                  # number of apriltags
tagSize: 0.019              # size of apriltag, edge to edge [m]
tagSpacing: 0.3             # ratio of space between tags to tagSize
```

#### Recording a ROS Bag

Because Kalibr runs offline, we first record a ROS bag. There is no need to calibrate at the camera's native frame rate, so create a throttled topic `/color` at a fixed 10 Hz (any reasonably low rate works): `rosrun topic_tools throttle messages /camera/color/image_raw 10.0 /color`. Next, open the `/color` topic in `rviz` as shown earlier—you should notice the lower frame rate. Hold the calibration board in front of the camera and start recording with `rosbag record -O /data/camd435i_10hz /color`. Move and tilt the board across the camera's field of view during recording, then press `Ctrl+C` to stop. The bag file is saved to `/data/camd435i_10hz.bag`.

#### Computing the Intrinsic Matrix and Distortion Coefficients

If `kalibr_calibrate_cameras` cannot be found, add it to `PATH` with `export PATH=/catkin_ws/devel/lib/kalibr:$PATH`.

Run the following command ([corner detection visualization video](https://drive.google.com/file/d/19TT175ZED-C_JfZUa_B8XhbsDBknxlpf/view?usp=drive_link)):

````bash
kalibr_calibrate_cameras --target /data/april.yaml \  # Calibration target config file
	--bag /data/camd435i_10hz.bag \  # Recorded ROS bag file
	--models pinhole-radtan \  # Pinhole camera model with radial-tangential distortion
	--topics /color \  # Recorded image topic
	--show-extractio  # Visualize corner extraction results
# Single-line version
kalibr_calibrate_cameras --target /data/april.yaml --bag /data/camd435i_10hz.bag --models pinhole-radtan --topics /color --show-extractio
````

Once finished, three output files (`*.pdf, *.txt, *.yaml`) are generated in the shared `/data` directory.

{% spoiler My *.txt Output File %}
```txt
Calibration results
====================
Camera-system parameters:
cam0 (/color):
    type: <class 'aslam_cv.libaslam_cv_python.DistortedPinholeCameraGeometry'>
    distortion: [ 0.1136323  -0.24918569 -0.00006587  0.00135696] +- [0.00317183 0.00929075 0.00046802 0.00045858]
    projection: [900.87667006 900.02687406 652.03098026 367.2331528 ] +- [0.92552758 0.81790359 1.04089438 1.11924883]
    reprojection error: [0.000000, 0.000000] +- [0.268245, 0.238228]



Target configuration
====================

  Type: aprilgrid
  Tags:
    Rows: 6
    Cols: 6
    Size: 0.088 [m]
    Spacing 0.026399999999999996 [m]
```
{% endspoiler %}

The undistortion-to-camera projection relation is:
$$
\begin{bmatrix}
x_c\\y_c\\z_c
\end{bmatrix} \gets
\begin{bmatrix}
x'_c\\y'_c\\1
\end{bmatrix}z_c\iff f_{proj}\left((x_c,y_c,z_c)^T\right)
$$

From the output, the distortion coefficients are `[ 0.1136323  -0.24918569 -0.00006587  0.00135696]`, where the first two are the radial distortion coefficients $k_1,k_2$ and the last two are the tangential distortion coefficients $p_1,p_2$. The estimated intrinsic matrix is close to the factory intrinsics read directly via ROS + RealSense, though slightly less accurate, so we stick with the directly retrieved intrinsics for downstream calculations.

## Extrinsic Calibration
With the **intrinsic matrix and distortion parameters**, we can transform between pixel coordinates and camera coordinates. Finding the **rotation + translation** (rigid/affine transformation) then connects the camera coordinate system to the world coordinate system. Recall **Equation $(1)$ (camera-to-world coordinates)** and **Equation $(2)$ (image-to-world coordinates)** from the [Pinhole Camera Model](./#pinhole-camera-model) section:
$$
\begin{bmatrix}
x_c\\y_c\\z_c
\end{bmatrix} = 
R\begin{bmatrix}
x_w\\y_w\\z_w
\end{bmatrix} + \boldsymbol{t}\tag{1}
$$
$$
\boldsymbol{x}_{img} = Kf_{dist}^{-1}f_{proj}(R\boldsymbol{x}_{w}+\boldsymbol{t})\iff \boldsymbol{x}_w=R^{-1}\left(z_{c}\cdot f_{dist}(K^{-1}\boldsymbol{x}_{img})-t\right)\tag{2}
$$

These two equations correspond to two ways of computing $R,T$:

- Direct calculation via Equation $(1)$: Locate the image projections of three known points in the **world coordinate system**—$(0,0,0)$, $(1,0,0)$, and $(0,1,0)$—via vision/detection, and back-project them using the intrinsic matrix $K$ and depth values $z_c$ to obtain their **camera coordinates** $(x_c,y_c,z_c)$. Substituting these three point pairs into Equation $(1)$ yields $\boldsymbol{t}$ and the first two columns $\boldsymbol{r}_1,\boldsymbol{r}_2$ of $R:=(\boldsymbol{r}_1,\boldsymbol{r}_2,\boldsymbol{r}_3)$, while the third column is obtained via the cross product $\boldsymbol{r}_3=\boldsymbol{r}_1\times \boldsymbol{r}_2$. However, because noise in $z_c$ can introduce error, this method cannot guarantee $\boldsymbol{r}_1\perp\boldsymbol{r}_2$, meaning $R$ may not be a strictly valid rotation matrix. (See `calPoseFrom3Points` in [`get_extri.py`](https://github.com/wty-yy/tri-fingers/blob/master/code/camera/get_extri.py).)

- Direct calculation via Equation $(2)$: An alternative approach that does not rely on depth data uses least-squares estimation via OpenCV's [`solvePnP`](https://docs.opencv.org/4.x/d9/d0c/group__calib3d.html#ga549c2075fac14829ff4a58bc931c033d) (see the official documentation on [Perspective-n-Point (PnP) pose computation](https://docs.opencv.org/4.x/d5/d1f/calib3d_solvePnP.html)). Given $n$ corresponding point pairs $(\boldsymbol{x}_c)_i,(\boldsymbol{x}_w)_i$ between the camera and world frames, $R,T$ are obtained by solving the optimization problem:

$$
\begin{gathered}
\min_{R,T}\sum_{i=1}^n||(x_c)_i-(R(x_w)_i+T)||_2^2,\\
s.t.\quad R^TR = I, \text{det}(R) = 1
\end{gathered}
$$

### Simulating the Pinhole Camera Model
Even without a physical camera, we can use NumPy and OpenCV (`cv2`) in Python to project synthetic 3D points onto a 2D image plane using the pinhole camera model, visualize the result to simulate image formation, and recover the camera extrinsics with both methods above:
![Pinhole camera model simulation](/figures/robotics/camera_calibration/camera_projection_demo.gif)
#### Defining 3D Objects
```python
class SpaceObject:
  x_world: np.ndarray
  lines: np.ndarray

class Cube(SpaceObject):
  def __init__(self, width=1, center=np.array([0,0,0])):
    self.width = width
    self.center = center
    self.x_world = (np.array([
      [0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1],
      [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1],
    ], np.float32) - np.array([0.5]*3, np.float32)) * width + np.ones(3, np.float32) * center
    self.lines = np.array([
      [0, 1], [0, 2], [1, 4], [2, 4],
      [0, 3], [1, 5], [2, 6], [4, 7],
      [5, 7], [6, 7], [3, 6], [3, 5],
    ], np.int32)

class Triangle(SpaceObject):
  def __init__(self, pos=None):
    if pos is None:
      pos = [(1,0,0), (0,1,0), (0,0,0)]
    self.x_world = np.array(pos, np.float32)  # (3, 3)
    self.lines = np.array([[0, 1], [1, 2], [2, 0]], np.int32)
```

#### Defining the Camera
```python
def rotation_3d(rot: Sequence):
  rx, ry, rz = rot
  sin, cos = np.sin, np.cos
  Rx = np.array([[1,0,0],[0,cos(rx),-sin(rx)],[0,sin(rx),cos(rx)]], np.float32)
  Ry = np.array([[cos(ry),0,sin(ry)],[0,1,0],[-sin(ry),0,cos(ry)]], np.float32)
  Rz = np.array([[cos(rz),-sin(rz),0],[sin(rz),cos(rz),0],[0,0,1]], np.float32)
  return Rx @ Ry @ Rz

class Camera:
  def __init__(self, fx=800, fy=800, u0=256, v0=256, rot=[np.pi/4,np.pi/6,np.pi/4], tran=[0,0,5], name='camera'):
    self.name = name
    self.fx, self.fy, self.u0, self.v0 = fx, fy, u0, v0
    self.img_size = (self.u0 * 2, self.v0 * 2)
    self.K = np.array([
      [fx, 0, u0],
      [0, fy, v0],
      [0, 0, 1]
    ], np.float32)
    self.rot = np.array(rot, np.float32)
    self.R = rotation_3d(rot)
    self.T = np.array(tran, dtype=np.float32)
    self.x_camera, self.x_img = [], []

  def cap(self, obj: SpaceObject, draw_vertex=True, show=True, delay=10, img=None):
    x_world = obj.x_world  # (N, 3)
    x_camera = x_world @ self.R.T + self.T.T
    self.x_camera.append(x_camera)
    x_img = x_camera @ self.K.T / x_camera[:, -1:]
    x_img = x_img[:, :2].astype(np.int32)
    self.x_img.append(x_img)
    if img is None:
      img = np.zeros((*self.img_size, 3), np.uint8)
    for (i, j) in obj.lines:
      cv2.line(img, x_img[i], x_img[j], color=(255,192,203), thickness=2)
    if draw_vertex:
      for pos in x_img:
        cv2.circle(img, pos, radius=1, color=(255,0,0), thickness=4)
    if show: self.show(img, delay)
    return img

  def cap_multi(self, objs: Sequence[SpaceObject], delay=10):
    img = None
    self.x_img = []
    for obj in objs:
      img = self.cap(obj, draw_vertex=False, show=False, img=img)
    self.x_img = np.concatenate(self.x_img, 0)
    self.show(img, delay)
    return img

  def show(self, img, delay):
    cv2.imshow(self.name, img)
    cv2.waitKey(delay)
```
#### Extrinsic Calibration
```python
def get_extrinsics_img_and_world(x_img: np.ndarray, x_world: np.ndarray, K: np.ndarray, dist=None):
  """
  Give one-to-one N points in two coordinate systems, return world coor-sys to camera coor-sys.
  Args:
    x_img [shape=(N,3)]: Points in image coordinate system
    x_world [shape=(N,3)]: Points in world coordinate system
    K [shape=(3,3)]: Camera internal matrix
    dist [shape=(4,) or None]: If not None, give distortion coefficients k1, k2, p1, p2 (option: [k3, k4] after)
  """
  assert len(x_img) == len(x_world)
  _, R, T = cv2.solvePnP(
    x_world.astype(np.float32), x_img.astype(np.float32), K.astype(np.float32), distCoeffs=dist,
    flags=cv2.SOLVEPNP_P3P
  )
  R, _ = cv2.Rodrigues(R)
  return R, T

def get_extrinsics_camera_and_world(o: np.ndarray, x: np.ndarray, y: np.ndarray):
  """
  Args:
    o [shape=(3,)]: World (0, 0, 0) in camera coordinate system
    x [shape=(3,)]: World (x, 0, 0) in camera coordinate system, x can be any real number
    y [shape=(3,)]: World (0, y, 0) in camera coordinate system, y can be any real number
  Returns:
    R: Rotation matrix
    T: Translation vector
  """
  T = o
  r1, r2 = (x - T) / np.linalg.norm(x - T), (y - T) / np.linalg.norm(y - T)
  r3 = np.cross(r1, r2)
  r3 /= np.linalg.norm(r3)
  return np.array([r1,r2,r3], np.float32).T, T.T
```
#### Complete Code
```python
import numpy as np
import cv2
from typing import Sequence

class SpaceObject:
  x_world: np.ndarray
  lines: np.ndarray

class Cube(SpaceObject):
  def __init__(self, width=1, center=np.array([0,0,0])):
    self.width = width
    self.center = center
    self.x_world = (np.array([
      [0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1],
      [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1],
    ], np.float32) - np.array([0.5]*3, np.float32)) * width + np.ones(3, np.float32) * center
    self.lines = np.array([
      [0, 1], [0, 2], [1, 4], [2, 4],
      [0, 3], [1, 5], [2, 6], [4, 7],
      [5, 7], [6, 7], [3, 6], [3, 5],
    ], np.int32)

class Triangle(SpaceObject):
  def __init__(self, pos=None):
    if pos is None:
      pos = [(1,0,0), (0,1,0), (0,0,0)]
    self.x_world = np.array(pos, np.float32)  # (3, 3)
    self.lines = np.array([[0, 1], [1, 2], [2, 0]], np.int32)

def rotation_3d(rot: Sequence):
  rx, ry, rz = rot
  sin, cos = np.sin, np.cos
  Rx = np.array([[1,0,0],[0,cos(rx),-sin(rx)],[0,sin(rx),cos(rx)]], np.float32)
  Ry = np.array([[cos(ry),0,sin(ry)],[0,1,0],[-sin(ry),0,cos(ry)]], np.float32)
  Rz = np.array([[cos(rz),-sin(rz),0],[sin(rz),cos(rz),0],[0,0,1]], np.float32)
  return Rx @ Ry @ Rz

class Camera:
  def __init__(self, fx=800, fy=800, u0=256, v0=256, rot=[np.pi/4,np.pi/6,np.pi/4], tran=[0,0,5], name='camera'):
    self.name = name
    self.fx, self.fy, self.u0, self.v0 = fx, fy, u0, v0
    self.img_size = (self.u0 * 2, self.v0 * 2)
    self.K = np.array([
      [fx, 0, u0],
      [0, fy, v0],
      [0, 0, 1]
    ], np.float32)
    self.rot = np.array(rot, np.float32)
    self.R = rotation_3d(rot)
    self.T = np.array(tran, dtype=np.float32)
    self.x_camera, self.x_img = [], []

  def cap(self, obj: SpaceObject, draw_vertex=True, show=True, delay=10, img=None):
    x_world = obj.x_world  # (N, 3)
    x_camera = x_world @ self.R.T + self.T.T
    self.x_camera.append(x_camera)
    x_img = x_camera @ self.K.T / x_camera[:, -1:]
    x_img = x_img[:, :2].astype(np.int32)
    self.x_img.append(x_img)
    if img is None:
      img = np.zeros((*self.img_size, 3), np.uint8)
    for (i, j) in obj.lines:
      cv2.line(img, x_img[i], x_img[j], color=(255,192,203), thickness=2)
    if draw_vertex:
      for pos in x_img:
        cv2.circle(img, pos, radius=1, color=(255,0,0), thickness=4)
    if show: self.show(img, delay)
    return img

  def cap_multi(self, objs: Sequence[SpaceObject], delay=10):
    img = None
    self.x_img = []
    for obj in objs:
      img = self.cap(obj, draw_vertex=False, show=False, img=img)
    self.x_img = np.concatenate(self.x_img, 0)
    self.show(img, delay)
    return img

  def show(self, img, delay):
    cv2.imshow(self.name, img)
    cv2.waitKey(delay)

def get_extrinsics_img_and_world(x_img: np.ndarray, x_world: np.ndarray, K: np.ndarray, dist=None):
  """
  Give one-to-one N points in two coordinate systems, return world coor-sys to camera coor-sys.
  Args:
    x_img [shape=(N,3)]: Points in image coordinate system
    x_world [shape=(N,3)]: Points in world coordinate system
    K [shape=(3,3)]: Camera internal matrix
    dist [shape=(4,) or None]: If not None, give distortion coefficients k1, k2, p1, p2 (option: [k3, k4] after)
  """
  assert len(x_img) == len(x_world)
  _, R, T = cv2.solvePnP(
    x_world.astype(np.float32), x_img.astype(np.float32), K.astype(np.float32), distCoeffs=dist,
    flags=cv2.SOLVEPNP_P3P
  )
  R, _ = cv2.Rodrigues(R)
  return R, T

def get_extrinsics_camera_and_world(o: np.ndarray, x: np.ndarray, y: np.ndarray):
  """
  Args:
    o [shape=(3,)]: World (0, 0, 0) in camera coordinate system
    x [shape=(3,)]: World (x, 0, 0) in camera coordinate system, x can be any real number
    y [shape=(3,)]: World (0, y, 0) in camera coordinate system, y can be any real number
  Returns:
    R: Rotation matrix
    T: Translation vector
  """
  T = o
  r1, r2 = (x - T) / np.linalg.norm(x - T), (y - T) / np.linalg.norm(y - T)
  r3 = np.cross(r1, r2)
  r3 /= np.linalg.norm(r3)
  return np.array([r1,r2,r3], np.float32).T, T.T

def random_rotation(camera: Camera, objs, n_sample=100, rand_range=2*np.pi, rand_time=np.inf):
  camera.cap_multi(objs)

  rot = base_rot = camera.rot
  i = 0
  while i < rand_time:
    i += 1
    # target = [rand[0], np.pi, np.pi]
    delta = (np.random.rand(3) - 0.5) * rand_range / 2
    target = base_rot + delta
    rs = np.linspace(rot, target, n_sample)
    for r in rs:
      camera.R = rotation_3d(r)
      camera.cap_multi(objs)
    rot = target
    # print(r.shape)

def demo1_play_with_graphics():
  camera = Camera(name='cube')
  objs = [Cube(),
    Triangle([(0,0,0),(1,0,0),(0,0,1)]), Triangle([(0,0,0),(-1,0,0),(0,0,1)]),
    Triangle([(0,0,0),(1,0,0),(0,0,-1)]), Triangle([(0,0,0),(-1,0,0),(0,0,-1)]),
    Triangle([(0,0,0),(0,1,0),(0,0,1)]), Triangle([(0,0,0),(0,1,0),(0,0,-1)]),
    Triangle([(0,0,0),(0,-1,0),(0,0,1)]), Triangle([(0,0,0),(0,-1,0),(0,0,-1)]),
  ]
  random_rotation(camera, objs)

def demo2_play_with_text():
  from stl import mesh
  camera = Camera(v0=512, rot=[0,np.pi,np.pi], tran=[10,-10,30], name='text')
  ms = mesh.Mesh.from_file('test1.stl')
  objs = [Triangle(tri) for tri in ms.vectors]
  random_rotation(camera, objs, n_sample=10, rand_range=np.pi/2)

def demo3_get_extrinsics_img_and_world():
  camera = Camera(name='cube')
  obj = Cube()
  camera.cap(obj, show=False)
  R, T = get_extrinsics_img_and_world(camera.x_img[0][:4], obj.x_world[:4], camera.K)
  print("(DEMO3) Calculate extrinsics by image and world points relation:")
  print("real:", camera.R, camera.T)
  print("calc:", R, T); print()

def demo4_get_extrinsics_camera_and_world():
  camera = Camera(name='cube')
  x_world = np.array([[0,0,0], [3,0,0], [0,-10,0]], np.float32)
  x_camera = x_world @ camera.R.T + camera.T.T
  R, T = get_extrinsics_camera_and_world(x_camera[0], x_camera[1], x_camera[2])
  print("(DEMO4) Calculate extrinsics by world points in camera coordinate system:")
  print("real:", camera.R, camera.T)
  print("calc:", R, T); print()

if __name__ == '__main__':
  demo3_get_extrinsics_img_and_world()
  demo4_get_extrinsics_camera_and_world()
  import multiprocessing
  multiprocessing.Process(target=demo1_play_with_graphics).start()
  # demo2_play_with_text()  # add test1.stl in current folder, generate by https://www.enjoying3d.com/tool/text.php
```

The extrinsic estimation outputs of `demo3` and `demo4` are shown below. As can be seen, direct computation from 3D camera coordinates is also highly accurate when the depth values are exact:
```bash
(DEMO3) Calculate extrinsics by image and world points relation:
real: [[ 0.6123724  -0.6123724   0.5       ]
 [ 0.74999994  0.24999999 -0.6123724 ]
 [ 0.24999999  0.74999994  0.6123724 ]] [0. 0. 5.]
calc: [[ 0.61252489 -0.61320246  0.49879455]
 [ 0.74928849  0.24945152 -0.61346613]
 [ 0.25175388  0.74950429  0.61226082]] [[-2.44022356e-03]
 [-1.22664996e-03]
 [ 4.99840478e+00]]

(DEMO4) Calculate extrinsics by world points in camera coordinate system:
real: [[ 0.6123724  -0.6123724   0.5       ]
 [ 0.74999994  0.24999999 -0.6123724 ]
 [ 0.24999999  0.74999994  0.6123724 ]] [0. 0. 5.]
calc: [[ 0.61237246  0.61237246 -0.5       ]
 [ 0.75       -0.25        0.6123725 ]
 [ 0.25000003 -0.75       -0.61237246]] [0. 0. 5.]
```

To visualize a 3D text mesh, download an `*.stl` model from [3D Text Generator - Enjoying3D](https://www.enjoying3d.com/tool/text.php), rename it to `test1.stl`, and place it in the same directory.

## (Optional) Retrieving the Intrinsic Matrix with ROS2 + RealSense

Following the [[Guide] Installing realsense-ros](https://github.com/IntelRealSense/realsense-ros?tab=readme-ov-file#installation-on-ubuntu) instructions, the RealSense SDK handles camera visualization and intrinsic parameter retrieval, communicating with the camera through ROS. Install the components as follows:

1. **Install ROS2**: We install [ROS2 Humble](https://docs.ros.org/en/humble/Installation/Ubuntu-Install-Debians.html), which has a longer support lifecycle than [ROS2 Iron](https://docs.ros.org/en/iron/Installation/Ubuntu-Install-Debians.html).
   1. **Installation**: Follow the [official installation instructions](https://docs.ros.org/en/humble/Installation/Ubuntu-Install-Debians.html#install-ros-2-packages) step by step. Note that running `sudo apt install ros-humble-desktop` may fail due to newer dependency version conflicts; if so, install `sudo apt install aptitude` to handle package downgrades, and then run `sudo aptitude install ros-humble-desktop` (aptitude will prompt you to choose a resolution plan: whenever `ros-humble-desktop` appears in the `uninstall` list, press `n` and Enter to view the next candidate solution until `ros-humble-desktop` is no longer listed for removal, then press `y` and Enter).
   2. **Environment setup**: After installing `ros-humble-desktop`, update your shell environment with `source /opt/ros/humble/setup.bash`. Since I use `zsh`, I run `source /opt/ros/humble/setup.zsh` instead. To avoid sourcing it manually in every terminal, append `source /opt/ros/humble/setup.zsh` to `~/.zshrc` (or `.bashrc` if you use Bash).
   3. **Quick test**: Launch the turtlesim node in one terminal with `ros2 run turtlesim turtlesim_node`, open another terminal to run the keyboard controller node `ros2 run turtlesim turtle_teleop_key`, and use the arrow keys to drive the turtle.
2. **Install RealSense™ SDK 2.0**: Following the [installation guide](https://github.com/IntelRealSense/librealsense/blob/master/doc/distribution_linux.md#installing-the-packages), you only need to install `librealsense2-dkms` and `librealsense2-utils`. Run `realsense-viewer` to open the visualization GUI (connect the camera to see both the RGB image and depth map).
3. **Install the RealSense ROS2 wrapper**: For ROS2 `humble`, simply install it via `sudo apt install ros-humble-realsense2-*`.

Following [Retrieving RealSense Intrinsics via ROS Packages on Ubuntu](https://blog.csdn.net/weixin_42691563/article/details/126818521): connect the camera to your computer using a USB Type-C 3.0 cable (**USB 3.0 is required**), then run `ros2 run realsense2_camera realsense2_camera_node` to register the camera as a ROS2 node. List the available topics with `ros2 topic list`, and in a new terminal run `ros2 topic echo /camera/color/camera_info` to inspect the camera parameters. The intrinsic matrix consists of the 9 values following `k`, representing the $3\times 3$ intrinsic matrix flattened in row-major order.

![Listing ROS2 topics and inspecting camera_info](/figures/robotics/camera_calibration/ROS2显示话题及查看话题内容.png)

For example, in the screenshot above, my camera's intrinsic matrix is `k=[[616.3648681640625,0.0,316.91259765625],[0.0,616.5704345703125,243.251953125],[0.0,0.0,1.0]]`:

$$
K=\begin{bmatrix}
616.36&0&316.91\\
0&616.57&243.25\\
0&0&1
\end{bmatrix}
$$
