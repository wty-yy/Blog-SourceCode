---
title: Installing IsaacSim/Lab on Ubuntu (Local & Server)
hide: true
lang: en
math: true
abbrlink: 7379-en
date: 2024-06-18 10:16:06
index_img:
banner_img:
category:
 - Robotics
 - Simulator
tags:
---

> **Update (2026-03-03):** The earlier method from 2024 is now outdated. The latest release has reached 5.1, and installing directly via `pip` or `uv` is much faster and more convenient.

# Isaac Sim Installation
NVIDIA provides three official installation methods: binary, `pip`, and Docker. Here we focus on the most practical setup for downstream use with Isaac Lab, covering Isaac Sim 5.x.

Minimum requirements: RTX 3070 or higher GPU, and a driver supporting CUDA 12.8 or later.

If your host Ubuntu version does not meet the requirement (Ubuntu 22.04 or newer is required), install inside a Docker container instead. You can start from the official `ubuntu:22.04` image (`docker pull ubuntu:22.04`) or use my preconfigured image (`docker pull wtyyy/ubuntu:22.04`). If you are unfamiliar with Docker, see [Docker Installation and Common Commands](/posts/51856-en/) first. If you are not using Docker, skip the Docker section and jump straight to setting up the Python environment with `uv`.

Start the Docker container with the command below. Note that `nvidia-container-toolkit` must be installed, and if `nvidia_icd.json` exists on the host, mount it into the container. Mounting `~/docker/isaaclab` into the container to persist the Isaac Lab environment is recommended:

```bash
docker run -it --name ${USER} \
    -e DISPLAY \
    --gpus all \
    -e NVIDIA_DRIVER_CAPABILITIES=all \
    -e "__NV_PRIME_RENDER_OFFLOAD=1" \
    -e "__GLX_VENDOR_LIBRARY_NAME=nvidia" \
    -v "/tmp/.X11-unix:/tmp/.X11-unix" \
    -v /usr/share/vulkan/icd.d/nvidia_icd.json:/usr/share/vulkan/icd.d/nvidia_icd.json:ro \
    -v "${HOME}/docker/isaaclab/:/root/isaaclab" \
    --net=host \
    wtyyy/ubuntu:22.04 zsh
```

Once inside the environment, verify that all of the following checks succeed before following the official `pip` installation steps for Isaac Sim and Isaac Lab:

```bash
nvidia-smi
xclock  # Test X11 rendering
glxinfo | grep renderer  # Check X11 driver
vkcube  # Test Vulkan rendering
```

Using `uv` to create the `env_isaaclab` environment is recommended—it is simpler and faster than Conda:

```bash
proxy_on  # Enable proxy
curl -LsSf https://astral.sh/uv/install.sh | sh  # Install uv
source ~/.zshrc  # or source ~/.bashrc

cd ~/docker/isaaclab
# Create virtual environment
uv venv --python 3.11 --seed env_isaaclab
source env_isaaclab/bin/activate
# Install PyTorch 2.7 and torchvision with CUDA 12.8
uv pip install -U torch==2.7.0 torchvision==0.22.0 --index-url https://download.pytorch.org/whl/cu128
# Install Isaac Sim and Isaac Lab
pip install isaaclab[isaacsim,all]==2.3.2.post1 --extra-index-url https://pypi.nvidia.com
```

Verify that the installation works:
```bash
isaacsim
```

If you use VS Code, run the following command to generate the VS Code Python environment configuration:
```bash
python -m isaaclab --generate-vscode-settings
```

{% spoiler "Legacy Methods" %}
# Local Isaac Sim Installation
{% spoiler "Local Specs: Tianxuan 4 R9-7940H RTX 4060" %}
![ASUS TUF A15 (Tianxuan 4) R9-7940H RTX 4060](/figures/about/天选4配置.png)
{% endspoiler %}

