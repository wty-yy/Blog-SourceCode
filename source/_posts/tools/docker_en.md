---
title: Docker Installation and Common Commands
hide: true
lang: en
math: true
abbrlink: 51856-en
date: 2024-06-17 10:10:13
index_img:
banner_img:
category:
 - tools
tags:
---

# Docker

Docker is an OS-level virtualization platform that runs images inside containers, allowing you to obtain an exact clone of someone else's environment.

My main reason for using Docker right now:
1. Avoiding complex build-environment configuration issues (for example, the Kalibr camera calibration toolkit requires Python 3.8, whereas Ubuntu 22.04 ships with Python 3.10 as its minimum version and cannot compile Kalibr from source, so installing it via Docker + ROS + Kalibr is the cleanest approach).

## Docker Installation

I followed the official Ubuntu installation guide, which offers two editions:
- Docker Desktop (**strongly not recommended**): primarily designed for Windows and does not support X11 GUI forwarding!
- Docker Engine: the core Docker runtime, ideal for CLI workflows.

Rather than using the default official download mirror—which can be slow and prone to certificate errors—use the one-line installation method backed by the [Tsinghua TUNA Mirror - Docker CE Repository](https://mirrors.tuna.tsinghua.edu.cn/help/docker-ce/) (fast and convenient):
```bash
export DOWNLOAD_URL="https://mirrors.tuna.tsinghua.edu.cn/docker-ce"
# If using curl
curl -fsSL https://raw.githubusercontent.com/docker/docker-install/master/install.sh | sh
# If using wget
wget -O- https://raw.githubusercontent.com/docker/docker-install/master/install.sh | sh
```

After installation, grant your user permission to access the Docker socket. Following [How to fix "dial unix /var/run/docker.sock: connect: permission denied" when group permissions seem correct?](https://stackoverflow.com/questions/51342810/how-to-fix-dial-unix-var-run-docker-sock-connect-permission-denied-when-gro), simply add your user to the `docker` group:
```bash
# Temporary fix without rebooting (resets after reboot)
sudo setfacl --modify user:${USER}:rw /var/run/docker.sock
# Persistent fix (requires reboot)
sudo usermod -aG docker ${USER}
sudo reboot
```

{% spoiler Installing Docker Desktop **Strongly Not Recommended** %}
To install [Docker - Install Docker Desktop on Ubuntu](https://docs.docker.com/desktop/install/ubuntu/), download the `.deb` package for your system from the official site and run:
```bash
sudo apt install ./docker-desktop-4.30.0-amd64.deb  # Replace with your package filename
```

> If you already have Docker Engine installed with existing images and plan to install Docker Desktop, be sure to push or save your images first—otherwise they will all be deleted 😭

Note: If Docker Desktop fails to launch on Ubuntu, run the following command and try again (I ran into this myself):
```bash
sudo sysctl -w kernel.apparmor_restrict_unprivileged_userns=0
```

After installing Docker Desktop, configure the file-sharing scope: open the UI, go to `Settings (gear icon) -> Resources -> File sharing -> Virtual file shares -> +`, and enter `/` to allow sharing all directories.

The Docker Desktop GUI is shown below:

![Docker Desktop](/figures/tools/docker/docker_desktop.png)
{% endspoiler %}

## Docker Proxy Acceleration
When working with Docker, the usual workflow is pulling an image from Docker Hub, modifying it locally, and pushing it back up. If you only need `docker pull`, a registry mirror works fine; however, for `docker push`, it is best to configure your own proxy (otherwise you may get stuck in an endless pushing/retrying loop, as shown below).
{% spoiler Screenshot of Failed Push Retries %}
![Failed Docker push](/figures/tools/docker/docker_bad_push.png)
{% endspoiler %}

---

**Note:** Between the **registry mirror** and **proxy** methods below, **use only one**.

### Using a Registry Mirror (Pull Only)
As of 2025-02-23, [dockerpull](https://dockerpull.cn/) is working. To configure it, edit `sudo vim /etc/docker/daemon.json` (preferably starting from a clean file):
```json
{
  "registry-mirrors": ["https://dockerpull.cn"]
}
```
Then reload and restart Docker: `sudo systemctl daemon-reload`, `sudo systemctl restart docker`.

### Configuring a Proxy (Supports Push + Pull)
**As of 2024-06-06, public Docker Hub registry mirrors in mainland China have successively shut down; you can configure a proxy for the Docker daemon or self-host a mirror service.** This update comes from [GitHub - Docker Hub Registry Mirrors](https://gist.github.com/y0ngb1n/7e8f16af3242c7815e7ca2f0833d3ea6?permalink_comment_id=5082662), which also covers how to use registry mirrors and lists active community-shared mirrors.

The Docker daemon is the background service that executes Docker commands. You can reload systemd with `sudo systemctl daemon-reload` and restart the Docker service with `sudo systemctl restart docker` (required after updating proxy settings).

To configure a proxy for the Docker daemon, refer to the official documentation [Docker - Configure the daemon with systemd](https://docs.docker.com/config/daemon/systemd/) and add the following to `sudo vim /etc/docker/daemon.json`:
```json
{
  "proxies": {
    "http-proxy": "http://127.0.0.1:7890",
    "https-proxy": "http://127.0.0.1:7890"
  }
}
```
Keep the following in mind:
- If you use Clash as your proxy client, the proxy IP is typically localhost `127.0.0.1`, and you can check the port number in Clash.
- If you are unsure of the port, run `env | grep http` to check the `http_proxy` and `https_proxy` environment variables.
- `"https-proxy": "http://127.0.0.1:7890"`: using `http` in the URL for `https-proxy` is intentional—do not change it to `https`.
- If you have other settings in `daemon.json`, keep valid JSON syntax by placing all keys inside the top-level braces separated by commas `,`.
- Once configured, keep your proxy running whenever you use Docker.

## Relocating Docker Image Storage
Docker stores its data under `/var/lib/docker` by default, which is usually on the primary drive and may run out of space. To move it to another disk, follow these steps:

Stop the Docker service:
```bash
sudo systemctl stop docker
sudo systemctl stop docker.socket

# Verify Docker is completely stopped (status should show inactive (dead))
sudo systemctl status docker
```

Copy the existing Docker data to the new location (here `/mnt/ssd/docker/`):
```bash
# -a: archive mode, preserves all file attributes
# -P: shows progress and allows resuming partial transfers
sudo rsync -aP /var/lib/docker/ /mnt/ssd/docker/
```
> The trailing slash `/` on the source directory `/var/lib/docker/` is critical! It copies the contents of the directory rather than the directory itself.

Configure the Docker daemon to use the new path by editing `/etc/docker/daemon.json` and adding (ensuring valid JSON if other keys exist):
```vim
{
  "data-root": "/mnt/ssd/docker"
}
```

Reload the configuration and start Docker:
```bash
sudo systemctl daemon-reload
sudo systemctl start docker
```

Verify the migration succeeded—seeing the new path confirms it worked:
```bash
> docker info | grep "Docker Root Dir"
Docker Root Dir: /mnt/ssd/docker
```

## Docker Login

To push your own images later, you need to log in. First register an account on [Docker Hub](https://hub.docker.com/), note your username and password, and run `docker login` (if login fails, delete cached credentials with `rm ~/.docker/config.json` and try again).
> (Deprecated Docker Desktop note) If using Docker Desktop, follow the official [Sign in to Docker Desktop](https://docs.docker.com/desktop/get-started/) guide before running `docker login`.

## Basic Docker Operations
### Core Concepts
For full command details, check the official [Docker.docs - Reference](https://docs.docker.com/reference/) and [Glossary](https://docs.docker.com/glossary/). Here is a quick overview of the core terms:
- **image**: analogous to a base VM disk image, except much lighter and smaller.
- **container**: analogous to a VM (a running instance of an image) created from an image. Use [`docker ps -a`](https://docs.docker.com/reference/cli/docker/container/ls/) to list all containers and their common states:
  - `Created`: created but not yet started
  - `Exited`: stopped
  - `Running/Up`: currently running
- **[dockerfile](https://docs.docker.com/reference/dockerfile/)**: a text file containing instructions to build an image via `docker build` (typically placed in a directory alongside build context files).
- **Host**: your physical/host machine running Docker.

### Standard Workflow
A typical Docker workflow looks like this:

1. **Create an image**: Two common approaches:
    - Method 1: Use [`docker build`](https://docs.docker.com/reference/cli/docker/image/build/) to build an image from a Dockerfile in the current directory:
    ```bash
    docker build -t {image_name} -f {dockerfile_name} .
    ```
    - Method 2: Use [`docker pull`](https://docs.docker.com/reference/cli/docker/image/pull/) to pull an image directly from Docker Hub (or a private registry; remember to configure [proxy settings](./#docker-proxy-acceleration) above if needed). You can find available versions (tags) on the repository page; if omitted, the tag defaults to `latest`:
    ```bash
    docker pull {dockerhub_username}/{image_name}:{tag}
    ```
    Run [`docker images`](https://docs.docker.com/reference/cli/docker/image/ls/) to inspect local images, listing `REPOSITORY`, `IMAGE ID`, `TAG`, `CREATED`, and `SIZE`. Below, images are referenced as `{REPOSITORY}:{TAG}` (defaulting to `latest` if `TAG` is omitted).

2. **Start a container from an image**: Use [`docker run`](https://docs.docker.com/reference/cli/docker/container/run/#interactive) to create a container and attach an interactive shell. Useful flags include:
    - `-i`: keeps STDIN open so you can send input from the host to the container (usually combined with `-t` as `-it`).
    - `-t`: allocates a pseudo-TTY connecting your host terminal to the container's I/O (usually combined with `-i` as `-it`).
    - `--privileged`: grants nearly full host privileges and enables full Linux kernel capabilities.
    - `--net=host`: shares the host's network stack directly with the container.
    - `-e, --env`: sets environment variables inside the container.
    - `-v, --volume HOST_PATH:CONTAINER_PATH`: bind-mounts `HOST_PATH` on the host to `CONTAINER_PATH` inside the container:
        - If `HOST_PATH` does not exist, Docker creates it as a directory; if a regular file with that name exists, it will not create a directory and the mount will be empty.
        - If `CONTAINER_PATH` already exists and is a directory, the mount overlays it; if it exists and is a regular file, Docker raises an error.
    Example command:
    ```bash
    docker run -it \  # Start an interactive terminal
      --privileged \  # Grant host-level privileges to access external devices
      --net=host \  # Use host networking so http_proxy/https_proxy work directly
      -e "DISPLAY" \  # Forward display variable
      -e "QT_X11_NO_MITSHM=1" \  # Required for Qt GUI apps
      -v "/dev:/dev" \  # Expose host devices (e.g., cameras)
      -v "/tmp/.X11-unix:/tmp/.X11-unix:rw" \  # X11 GUI forwarding (paired with -e "DISPLAY")
      -v "$(pwd):/data" \  # Mount current working directory (pwd) to /data
      {image_name}:{tag}  # Image name and tag to launch
    ```

3. **Modify the container**: Work inside the container just like a normal terminal (install packages with `apt`, edit files, etc.). Use `exit` to leave (or `ctrl + p + q` to detach and keep it running in the background; you can reattach later via `docker exec -it {container_ID_or_NAME} bash` while processes remain alive). Note that any changes made are lost if the container is removed without committing.

4. **Restart or re-enter a container**: Check container states with `docker ps -a`:
    1. `Exited`: Start it first with `docker start <container_ID_or_NAME>` so it transitions to `Up`.
    2. `Running/Up`: Attach a new shell with `docker exec -it <container_ID_or_NAME> bash`.

5. **Save (commit) your image**: Once your container is configured as desired, save it as a new image with [`docker commit`](https://docs.docker.com/reference/cli/docker/container/commit/):
    ```bash
    docker ps -a  # List all containers to find the target ID or NAME
    docker commit {container_ID_or_NAME} {image_name}:{tag}
    ```
6. **Remove unused containers/images**: Delete containers using [`docker rm`](https://docs.docker.com/reference/cli/docker/container/rm/):
    ```bash
    docker ps -a  # List all containers to find the target ID or NAME
    docker rm -f {container_ID_or_NAME}  # Remove a specific container
    docker rm -f $(docker ps -a -q)  # Remove all containers; -f force-kills running ones
    ```
    Delete images using [`docker rmi`](https://docs.docker.com/reference/cli/docker/image/rm/) (remove any containers using the image first):
    ```bash
    docker images  # List local images to find the name and tag
    docker rmi {image_name}:{tag}
    ```
7. **Push an image**: First complete the [Docker Login](./#docker-login) step above. Rename your image with [`docker tag`](https://docs.docker.com/reference/cli/docker/image/tag/) to `{your_username}/{image_name}:{tag}`, then upload it to Docker Hub with [`docker push`](https://docs.docker.com/reference/cli/docker/image/push/) so it appears on your profile:
    ```bash
    docker tag {existing_image}:{tag} {your_username}/{image_name}:{tag}
    docker push {your_username}/{image_name}:{tag}
    ```
8. **Export/Import an image**: To save an image to a file and transfer it to another machine, export it as a tar archive with [`docker save`](https://docs.docker.com/reference/cli/docker/image/save/), compress it with `zstd`, and load it elsewhere using [`docker load`](https://docs.docker.com/reference/cli/docker/image/load/):
    ```bash
    docker save {existing_image}:{tag} | zstd -o {filename}.tar.zst  # Save and compress (fastest high-efficiency compression)
    docker save {existing_image}:{tag} | xz -9 --extreme -T0 -v > {filename}.tar.xz  # Save and compress (higher ratio, slower, good for archival)
    docker load -i {filename}.tar.zst  # Load the image
    ```

### A Walkthrough Example

Let's walk through the full workflow using `Ubuntu 18.04` and installing the GUI app `xclock` (an animated clock) as an example (my Docker Hub username is [wtyyy](https://hub.docker.com/repositories/wtyyy)):
```bash
# 1. Pull the image
docker pull ubuntu:18.04  # Pull Ubuntu 18.04 from Docker Hub
docker images  # Check local images
# 2. Launch a container
docker run -it ubuntu:18.04  # Enter the container
# 3. Modify the container
apt update  # Update package lists (inside container)
apt install -y x11-apps  # Install x11-apps (inside container)
exit  # Exit the container (inside container)
# 4. Commit the updated image
docker ps -a  # Find the container ID/name by creation/update time
# My container ID is 4c0479d170f7, name is adoring_chaplygin
# Commit by ID (first 3 characters are enough)
docker commit 4c0 demo:v1
# Or commit by name
docker commit adoring_chaplygin demo:v1
# *. Test X11 GUI forwarding with the new image
xhost +local:root  # Grant local root access to the host X server for GUI rendering
docker run -it -e "DISPLAY" -v "/tmp/.X11-unix:/tmp/.X11-unix:rw" demo:v1  # Enable X11 forwarding with these two flags
xclock  # Launch the GUI clock (inside container)
exit  # Exit the container (inside container)
# 5. Clean up unused containers and images
docker ps -a  # List containers
docker rm -f $(docker ps -a -q)  # Force-remove all containers
docker images  # List images
docker rmi ubuntu:18.04  # Remove the base image
# 6. Push the image
docker tag demo:v1 wtyyy/demo:v1  # Tag the image for upload
docker push wtyyy/demo:v1  # Push to Docker Hub
# 7. Save and compress as zst
docker save wtyyy/demo:v1 | zstd -o wtyyy_demo_v1.tar.zst
# 8. Load the image on another machine (existing identical tags on that host become <none>)
docker load -i wtyyy_demo_v1.tar.zst  # Load image
```
Below is the rendered `xclock` window and the resulting image uploaded to Docker Hub:
![xclock GUI window](/figures/tools/docker/docker可视化钟表.png)
![Uploaded image on Docker Hub](/figures/tools/docker/dockerhub查看上传结果.png)

## NVIDIA GPU Rendering

To use NVIDIA drivers for X11 rendering inside containers, install `nvidia-container-toolkit` via either method:
- Official guide: https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html
- USTC mirror: https://mirrors.ustc.edu.cn/help/libnvidia-container.html

After installation, configure the Docker runtime:
```bash
sudo nvidia-ctk runtime configure --runtime=docker
sudo systemctl restart docker
```

Verify the installation:
```bash
docker info | grep -i runtime
```

You should see output similar to:
```
Runtimes: io.containerd.runc.v2 nvidia runc
Default Runtime: runc
```

Once configured, you can pull CUDA images:
- Official [docker - nvidia/cuda](https://hub.docker.com/r/nvidia/cuda) images
- Or my customized image [docker - wtyyy/base-cuda](https://hub.docker.com/repository/docker/wtyyy/base-cuda/)

Enabling NVIDIA X11 rendering requires these four flags:
```bash
-e DISPLAY
--gpus all \
-e NVIDIA_DRIVER_CAPABILITIES=all \
-v "/tmp/.X11-unix:/tmp/.X11-unix" \
```
On hybrid-GPU laptops (dedicated + integrated GPU), add two extra environment variables to force NVIDIA rendering:
```bash
-e "__NV_PRIME_RENDER_OFFLOAD=1" \
-e "__GLX_VENDOR_LIBRARY_NAME=nvidia" \
```

Taking `wtyyy/base-cuda:11.8.0-ubuntu22.04` as an example, first allow X server connections on the host with `xhost +`:
```bash
docker run -it --name ${USER} \
    -e DISPLAY \
    --gpus all \
    -e NVIDIA_DRIVER_CAPABILITIES=all \
    -e "__NV_PRIME_RENDER_OFFLOAD=1" \
    -e "__GLX_VENDOR_LIBRARY_NAME=nvidia" \
    -v "/tmp/.X11-unix:/tmp/.X11-unix" \
    --net=host \
    wtyyy/base-cuda:11.8.0-ubuntu22.04 zsh
```

Once inside the container, verify that the NVIDIA driver is active:
- OpenGL: run `apt install mesa-utils` and `glxinfo | grep -i opengl`, and confirm `OpenGL renderer string:` reports `Nvidia...`.

## Using a Dockerfile

A Dockerfile defines the complete build pipeline for a Docker image and can also specify the default command executed on container startup. Below is an example—complete source code and documentation are available at [GitHub - dotfiles/docker/ubuntu](https://github.com/wty-yy/dotfiles/tree/master/docker/ubuntu). This setup provides:
- A minimal Ubuntu Docker image supporting both 24.04 and 22.04
- `zsh` preconfigured with Powerlevel10k and common plugins
- `tmux` using the repository's `.tmux` configuration
- `vim` with the Gruvbox color scheme
- Timezone set to `Asia/Shanghai`
- Configurable runtime UID/GID via `DEFAULT_UID` and `DEFAULT_GID`, ensuring files created inside mounted host directories match your host user's permissions

Key Dockerfile instructions used:
- `ARG`: declares build-time variables.
- `FROM`: specifies the base image for subsequent instructions.
- `ENV`: sets environment variables that persist in the running container.
- `RUN`: executes commands during image build (e.g., installing packages or configuring the environment).
- `COPY`: copies files from the host build context into the image; supports `--chown` for ownership and `--chmod` for permissions.
- `USER`: sets the user for subsequent instructions and container runtime.
- `ENTRYPOINT`: configures the executable that runs when the container starts.
- `WORKDIR`: sets the working directory inside the container for `ENTRYPOINT` and `CMD`.
- `CMD`: provides default arguments/commands when starting a container without an explicit command override.

{% spoiler Full Dockerfile %}
```bash
ARG UBUNTU_TAG=24.04  # ARG declares a build-time variable
FROM ubuntu:${UBUNTU_TAG}  # FROM sets the base image to build from

ARG INITIAL_USER=init-user
ARG INITIAL_UID=10000
ARG INITIAL_GID=10000
ARG DEFAULT_USER=user
ARG DEFAULT_UID=1000
ARG DEFAULT_GID=1000
ARG DEFAULT_HOME=/home/user

ENV DEBIAN_FRONTEND=noninteractive  # ENV sets persistent runtime environment variables
ENV TZ=Asia/Shanghai

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        git \
        gosu \
        locales \
        sudo \
        tmux \
        tzdata \
        vim \
        zsh \
    && ln -snf "/usr/share/zoneinfo/${TZ}" /etc/localtime \
    && echo "${TZ}" > /etc/timezone \
    && locale-gen en_US.UTF-8 \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

ENV LANG=en_US.UTF-8
ENV LC_ALL=en_US.UTF-8
ENV SHELL=/usr/bin/zsh

RUN set -eux; \
    # Remove the default "ubuntu" user if it exists
    if id -u ubuntu >/dev/null 2>&1; then \
        userdel -r ubuntu; \
    fi; \
    \
    # Check UID and GID availability
    for uid in "${INITIAL_UID}" "${DEFAULT_UID}"; do \
        if getent passwd "${uid}" >/dev/null 2>&1; then \
            echo "ERROR: UID ${uid} is already in use by $(getent passwd "${uid}" | cut -d: -f1). Aborting build."; \
            exit 1; \
        fi; \
    done; \
    for gid in "${INITIAL_GID}" "${DEFAULT_GID}"; do \
        if getent group "${gid}" >/dev/null 2>&1; then \
            echo "ERROR: GID ${gid} is already in use by $(getent group "${gid}" | cut -d: -f1). Aborting build."; \
            exit 1; \
        fi; \
    done; \
    \
    # Create the default and initial user and group
    groupadd -g "${DEFAULT_GID}" "${DEFAULT_USER}"; \
    useradd -M -u "${DEFAULT_UID}" -g "${DEFAULT_GID}" -s /usr/bin/zsh "${DEFAULT_USER}"; \
    groupadd -g "${INITIAL_GID}" "${INITIAL_USER}"; \
    useradd -m -d "${DEFAULT_HOME}" -u "${INITIAL_UID}" -g "${INITIAL_GID}" -s /usr/bin/zsh "${INITIAL_USER}"; \
    \
    # Set default user home to DEFAULT_HOME (DEFAULT_HOME own is INITIAL_USER, new files are DEFAULT_USER)
    usermod -d "${DEFAULT_HOME}" "${DEFAULT_USER}"; \
    usermod -aG "${INITIAL_USER}" "${DEFAULT_USER}"; \
    \
    # Set sudo permissions for DEFAULT_USER, with NOPASSWD
    usermod -aG sudo "${DEFAULT_USER}"; \
    printf '%s ALL=(ALL) NOPASSWD:ALL\n' "${DEFAULT_USER}" > "/etc/sudoers.d/90-${DEFAULT_USER}"; \
    chmod 0440 "/etc/sudoers.d/90-${DEFAULT_USER}"; \
    \
    # Add groups permissions
    for group in adm dialout cdrom floppy audio dip video plugdev render input tty; do \
        if getent group "$group" >/dev/null 2>&1; then \
            usermod -aG "$group" "${DEFAULT_USER}"; \
        fi; \
    done

# User configurations
COPY --chown=${INITIAL_UID}:${INITIAL_GID} overlay/.zshrc ${DEFAULT_HOME}/.zshrc
COPY --chown=${INITIAL_UID}:${INITIAL_GID} overlay/.p10k.zsh ${DEFAULT_HOME}/.p10k.zsh
COPY --chown=${INITIAL_UID}:${INITIAL_GID} overlay/.tmux.conf ${DEFAULT_HOME}/.tmux.conf
COPY --chown=${INITIAL_UID}:${INITIAL_GID} overlay/.tmux.conf.local ${DEFAULT_HOME}/.tmux.conf.local
COPY --chown=${INITIAL_UID}:${INITIAL_GID} overlay/.vimrc ${DEFAULT_HOME}/.vimrc
COPY --chown=${INITIAL_UID}:${INITIAL_GID} overlay/gruvbox.vim ${DEFAULT_HOME}/.vim/colors/gruvbox.vim

# Install and entrypoint script
COPY --chmod=755 overlay/setup-docker.sh /tmp/setup-docker.sh
COPY --chmod=755 overlay/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN set -eux; \
    /tmp/setup-docker.sh "${DEFAULT_HOME}"; \
    touch "${DEFAULT_HOME}/.sudo_as_admin_successful"; \
    rm -rf "${DEFAULT_HOME}/.cache" "${DEFAULT_HOME}/.zcompdump"* "${DEFAULT_HOME}/.zsh_history"; \
    chown -R "${INITIAL_UID}:${INITIAL_GID}" "${DEFAULT_HOME}"; \
    chmod -R g+rwX "${DEFAULT_HOME}"; \
    rm -f /tmp/setup-docker.sh

USER ${DEFAULT_USER}
ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
WORKDIR ${DEFAULT_HOME}
CMD ["/usr/bin/zsh"]
```
{% endspoiler %}

Using a Dockerfile lets you configure startup scripts—for instance, automatically aligning ownership of mounted directories to the specified UID and GID at runtime. This avoids file-permission mismatches between host and container caused by Docker defaulting to `root`, eliminating the need to manually run `chown -R` every time. You can also automate builds and uploads to Docker Hub via GitHub Actions; see [Dockerfile Builds](#dockerfile-builds) for examples.

## My Docker Hub Images
Here are some commonly used images I have published on Docker Hub:

### Dockerfile Builds
- [Dockerfile - ubuntu](https://github.com/wty-yy/dotfiles/tree/master/docker/ubuntu) -> [Docker Hub - wtyyy/ubuntu](https://hub.docker.com/repository/docker/wtyyy/ubuntu)
- [Dockerfile - isaaclab](https://github.com/wty-yy/dotfiles/tree/master/docker/isaaclab) -> [Docker Hub - wtyyy/isaaclab](https://hub.docker.com/repository/docker/wtyyy/isaaclab)
