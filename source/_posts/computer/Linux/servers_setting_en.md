---
title: Configuring the Shell and Neural Network Frameworks on a Server
hide: true
lang: en
math: true
category:
  - Linux
tags:
abbrlink: 10409-en
date: 2022-11-17 12:24:38
index_img:
banner_img:
---

> For our CVPR course project, the university provisioned server accounts for us. Here are my notes on basic server configuration and common workflows.

## Logging In to the Server

I used the simplest way to log in to the server by connecting directly over SSH. (You can also connect to the server using VS Code, which is quite convenient and lets you edit code directly.)

- Windows: You can use Command Prompt (`cmd`) or PowerShell. I recommend downloading Windows Terminal from the Microsoft Store, which integrates both tools and has a much cleaner interface.

- Linux: Simply run the `ssh` command directly in your shell.

Enter `ssh <username>@<IP_address>` and press Enter. On your first login, you will be prompted to confirm whether you trust the host IP address—type `yes`. Next, a password prompt will appear; enter your password there.

Note: Characters are hidden while you type your password. Just type it and press Enter.

![SSH login](https://s1.ax1x.com/2022/11/17/ze4O4e.png)

### Changing Your Password

Initial logins use a default password. For security, it is recommended to change it by running `passwd` in the shell.

### Uploading Files

Our instructor recommended [WinSCP](https://winscp.net/eng/news.php). After opening it, enter the IP address, username, and password to connect. To upload files to the Linux server, simply drag and drop them into the remote pane.

The left pane shows local files and the right pane shows server files—drag files to the right pane to upload them.

![WinSCP](https://s1.ax1x.com/2022/11/17/ze4mTO.png)

## Linux Basics

Linux is built around a command-line environment called the shell, which is primarily used for file manipulation. `bash` is one type of shell and is the default on most servers (though `zsh` is much nicer to use). In the shell, the most important thing is keeping track of your current working directory. Since we log in to the server with standard user permissions, we can only modify files within our own directory. Linux has two fundamental paths to know:

1. `/` denotes the root directory. On a shared server, standard users generally cannot modify files under this directory.

2. `~` denotes your user directory, also known as the home directory (abbreviated as `$HOME` in scripts and configs). Files inside this directory can be modified by your user account.

Here are some basic file-handling commands: ([More common commands](/posts/64648-en/#linux))

```bash
man <command>         " Display the manual page for a command
pwd                   " Print the current working directory
cd <path>             " Change to the specified directory
ls                    " List all files in the current directory
ls -al                " List detailed information for all files (including hidden ones)
mkdir <dir_name>      " Create a directory named <dir_name> in the current directory
vim <filename>        " Open <filename> in Vim, or create it if it does not exist
cp <file1> <file2>    " Copy <file1> to <file2>; prepend a path to copy into another directory
rm <file1>            " Delete <file1>
mv <file1> <file2>    " Move (or rename) <file1> to <file2>
wget 'URL'            " Download a file from URL (single quotes are recommended)
wget -c -O my.zip 'URL'  " Resume/download from URL and save as my.zip
```

To operate on directories instead of files with these commands, add `-r` or `-f` flags as needed. Refer to each command's manual page for details.

Appending `-<option>` (after a space) enables additional flags or behaviors. Generally, a single hyphen `-` precedes a short single-letter option, while a double hyphen `--` precedes the full option name—for example, `ls -h` is equivalent to `ls --help`.

### Basic Vim Operations

Vim is too feature-rich to cover completely here, so keep the essentials in mind: Vim has three main modes, displayed in the bottom-left corner—Normal mode (`NORMAL`), Insert mode (`INSERT`), and Visual mode (`VISUAL`). From either Insert or Visual mode, press `ESC` to return to Normal mode. From Normal mode, press `i` to enter Insert mode and edit text.

To exit after editing, return to Normal mode first, then type `:wq` to save and quit, `:q` to quit, or `:!q` to force quit without saving. For more Vim tutorials, see [Linux vi/vim | Runoob](https://www.runoob.com/linux/linux-vim.html).

## Installing Software

Because we do not have `sudo` privileges on the server, we cannot install packages directly with `apt-get` (since `apt-get` installs into system root directories and requires `sudo`). Instead, we download standalone installers or source archives using `wget <download_url>` and install them in our user directory.

### Building and Installing from Source

For GitHub projects or source releases distributed as `.tar.gz` archives, you can either fetch them with `wget <download_url>` or download them locally and upload them via WinSCP. Here is an example of installing `ncurses`:

```bash
wget http://ftp.gnu.org/gnu/ncurses/ncurses-6.3.tar.gz  " Download the source archive
tar -xf ncurses-6.3.tar.gz  " Extract the archive
cd ncurses-6.3/  " Enter the extracted directory
./configure --prefix=$HOME/apps/  " Set the installation prefix to $HOME/apps/
make -j && make install  " Compile and install the program
```

For installing `tmux`, refer to: [CSDN - Installing tmux on Linux](https://blog.csdn.net/tianyunzqs/article/details/110410184)

After some basic configuration, it looks like this (see [tmux setup instructions](/posts/64648-en/#tmux)):

![Tmux split-pane layout](https://s1.ax1x.com/2022/11/18/zuZvz8.png)

### Installing and Configuring Anaconda

First, download the installer directly with `wget`—you can install it right in your home directory. Check the available Anaconda versions at https://repo.anaconda.com/archive/ and pick the latest release. For example, as of November 17, 2022, we download `Anaconda3-2022.10-Linux-x86_64.sh` (make sure to choose the installer ending in `x86_64.sh`, since most server CPUs use the x86 architecture):

```bash
wget https://repo.continuum.io/archive/Anaconda3-2022.10-Linux-x86_64.sh
```

Once the download finishes, run the installer:

```bash
bash Anaconda3-2022.10-Linux-x86_64.sh
```

Press Enter multiple times through the license agreement and type `yes` at the prompts to complete the installation.

#### Creating an Environment

Because this is a user-level installation on the server, add the Anaconda binary directory to your `PATH` manually by editing `~/.bashrc` and appending:

```
export PATH=$PATH:$HOME/anaconda3/bin
```

Then return to the shell and run:

```
source ~/.bashrc    # Reload the updated config (run this each time you log in to the server)
source activate     # Activate the base conda environment
```

From there, you can manage environments inside conda using these basic commands:

```
conda create -n env_name python=3.9     # Create an environment named env_name using the latest Python 3.9
conda create -n env_name python=3.9.1   # Create an environment named env_name with Python 3.9.1
conda activate env_name                 # Activate the env_name environment
conda install numpy                     # Install the numpy package
conda uninstall numpy                   # Remove the numpy package
conda deactivate                        # Exit the current conda environment
```

### Installing Neural Network Frameworks

#### TensorFlow

On a server, you typically want the GPU-accelerated version of a deep learning framework. Since newer versions of `tensorflow-gpu` are not available directly through `conda`, install it with `pip` instead:

```
pip install tensorflow-gpu==2.6.0   # Install the TensorFlow GPU framework
pip install keras==2.6.0   # Install Keras
conda install cudatoolkit   # Automatically detects and installs the compatible CUDA version
conda install cudnn         # Install the cuDNN library for CUDA
```

Next, import `tensorflow` in Python and run a quick test script—for example, the one from the [official site](https://tensorflow.google.cn/overview):

```python
import tensorflow as tf
mnist = tf.keras.datasets.mnist

(x_train, y_train),(x_test, y_test) = mnist.load_data()
x_train, x_test = x_train / 255.0, x_test / 255.0

model = tf.keras.models.Sequential([
  tf.keras.layers.Flatten(input_shape=(28, 28)),
  tf.keras.layers.Dense(128, activation='relu'),
  tf.keras.layers.Dropout(0.2),
  tf.keras.layers.Dense(10, activation='softmax')
])

model.compile(optimizer='adam',
              loss='sparse_categorical_crossentropy',
              metrics=['accuracy'])

model.fit(x_train, y_train, epochs=5)
model.evaluate(x_test, y_test)
```

Verify that it runs cleanly; if any packages are missing, install them accordingly. You can check whether TensorFlow is using the GPU for training with the snippet below (you can also see this directly in the training logs):

```python
import tensorflow as tf
print(tf.test.is_gpu_available())
```