[Isaac Sim](https://docs.omniverse.nvidia.com/isaacsim/latest/index.html) is the successor to [Isaac Gym](https://developer.nvidia.com/isaac-gym). Both are designed for **robot simulation** and sim-to-real transfer, delivering very high throughput because both simulation and model training run on the GPU. [IsaacLab](https://github.com/isaac-sim/IsaacLab) wraps Isaac Sim environments in a Python Gym interface so they can be used directly with reinforcement learning algorithms.

Because Isaac Sim is distributed as part of the [Omniverse Platform](https://www.nvidia.com/en-us/omniverse/), Omniverse must be installed first. Our **installation order** is therefore:

1. Omniverse Launcher (the Omniverse GUI)
2. Isaac Sim Compatibility Checker (to verify hardware/driver support)
3. Base packages installed via Omniverse Launcher
4. Isaac Sim installed via Omniverse Launcher
5. IsaacLab (to expose Isaac Sim as a Python simulation environment)

In the official [Installation Guide](https://docs.omniverse.nvidia.com/isaacsim/latest/installation/index.html), you only need to complete [Isaac Sim Requirements](https://docs.omniverse.nvidia.com/isaacsim/latest/installation/requirements.html) and [Workstation Installation](https://docs.omniverse.nvidia.com/isaacsim/latest/installation/install_workstation.html). For [Python Environment Installation](https://docs.omniverse.nvidia.com/isaacsim/latest/installation/install_python.html), the official docs are sparse on configuring Python inside Conda, so following IsaacLab's setup procedure is much more convenient.

## Installing Omniverse Launcher
Fill out your details on the [`Omniverse Launcher Download Page`](https://www.nvidia.com/en-us/omniverse/download/) to download it—registering an NVIDIA account is recommended so your details are saved. Select `Linux` to download (the third row in my screenshot):
![Omniverse Launcher download option](/figures/robotics/simulator/isaac_sim_install/Omniverse_Launcher下载连接.png)

This gives you `omniverse-launcher-linux.AppImage`. Move it to a permanent directory before running it, because the first launch creates a desktop menu shortcut pointing to its current location. Navigate to that directory and run:
```bash
sudo chmod +x omniverse-launcher-linux.AppImage
# If you use a Clash proxy, pass --proxy-server={IP}:{PORT}
./omniverse-launcher-linux.AppImage --no-sandbox --proxy-server=127.0.0.1:7890
```
On first launch, Omniverse Launcher asks you to choose the `Pkg` and `Cache` directories. Keeping the defaults is fine—you will need the `pkg` path later for Isaac Sim.

## Installing Isaac Sim
First, follow [Isaac Sim Compatibility Checker](https://docs.omniverse.nvidia.com/isaacsim/latest/installation/requirements.html#isaac-sim-compatibility-checker) to install the Compatibility Checker and verify your system. As long as the GPU row is not red, you should be good to go (my check result is shown on the left below).

Following [Workstation Installation](https://docs.omniverse.nvidia.com/isaacsim/latest/installation/install_workstation.html), install `Cache` and `Nucleus` from Omniverse Launcher in order.

**Note:** When installing Isaac Sim, be sure to manually select version `4.0.0` (the latest release as of 2024-06-06 was `4.0.0`, which must match the Python packages installed later), as shown in the middle and right screenshots below:
<div align="center">
<img src=/figures/robotics/simulator/isaac_sim_install/IsaacSimCompatibilityCheckerAPP.png width=19%>
<img src=/figures/robotics/simulator/isaac_sim_install/isaacsim版本选择1.png width=39%>
<img src=/figures/robotics/simulator/isaac_sim_install/isaacsim版本选择2.png width=39%>
</div>
{% spoiler "Zsh Fixes (Required for Python to Locate Isaac Sim)" %}
If you use `zsh` instead of `bash`, follow the workaround in [No module named 'omni.isaac' when using zshell instead of bash](https://github.com/isaac-sim/IsaacLab/issues/103) and edit two files under `${HOME}/.local/share/ov/pkg/isaac_sim-*`. In `setup_conda_env.sh`:
```bash
# Change line 1 to:
#!/bin/zsh
# Change line 2 to:
SCRIPT_DIR="$( cd "$( dirname "$0" )" && pwd )"  # Because the original $BASH_SOURCE[0] resolves to the wrong path in zsh
```
In `setup_python_env.sh`:
```bash
# Change line 1 to:
#!/bin/zsh
# Change line 2 to:
SCRIPT_DIR=$(dirname "${(%):-%x}")  # Because the original method fails to locate the current file
```
{% endspoiler %}

## Installing IsaacLab
Here we use [IsaacLab](https://github.com/isaac-sim/IsaacLab), the successor to [OmniIsaacGymEnvs](https://github.com/isaac-sim/OmniIsaacGymEnvs), which comes with comprehensive [documentation and tutorials](https://isaac-sim.github.io/IsaacLab/). Follow [Installation using Isaac Sim Binaries](https://isaac-sim.github.io/IsaacLab/main/source/setup/installation/binaries_installation.html) rather than Pip installation (which re-downloads an incomplete copy of Isaac Sim). The steps are:

1. Create a symlink: `ln -s ${HOME}/.local/share/ov/pkg/isaac-sim-4.2.0 _isaac_sim` (make sure the target path matches your Isaac Sim installation location and version).
2. Create the Conda environment with `./isaaclab.sh --conda` (if using `zsh`, first change `export ISAACLAB_PATH="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"` near line 19 of `isaaclab.sh` to `export ISAACLAB_PATH="$( cd "$( dirname "$0" )" && pwd )"`, since the original syntax is bash-specific and may resolve the wrong path).
    > Once created and inside the `isaaclab` environment, running `isaaclab` is equivalent to executing `./isaaclab.sh`.
3. Run `conda activate isaaclab` and install the training framework with `isaaclab -i rl_games` (you may need to run `pip install rl_games` once more afterward due to an occasional install quirk).
4. Test the environment by running the sample training script from [IsaacSim - sample - Reinforcement Learning](https://isaac-sim.github.io/IsaacLab/main/source/overview/reinforcement-learning/rl_existing_scripts.html#rl-games). We use the third one (`rl_games`) because it supports GPU acceleration: Cartpole takes ~45s to train, while Ant takes ~2:42 (see [Environments](https://isaac-sim.github.io/IsaacLab/main/source/overview/environments.html) for other built-in environments). Example using Cartpole:
```bash
# install python module (for rl-games)
./isaaclab.sh -i rl_games
conda activate isaaclab
# run script for training (with conda installed, python and ./isaaclab.sh -p are equivalent)
python source/standalone/workflows/rl_games/train.py --task Isaac-Cartpole-v0 --headless
python source/standalone/workflows/rl_games/train.py --task Isaac-Cartpole-v0 --headless
# run script for playing with 32 environments; checkpoints are saved under /IsaacLab/logs/rl_games, e.g.:
python source/standalone/workflows/rl_games/play.py --task Isaac-Cartpole-v0 --num_envs 32 --checkpoint /home/yy/Coding/GitHub/IsaacLab/logs/rl_games/cartpole/2024-06-18_22-12-56/nn/last_cartpole_ep_150_rew__4.6873245_.pth
```
<div align='center'>
<img src=/figures/robotics/simulator/isaac_sim_install/isaacsim_train.png width=49%>
<img src=/figures/robotics/simulator/isaac_sim_install/isaacsim_eval.gif width=49%>
</div>

# Isaac Sim Docker Installation

Following [Isaac Sim Container Installation](https://docs.omniverse.nvidia.com/isaacsim/latest/installation/install_container.html), I built a base image from [nvcr.io/nvidia/isaac-sim:4.0.0](https://catalog.ngc.nvidia.com/orgs/nvidia/containers/isaac-sim) with `conda`, `zsh`, `vim`, `tmux`, etc. preinstalled, ready for `IsaacLab` and `IsaacGymEnvs`. Pull it with `docker pull wtyyy/isaacsim:latest` and run:

```bash
docker run --name isaac-sim --entrypoint zsh -it --runtime=nvidia --gpus all -e "ACCEPT_EULA=Y" --rm --network=host \
    -v ~/docker/isaac-sim/cache/kit:/isaac-sim/kit/cache:rw \
    -v ~/docker/isaac-sim/cache/ov:/root/.cache/ov:rw \
    -v ~/docker/isaac-sim/cache/pip:/root/.cache/pip:rw \
    -v ~/docker/isaac-sim/cache/glcache:/root/.cache/nvidia/GLCache:rw \
    -v ~/docker/isaac-sim/cache/computecache:/root/.nv/ComputeCache:rw \
    -v ~/docker/isaac-sim/logs:/root/.nvidia-omniverse/logs:rw \
    -v ~/docker/isaac-sim/data:/root/.local/share/ov/data:rw \
    -v ~/docker/isaac-sim/documents:/root/Documents:rw \
    wtyyy/isaacsim:latest
```

to start the container.

If you encounter `docker: Error response from daemon: unknown or invalid runtime name: nvidia.`, install `nvidia-container-toolkit` per [Install with apt](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html#installing-with-apt). If the error persists after installation, see [GitHub issue - Docker Error - Unknown or Invalid Runtime Name: Nvidia](https://github.com/NVIDIA-ISAAC-ROS/isaac_ros_visual_slam/issues/132#issuecomment-2134831510) and update `/etc/docker/daemon.json` with:
```json
{
    "runtimes": {
        "nvidia": {
            "path": "nvidia-container-runtime",
            "runtimeArgs": []
        }
    }
}
```
Then restart Docker:
```bash
sudo systemctl daemon-reload
sudo systemctl restart docker
```

{% endspoiler %}
