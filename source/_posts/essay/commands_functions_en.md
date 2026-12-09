---
title: Common Commands and Functions
hide: true
lang: en
math: true
abbrlink: 64648-en
date: 2022-11-18 19:03:38
index_img:
banner_img:
category:
tags:
---

## Linux

The following shorthand notations are used below: `CMD` for command, `PATH` for path, `FILE` for file, and `FOLD` for folder.

### General Commands

```bash
man CMD         # Display the help manual for CMD
```

### Path Operations

```bash
pwd             # Display the current working directory
cd PATH         # Change directory to PATH
ls              # List all files in the current directory
ls -al          # List detailed information for all files in the current directory
mkdir FOLD      # Create a folder named FOLD in the current directory
vim FILE        # Open FILE with Vim if it exists; otherwise create it
cp FILE1 FILE2  # Copy FILE1 to FILE2 (prefix with a path to copy to a specific directory)
rm FOLD1        # Delete file/folder 1
mv FILE1 FILE2  # Move (cut) FILE1 to FILE2
```

### Downloading, Compressing, and Extracting Files

Files ending in `.tar.gz` are commonly software source/installation archives, while `.zip` files are standard compressed archives.

```bash
wget -cO FILE 'URL'         # Download the file at URL and save it as FILE
zip -r FILE.zip /FOLD       # Compress /FOLD into FILE.zip
unzip FILE.zip              # Extract FILE.zip
unzip -d /FOLD FILE.zip     # Extract FILE.zip into the /FOLD directory
tar -xf FILE.tar.gz         # Extract a .tar.gz archive
```

### Installing from Source

If the software you want to install is a GitHub project, it typically comes as a `.tar.gz` archive. You can either download it with `wget <download-url>` or download it locally and upload it using WinSCP. Here we take installing `ncurses` as an example:

```bash
wget http://ftp.gnu.org/gnu/ncurses/ncurses-6.3.tar.gz  " Download the source archive
tar -xf ncurses-6.3.tar.gz  " Extract the archive
cd ncurses-6.3/  " Enter the newly extracted directory
./configure --prefix=$HOME/apps/  " Set the installation directory to $HOME/apps/
make -j && make install  " Compile and install the program
```

### One-Click Tmux Split-Pane Script

This is a tmux script for remote servers that creates three panes (as shown below) and initializes bash in each pane with `source ~/.bashrc`.

Since neural network training jobs on a server usually need to run in the background—and every newly opened pane requires running `source ~/.bashrc` again—I wrote a one-click script that creates a split-pane tmux layout and runs `source` automatically, which greatly improves efficiency.

Usage: create a `run.sh` file in your home directory (or any convenient directory), paste the code below into it, and update its permissions with `chmod 777 run.sh`. Thereafter, whenever you log into the server, run the command below to launch the split-pane tmux session directly:

```bash
./run.sh  # Start a new tmux session

# If a tmux session is already running in the background
source .bashrc  # Load bash configuration first
tmux a  # Attach to the tmux session

# Detach tmux to the background
# Shortcut: tmux prefix + d (default tmux prefix is Ctrl+b)
```

{% spoiler "Full run.sh Script" %}
```bash
#!/bin/bash
source ~/.bashrc

# Create a session named mywork; the first pane is also targeted via mywork
tmux new -d -s mywork

tmux split-window -h -t mywork  # Split horizontally, creating a pane on the right
tmux split-window -v -t mywork  # Split vertically, creating a pane on the bottom

tmux send -t mywork "source ~/.bashrc" ENTER  # Send the source command to the mywork pane
tmux send -t "1" "source ~/.bashrc" ENTER
tmux send -t "2" "source ~/.bashrc" ENTER

# Attach to the tmux session and display the interface
tmux a -t mywork
```
{% endspoiler %}

![Tmux split-pane layout](https://s1.ax1x.com/2022/11/18/zuZvz8.png)

### Formatting and Mounting a Drive
#### Inspecting Storage Partitions
Run `sudo lsblk -f` to inspect current storage devices and partitions, for example:

{% spoiler "Sample lsblk Output" %}
```bash
agx@ubuntu:~$ sudo lsblk -f
NAME         FSTYPE   FSVER LABEL      UUID                                 FSAVAIL FSUSE% MOUNTPOINTS
loop0        vfat     FAT16 L4T-README 1234-ABCD                              15.8M     1% /media/agx/L4T-README
loop1        squashfs 4.0                                                         0   100% /snap/snapd/25205
loop2        squashfs 4.0                                                         0   100% /snap/core22/2115
loop3        squashfs 4.0                                                         0   100% /snap/bare/5
loop4        squashfs 4.0                                                         0   100% /snap/gtk-common-themes/1535
loop6        squashfs 4.0                                                         0   100% /snap/gnome-42-2204/201
mmcblk0                                                                                    
├─mmcblk0p1  ext4     1.0              f248f34f-6716-4f61-8ca4-8e499d9f8cc5   41.5G    22% /
├─mmcblk0p2                                                                                
├─mmcblk0p3                                                                                
├─mmcblk0p4                                                                                
├─mmcblk0p5                                                                                
├─mmcblk0p6                                                                                
├─mmcblk0p7                                                                                
├─mmcblk0p8                                                                                
├─mmcblk0p9                                                                                
├─mmcblk0p10 vfat     FAT32            6F63-0441                              62.9M     0% /boot/efi
├─mmcblk0p11                                                                               
├─mmcblk0p12                                                                               
├─mmcblk0p13                                                                               
├─mmcblk0p14                                                                               
└─mmcblk0p15                                                                               
mmcblk0boot0                                                                               
mmcblk0boot1                                                                               
zram0                                                                                      [SWAP]
zram1                                                                                      [SWAP]
zram2                                                                                      [SWAP]
zram3                                                                                      [SWAP]
zram4                                                                                      [SWAP]
zram5                                                                                      [SWAP]
zram6                                                                                      [SWAP]
zram7                                                                                      [SWAP]
nvme0n1      ext4     1.0              5e2bf689-2d1d-4423-8332-d6e464aca50b            
```
{% endspoiler %}

In this example, the target drive is `nvme0n1`, with filesystem type `ext4` and UUID `5e2bf689-2d1d-4423-8332-d6e464aca50b`.

#### Formatting the Drive
If the drive is brand new, it needs to be formatted. If it is already mounted, unmount it first and then format it. For example, suppose it is currently mounted at `/mnt/ssd` and we want to format it as `ext4`:
```bash
# If it is not mounted, you can proceed directly to formatting
sudo umount /dev/nvme0n1
# If you see the error "umount: /*: target is busy", check which process or terminal is using the directory
sudo lsof +D /mnt/ssd

# After unmounting, format the drive
sudo mkfs.ext4 /dev/nvme0n1

mke2fs 1.46.5 (30-Dec-2021)
/dev/nvme0n1 contains a ext4 file system labelled 'data'
	last mounted on /home/agx/data on Thu Sep 11 03:25:41 2025
Proceed anyway? (y,N) y
Discarding device blocks: done
Creating filesystem with 250051158 4k blocks and 62513152 inodes
Filesystem UUID: 5e2bf689-2d1d-4423-8332-d6e464aca50b
Superblock backups stored on blocks:
	32768, 98304, 163840, 229376, 294912, 819200, 884736, 1605632, 2654208,
	4096000, 7962624, 11239424, 20480000, 23887872, 71663616, 78675968,
	102400000, 214990848

Allocating group tables: done
Writing inode tables: done
Creating journal (262144 blocks): done
Writing superblocks and filesystem accounting information: done
```

#### Configuring Automatic Mounting
Here we want `nvme0n1` to mount automatically at `/mnt/ssd`. First create the mount point directory:
```bash
sudo mkdir /mnt/ssd
```
Edit `/etc/fstab` as follows (back it up first to avoid mistakes: `sudo cp /etc/fstab /etc/fstab.backup`):
```vim
/dev/root            /                     ext4           defaults                                     0 1
UUID=6F63-0441 /boot/efi vfat defaults 0 1
# Added the following line
UUID=5e2bf689-2d1d-4423-8332-d6e464aca50b /mnt/ssd ext4 defaults 0 2
```
Mount all entries in `/etc/fstab`:
```bash
sudo mount -a
```
If no error is reported, the mount succeeded. Verify the mount status:
```bash
$ df -h
Filesystem       Size  Used Avail Use% Mounted on
/dev/mmcblk0p1    57G   13G   42G  23% /
tmpfs             31G  120K   31G   1% /dev/shm
tmpfs             13G   51M   13G   1% /run
tmpfs            5.0M  4.0K  5.0M   1% /run/lock
/dev/mmcblk0p10   63M  110K   63M   1% /boot/efi
tmpfs            6.2G  232K  6.2G   1% /run/user/1000
/dev/loop0        16M  112K   16M   1% /media/agx/L4T-README
/dev/nvme0n1     938G   71G  820G   8% /mnt/ssd  # Successfully mounted
```
Finally, update the directory ownership with `sudo chown $USER:$USER /mnt/ssd`.

## Common Python Functions

### re and fnmatch

`re` is used for regular expressions, while `fnmatch` handles shell-style wildcards. For more on regular expressions, see [regex101](https://regex101.com/), which even explains any regex you enter in a very helpful way.

- `pattern = re.compile(pattern)`: Compiles the regular expression `pattern`.
- `pattern.search(string)`: Searches `string` for the first location matching `pattern` and returns a match object containing its span.
- `pattern.findall(string)`: Finds all substrings in `string` matching `pattern`.

---

- `fnmatch.translate(pattern)`: Converts a shell-style wildcard pattern into a regular expression.
- `fnmatch.fnmatch(string, pattern)`: Tests whether `string` matches the wildcard `pattern`.

Shell-style wildcards are concise and commonly used:


- `'*'`: Matches any number of characters, including zero characters.
- `'?'`: Matches any single character.
- `'[sequence]'`: Matches any character in `sequence`.
- `'[!sequence]'`: Matches any character not in `sequence`.

```python
# Examples from ChatGPT
print(fnmatch.fnmatch("test.txt", "*.txt"))  # prints True
print(fnmatch.fnmatch("test.txt", "test*"))  # prints True
print(fnmatch.fnmatch("test.txt", "*.doc"))  # prints False
# *[0-9]* matches any string containing a digit
```


{% spoiler "Regular Expressions vs. Shell-Style Wildcards" %}
The explanation below is from ChatGPT:

A shell-style wildcard pattern is a pattern used to match filenames or pathnames and may include special characters such as `'*'`, `'?'`, and `'[sequence]'`. These special characters have specific meanings in shell-style wildcard patterns, matching any number of characters, any single character, or any character in a given sequence, respectively.

On the other hand, a regular expression is a pattern used to match strings in general, supporting a wide range of special characters and syntax constructs that let you express complex string-matching rules. Regular expressions are more powerful and flexible than shell-style wildcard patterns, though they can also be harder to read and understand.

Here are a few examples of shell-style wildcard patterns alongside their equivalent regular expressions:

| Shell-style wildcard pattern | Regular expression pattern |
| ---------------------------- | -------------------------- |
| `*.txt`                      | `.*\.txt`                  |
| `test*`                      | `test.*`                   |
| `[0-9]*`                     | `[0-9].*`                  |



{% endspoiler %}

### warnings

You can customize `warning` messages to emit alerts, since Python's default warning output format is rather cluttered and hard to read. Add the following snippet at the top of your file:

```python
import warnings
def custom_warning_message(message, category, filename, lineno, file=None, line=None):
        return '%s, line %s,\n%s\n\n' % (filename, lineno, message)
warnings.formatwarning = custom_warning_message
```

Usage: `warnings.warn('warning message')`. For example:

```python
warnings.warn(f"\
Warning: {self.model_name}'s {self.data_name} \
dataset don't have 'epoch_sizes.json' file, \
default by 1")
```

Result (displays the file path, line number, and warning message):

```shell
/home/wty/Coding/GitHub/RL-framework/utils/logs_manager.py, line 366,
Warning: /home/wty/Coding/GitHub/RL-framework/logs/DQN-1's history-0002 dataset don't have 'epoch_sizes.json' file, default by 1
```

### pathlib

- `pathlib.Path(directory)`: Takes a path string `directory` and returns a `pathlib.Path` object representing that path.

- `pathlib.Path.cwd()`: `cwd` stands for *current working directory*, returning the directory from which the current program is executed.

- `pathlib.Path.glob(pattern)`: Takes a shell-style wildcard `pattern` and yields all matching paths under this directory. For example, `*.py` returns all files ending with `.py`, where `*` matches any filename prefix.

- `path.mkdir(parents=True, exist_ok=True)`: Creates the directory represented by the `pathlib.Path` object `path`. Setting `parents=True` creates any missing parent directories; setting `exist_ok=True` avoids raising an exception if the directory already exists.

- `path.is_file()`: Checks whether `path` is a file.
- `path.is_dir()`: Checks whether `path` is a directory.

```python
from pathlib import Path

Path.cwd()  # Current working directory
Path.home()  # Home directory

fname = r'D:\fold1\fold2'
path = Path(fname)
folds = [f for f in path.iterdir() if f.is_dir()]  # Get all subdirectories under path
files = [f for f in path.iterdir() if f.is_file()] # Get all files under path

files[0].name  # Return the filename
files[0].suffix  # Return the file extension
path.parent  # Parent directory
path.joinpath(fold[0].name)  # Join with a subdirectory path
```


### urllib

Used for downloading files, primarily via `urllib.request.urlretrieve(url, path)` to download the resource at `url` to `path`. Commonly used together with [`tarfile`](./#tarfile).

### tarfile

Used for extracting `.tgz` and `.tar.bz2` archives.

```python
path = 'file_path'
tgz = tarfile.open(path)  # Open the tar archive
tgz.extractall(path=path)  # Extract contents to path
tgz.close()
```

{% spoiler "Example: Downloading and Extracting Two Files" %}
```python
from pathlib import Path
import tarfile
import urllib.request

DOWNLOAD_ROOT = "https://spamassassin.apache.org/old/publiccorpus/"  # Root URL of the download source
HAM_URL = DOWNLOAD_ROOT + "20030228_easy_ham.tar.bz2"  # URLs of the archives to download
SPAM_URL = DOWNLOAD_ROOT + "20030228_spam.tar.bz2"
SPAM_PATH = Path.cwd().joinpath("datasets/spam")  # Local save directory

def fetch_spam_data(ham_url=HAM_URL, spam_url=SPAM_URL, spam_path=SPAM_PATH):  # Custom download helper
    spam_path.mkdir(parents=True, exist_ok=True)  # Create directory if it does not exist
    for filename, url in (("ham.tar.bz2", ham_url), ("spam.tar.bz2", spam_url)):  # Pair each filename with its URL
        path = spam_path.joinpath(filename)  # Local file destination
        if not path.exists():  # Skip downloading if the file already exists
            urllib.request.urlretrieve(url, path)  # Download the archive
        tar_bz2_file = tarfile.open(path)  # Open the tarfile object
        tar_bz2_file.extractall(path=spam_path)  # Extract into the target directory
        tar_bz2_file.close()  # Close the tarfile object

fetch_spam_data()
```
{% endspoiler %}

### datetime

Mainly used for parsing and manipulating date/time strings.
 - Parsing a timestamp string: `data = datetime.strptime(string, time_format)` parses the formatted time string `string` into a `datetime` object according to `time_format`.
    For example, with `time_format = '%Y-%m-%d %H:%M:%S'`, you can parse timestamps such as `2157-11-21 03:16:00`. See the collapsible section below for the full list of `time_format` directives.
 - Relative number of days between two timestamps: `relative_days = (data1 - data2).days`
 - Relative number of seconds between two timestamps: `relative_seconds = (data1 - data2).seconds` (remainder under one full day, expressed in seconds)
    You can then compute the elapsed hours via `24 * relative_days + relative_seconds / 3600`.


{% spoiler "time_format Directives" %}
```
%y Two-digit year (00-99)
%Y Four-digit year (0000-9999)
%m Month (01-12)
%d Day of the month (01-31)
%H Hour in 24-hour clock (00-23)
%I Hour in 12-hour clock (01-12)
%M Minute (00-59)
%S Second (00-59)
%a Locale's abbreviated weekday name
%A Locale's full weekday name
%b Locale's abbreviated month name
%B Locale's full month name
%c Locale's appropriate date and time representation
%j Day of the year (001-366)
%p Locale's equivalent of either AM or PM
%U Week number of the year (00-53), Sunday as the first day of the week
%w Weekday as a decimal number (0-6), where 0 is Sunday
%W Week number of the year (00-53), Monday as the first day of the week
%x Locale's appropriate date representation
%X Locale's appropriate time representation
%Z Time zone name
%% A literal '%' character
```
{% endspoiler %}

### matplotlib

```python
import matplotlib as mpl
import matplotlib.pyplot as plt
```

#### Rendering Chinese Characters

Place either of the following configuration blocks right after importing `matplotlib`. The first uses SimSun (Songti), which looks more formal; the second uses SimHei (Heiti), which is also crisp and practical—the second option is recommended.
```python
config = {
    "font.family": 'serif', # Serif font
    "figure.figsize": (6, 6),  # Figure size
    "font.size": 14, # Font size
    "font.serif": ['SimSun'], # SimSun font
    "mathtext.fontset": 'cm', # Math formula rendering font
    'axes.unicode_minus': False # Properly render minus signs
}
plt.rcParams.update(config)

config = {  # Alternative configuration
    "figure.figsize": (8, 6),  # Figure size
    "font.size": 16, # Font size
    "mathtext.fontset": 'cm', # Math formula rendering font
    "font.sans-serif": ['SimHei'],   # Render Chinese with SimHei
    'axes.unicode_minus': False # Properly render minus signs
}
plt.rcParams.update(config)
```

#### Plotting Parameters

Plotting generally follows the order below; multiple calls to `plt.plot` overlay curves on the same axes.

- `plt.figure(figsize=(6, 4), dpi)`: Creates a canvas of size `6x4` inches; multiplying by the resolution `dpi` gives the pixel resolution of the output image.
- `plt.plot(X, y, 'r-s', markersize=8, lw=2, label='SGD')`: Plots a 2D curve from `(X, y)`. The third argument specifies the format string (`r` for red, `-` for solid line, `s` for square markers); `markersize` controls marker size; `lw` (short for `linewidth`) controls line width; `label` assigns a legend label (shown by calling `plt.legend()`). Several common format strings:
    1. `'r-s'`: red, solid line, square markers.
    2. `'g--^'`: green, dashed line, upward triangle markers.
    3. `'b.'`: blue scatter dots.
    4. `'r:'`: red dotted line.
- `plt.legend(loc=None)`: Displays the legend. `loc` fixes its position (defaults to automatic placement); common options include `'upper left'`, `'lower right'`, `'center left'`, etc.
- `plt.axis([x1, x2, y1, y2])`: Sets the visible coordinate bounds, restricting the x-axis to `[x1, x2]` and the y-axis to `[y1, y2]`.
- `plt.xlabel("Xname"), plt.ylabel("Yname", rotation=0)`: Sets the x- and y-axis labels. `rotation` controls the counterclockwise rotation angle; since the y-axis label is rotated 90 degrees by default, setting `rotation=0` is recommended for short labels.
- `plt.axhline(y=0, color='k')`: Draws a black horizontal line at `y=0` to indicate the x-axis.
- `plt.axvline(x=0, color='k')`: Draws a black vertical line at `x=0` to indicate the y-axis.
- `plt.text(x, y, text, fontsize=16, ha='center', color='k')`: Renders black text `text` at `(x, y)` in font size `16`, horizontally centered (`ha` defaults to `'left'`).
- `plt.tight_layout()`: Recommended before saving a figure; removes excess margins for a cleaner layout, with optional `w_pad` and `h_pad` parameters for subplot spacing.
- `plt.savefig("figure/fname.png", dpi=300)`: Saves the figure to `./figure/fname.png` at `dpi=300` (for example, `figsize=(3, 2)` yields a `900x600` image). Also supports `.jpg`, `.pdf`, `.svg`, etc.
- `plt.show()`: Displays the figure and closes the current canvas, completing the plot.

An example combining the methods above:

```python
import matplotlib.pyplot as plt
import numpy as np
from pathlib import Path
PATH_FIGURES = "./figures"
Path(PATH_FIGURES).mkdir(parents=True, exist_ok=True)  # Create the figure directory if it does not exist

np.random.seed(42)
m = int(1e5)
X_normal = np.random.randn(m, 1)
hists, bins = np.histogram(X_normal, bins=50, density=True)
bins = bins[:-1] + (bins[1] - bins[0]) / 2  # Take the midpoint of each bin

plt.figure(figsize=(8, 4))
plt.hist(X_normal, bins=50, density=True, alpha=0.8)  # Plot histogram; alpha controls transparency
plt.plot(bins, hists, 'r--o', markersize=6, label="高斯采样")
plt.text(2.5, 0.3, r"$f(x) = \frac{exp\left(\frac{-x^2}{2}\right)}{\sqrt{2\pi}}$",
         fontsize=25, ha='center', color='w', math_fontfamily='cm')
plt.axhline(y=0, color='k')
plt.axvline(x=0, color='k')
plt.axis([-4, 4, -0.02, 0.42])
plt.xlabel("$x$")
plt.ylabel("$P$", rotation=0)
plt.legend(loc='upper left')
plt.title("$10^5$个来自标准正态分布的样本")
plt.tight_layout()
plt.savefig(PATH_FIGURES + "normal_distribution_density_plot.png", dpi=300)
plt.show()
print("曲线下近似面积:", np.trapz(hists, bins))  # 0.9999800000000001
```

![Normal distribution density plot](/figures/essay/commands_functions/normal_plot.png)

#### Plotting Multiple Images Together

```python
# Plot multiple images in a single grid
def plot_figures(instances, images_per_row=10, **options):
    # Image dimension
    size = 28
    # Number of images per row: minimum of total count and preset row width
    images_per_row = min(len(instances), images_per_row)
    # Total number of rows, equivalent to ceil(len(instances) / images_per_row)
    n_rows = (len(instances) - 1) // images_per_row + 1
    # Pad any empty trailing slots with blank images
    n_empty = n_rows * images_per_row - len(instances)
    padded_instances = np.concatenate([instances, np.zeros([n_empty, size * size])], axis=0)
    # Arrange images into a 4D grid
    image_grid = padded_instances.reshape([n_rows, images_per_row, size, size])
    # Transpose and reshape the grid into one composite image for display
    big_image = image_grid.transpose([0, 2, 1, 3]).reshape([n_rows * size, images_per_row * size])
    plt.imshow(big_image, cmap='binary', **options)
    plt.axis('off')
    plt.tight_layout()
plt.figure(figsize=(6, 6))
plot_figures(train_x[:100])
plt.savefig('figure/MNIST前100张图像')
plt.show()
```

![First 100 MNIST images](/figures/essay/template_dotfile/many_number_plot.png)

#### Plotting Contours

There are two primary types of contour plots:

1. Filled contour regions:
    - `plt.contourf(x1, x2, z, levels=levelz, cmap='viridis')`: `x1, x2` are the meshgrid coordinates, `z` holds the height values at each grid point, `levels` specifies the contour thresholds (regions between consecutive levels are filled with the same color), and `cmap` specifies the colormap.
    - `plt.colorbar(label)`: Adds a colorbar showing the height value corresponding to each color.
2. Contour lines:
    - `contour = plt.contour(x1, x2, z, levels=levelz, cmap='viridis')`: Used similarly to `plt.contourf`, except it draws contour lines at the specified `levels`.
    - `plt.clabel(contour, fontsize=14, inline=True)`: Takes the return value of `plt.contour` and labels the contour lines with their height values in font size `fontsize` (`inline` defaults to `True` and usually does not need to be passed explicitly).
> Common `cmap` options include `viridis`, `jet`, `rainbow`, `summer`, `autumn`, and more.

```python
plt.figure(figsize=(8, 5))
x1, x2 = np.meshgrid(  # Create discrete grid points
    np.linspace(-3.5, 3.5, 500),
    np.linspace(-3, 3, 500)
)
# Compute height values
z = np.exp(-((x1+1)**2 + x2**2) / 2) / (2 * np.pi) - np.exp(-((x1-1)**2 + x2**2) / 2) / (2 * np.pi)
# Set contour level thresholds; levels outside the data range are skipped
levelz = (np.linspace(-0.1, 1.1, 17) * (z.max() - z.min()) + z.min()).round(2)
plt.contourf(x1, x2, z, levels=levelz, cmap='viridis')  # Fill regions bounded by contour levels
plt.colorbar(label='概率')  # Add a colorbar on the right mapping colors to values

contour = plt.contour(x1, x2, z, cmap='jet', levels=levelz)  # Draw contour lines
plt.clabel(contour, fontsize=14)  # Label contour lines with their height values

plt.xlabel('$x_1$')
plt.ylabel('$x_2$', rotation=0)
plt.grid(False)
plt.tight_layout()
plt.savefig("figure/bivariate_normal_distribution_density_plot.png", dpi=300)
plt.show()
```

![Bivariate normal distribution density plot](/figures/essay/template_dotfile/bivariate_normal_plot.png)

> For more contour plot examples, see [Training Linear Models - Code Implementation](/posts/24285-en/).

#### Sharing a Legend Across Subplots and Plotting Mean + Variance

Subplots are initialized with `fig, axs = plt.subplots(nrows, ncols, figsize=(w,h))`, where `fig` is the handle for the entire figure and `axs` is a `np.ndarray` of axes objects with `axs.shape=(nrows, ncols)`. `ax=axs[i,j]` refers to the axes at row $i$ and column $j$. Under the hood, calling `plt.func` indirectly invokes `fig.func1` or `ax.func2`, though the method names `func1` and `func2` occasionally differ slightly from `func`, for example:

- `fig.tight_layout(...)`: equivalent to `plt.tight_layout(...)`
- `fig.savefig(...)`: equivalent to `plt.savefig(...)`
- `fig.legend(...)`: equivalent to `plt.legend(...)`
- `ax.plot(...)`: equivalent to `plt.plot(...)`
- `ax.set_xlabel(...)`: equivalent to `plt.xlabel(...)`
- `ax.set_ylabel(...)`: equivalent to `plt.ylabel(...)`
- `ax.set_xlim(...)`: equivalent to `plt.xlim(...)`
- `ax.set_ylim(...)`: equivalent to `plt.ylim(...)`
- `ax.set_xticks(...)`: equivalent to `plt.xticks(...)`
- `ax.set_yticks(...)`: equivalent to `plt.yticks(...)`

To draw on a specific subplot, simply call `axs[i,j].plot(...)` (and similarly for `hist`, `bar`, etc.). To merge legends and plot shaded variance bands:
1. Plot the mean curve: `line, = ax.plot(x, y, label=label, c=color, lw=3)`, where `line` stores the plotted line object and `line.get_color()` retrieves its color;
2. Plot the shaded variance band: `ax.fill_between(x, y-stds, y+stds, color=line.get_color(), alpha=0.2)`, where `y-stds` and `y+stds` are the lower and upper bounds, sharing the color of the mean curve with transparency `0.2`;
3. `handles, labels = ax.get_legend_handles_labels()` retrieves the legend handles `handles` and corresponding label strings `labels` (both returned as lists) for the curves plotted on that axes;
4. Share the legend: `fig.legend(handles, labels, loc='lower center', ncols=3, frameon=False)`, where `handles` and `labels` are the combined handles and labels, `loc` sets the legend position, `ncols` sets the number of columns (default `1`), and `frameon` toggles the legend border box;
5. Because placing the legend directly at the bottom can cause it to overlap the lower part of the subplots, shift the subplots upward with `fig.subplots_adjust(bottom=0.20)` to leave 20% padding at the bottom (note that `plt.tight_layout()` must be called *before* `fig.subplots_adjust`).

```python
import numpy as np
import matplotlib.pyplot as plt

plt.rcParams['font.family'] = 'serif'
plt.rcParams['font.size'] = 20
np.random.seed(42)
fig, axs = plt.subplots(1, 2, figsize=(12, 5))
x = np.arange(-np.pi, np.pi+0.01, 0.01)
print(x.shape[0])
std_interval = 30
assert x.shape[0] % std_interval == 0, f"{x.shape[0]} should be {std_interval} times."
gauss_fn = lambda mu, sigma, x: np.exp(-0.5 * ((x-mu)/sigma)**2) / (sigma * np.sqrt(2 * np.pi))
handles, labels = [], []
for i, fn, label, color in zip([0,0,1], [np.sin, np.cos, np.tanh],
                               ['sin', 'cos', 'tanh'], ['tab:red', 'tab:green', 'tab:blue']):
  ax = axs[i]
  y = fn(x)
  std = np.random.randn(x.shape[0]) * 100
  stds = np.zeros_like(x)
  for j in range(x.shape[0]):
    stds += gauss_fn(x[j], std[j], x)
  line, = ax.plot(x, y, label=label, c=color, lw=3)
  ax.fill_between(x, y-stds, y+stds, color=line.get_color(), alpha=0.2)
  ax.set_xlim(-np.pi, np.pi)
  ax.set_xticks([-np.pi, -np.pi/2, 0, np.pi/2, np.pi], ['$-\pi$', '$-\pi/2$', '$0$', '$\pi/2$', '$\pi$'])
for ax in axs:
  hs, ls = ax.get_legend_handles_labels()
  handles += hs; labels += ls
fig.legend(handles, labels, loc='lower center', ncols=3, frameon=False)
plt.tight_layout()
fig.subplots_adjust(bottom=0.20)
plt.savefig("subplot_and_merge_handles.png", dpi=300)
plt.show()
```
![Merged subplot legend with mean and variance curves](/figures/essay/commands_functions/subplot_and_merge_handles.png)

#### Drawing Arrows on Coordinate Axes
Modify the axis spines via `ax.spines` and draw arrowheads using `marker`.
```python
import numpy as np
import matplotlib.pyplot as plt
config = {
    "font.family": 'serif', # Serif font
    "figure.figsize": (5, 5),  # Figure size
    "font.size": 14, # Font size
    "font.serif": ['SimSun'], # SimSun font
    "mathtext.fontset": 'cm', # Math formula rendering font
    'axes.unicode_minus': False # Properly render minus signs
}
plt.rcParams.update(config)

fig, ax = plt.subplots()
# Hide the default right and top spines
ax.spines['right'].set_visible(False)
ax.spines['top'].set_visible(False)
# Anchor the left and bottom spines at zero with line width 2
ax.spines['left'].set_position('zero')
ax.spines['left'].set_linewidth(2)
ax.spines['bottom'].set_position('zero')
ax.spines['bottom'].set_linewidth(2)
ax.xaxis.set_ticks_position('bottom')
ax.yaxis.set_ticks_position('left')
# Hide axis ticks
ax.set_xticks([])
ax.set_yticks([])
# Set visible bounds (x_min, x_max, y_min, y_max)
ax.axis([0, 2, -2, 0])
# Draw arrowhead markers
ax.plot(2, 0, ls="", marker=">", ms=10, color="k", clip_on=False)
ax.plot(0, -2, ls="", marker="v", ms=10, color="k", clip_on=False)

eps = 0.2
ax.plot([0, 1-eps], [-1+eps, -1+eps], 'r', label=r"$\mathcal{L}^{CLIP}$", lw=4)
ax.plot([1-eps, 2], [-1+eps, -2], 'r', lw=4)
ax.plot([0, 2], [0, -2], 'b-.', label=r"$\mathcal{L}^{CLP}$", lw=2)
ax.plot([0, 1-eps], [-1+eps, -1+eps], 'g*-', label=r"$\text{clip}(\cdot)D$", clip_on=False, zorder=3, lw=2, ms=10)
ax.plot([1-eps, 1+eps], [-1+eps, -1-eps], 'g*-', lw=2, ms=10)
ax.plot([1+eps, 2], [-1-eps, -1-eps], 'g*-', clip_on=False, lw=2, ms=10)
ax.plot([1-eps, 1-eps], [0, -1+eps], 'k--', lw=1.5)
ax.plot([1, 1], [0, -1], 'k--', lw=1.5)
ax.plot([1+eps, 1+eps], [0, -1-eps], 'k--', lw=1.5)

ax.text(1-eps-0.08, 0.03, r"$1-\varepsilon$")
ax.text(1-0.02, 0.03, r"$1$")
ax.text(1+eps-0.08, 0.03, r"$1+\varepsilon$")
ax.text(2-0.02, -0.12, r"$\xi$")
fig.suptitle("$D<0$")
fig.legend(loc="lower center")
fig.tight_layout()
plt.savefig("ppo_D_neg.png", dpi=300)
plt.show()
```
![PPO clip loss](/figures/computer/RL/PPO/PPO_clip_loss_fix.png)

### numpy

#### Randomization

1. `np.random.permutation(n)`: Generates a random permutation of `0, ..., n-1`.

### pandas

Files loaded by pandas have the type `pandas.core.frame.DataFrame` (commonly denoted `df`). Empty cells are represented as `None`/`NaN`. It is structured like a 2D array, except elements can be accessed through **indices** along two axes, rows and columns:
- **Row index**: numbered sequentially starting from `0` by default (typically integers);
- **Column index**: defaults to the column names from row 0 of the source table (typically strings).

**Copy vs. reference behavior**: Slicing a single row or single column returns a `pandas.core.series.Series`, which shares most of its API with `DataFrame` and behaves like a separate slice copy; slicing multiple rows and columns still returns a `DataFrame`, likewise behaving like a slice copy. Passing the `DataFrame` directly into a function, however, passes a reference to the original object.

#### Reading, Indexing, and Modifying Row/Column Labels

The examples below read `.csv` files; for Excel spreadsheets (`.xls` or `.xlsx`), simply replace `read_csv()` with `read_excel()`.
1. `df = pd.read_csv(path, header=0)`: Reads a `.csv` file from `path`. Setting `header=0` treats row 0 as column names; setting `header=None` assigns integer column indices by default and starts data from the very first row.

2. There are two ways to access elements:

- Look up by **row label** and **column label**, e.g., accessing row index `i` and column `col1`: `df.loc[i, col1]`.

- Look up by integer position (treating the table as a 2D array), e.g., accessing row `i` and column `j`: `df.iloc[i, j]`.

    Slicing works the same way as standard Python slicing—for instance, `df.iloc[:100]` selects the first 100 rows, and `df.iloc[50:100]` selects rows 50 through 99.

> Note: `iloc` is significantly faster than `loc`; prefer `iloc` when working with large tables.

3. Modifying rows and columns:

- Two ways to rename columns:
    1. Assign `df.columns = ['rename_col1', 'rename_col2', ...]` directly—typically used when renaming all columns at once.
    2. Use `df.rename(columns={'col1': 'rename_col1'})` with a dictionary mapping—typically used when renaming only a subset of columns.

- Setting the row index: `df.set_index('col')` sets column `'col'` as the new row index.

- Dropping rows or columns: `df.drop(['col1', 'col2', ...], axis=1)` drops columns `'col1', 'col2', ...`; `df.drop([index1, index2, ...], axis=0)` drops rows with indices `index1, index2, ...`. Passing `inplace=True` modifies the original DataFrame directly without needing reassignment.

You can check the row count with `len(df)`, get `(rows, cols)` with `df.shape`, and retrieve the list of column names conveniently with `list(df)`.

To convert a `DataFrame` directly into a NumPy array, use `df.values`.

> Keep in mind that if `df` contains strings, `df.values` will produce an object/string array, so you may need to cast the data types manually.

#### Inspecting Data Structure

1. `df.head(n=5)`: Displays the first `n` rows (defaults to 5).

2. `df.info()`: Displays summary information about the table, including column names, non-null counts per column, and data types.

3. `df.describe()`: Displays summary statistics for numeric columns, including count, mean, standard deviation, min/max values, and the 25%, 50%, and 75% quartiles.

4. `df['col1'].value_counts()`: Counts the occurrences of each unique value in column `col1` (commonly used for categorical/string columns).

5. `df.hist(bins=50, figsize=(18, 12))`: Plots a histogram for each numeric column as subplots via `matplotlib.pyplot`; call `plt.show()` to display them.

#### Data Visualization

Primarily uses [`df.plot`](https://pandas.pydata.org/pandas-docs/stable/reference/api/pandas.DataFrame.plot.html). Below is an example of scatter plotting:

1. `df.plot(kind='scatter', x='col1', y='col2', alpha=0.1, s=df['col3'], c=df['col4'], cmap='jet', colorbar=False, xlabel=, ylabel=)`: `kind='scatter'` selects a scatter plot with `col1` on the x-axis and `col2` on the y-axis; `alpha` sets point transparency; `s=df['col3']` controls point size; `c=df['col4']` controls point color using the `jet` colormap; `colorbar=False` hides the default colorbar; and remaining keyword arguments mirror standard `plt` parameters such as `xlabel`, `ylabel`, etc.

![Data visualization example](https://s1.ax1x.com/2022/12/29/pSpKzi6.png)

{% spoiler "Full Data Visualization Code" %}
```python
df.plot(kind='scatter', x='longitude', y='latitude', alpha=0.1, xlabel='经度', ylabel='纬度', figsize=(6, 6))
plt.show()  # Left plot

import matplotlib as mpl
ax = df.plot(kind='scatter', x='longitude', y='latitude', alpha=0.4,
        s=df['population']/100, label='人口数', figsize=(10, 7),
        c='median_house_value', cmap=plt.get_cmap('jet'), colorbar=False,
        xlabel='经度', ylabel='纬度')  # Avoid pandas' built-in colorbar due to a bug that hides the x-axis label
ax.figure.colorbar(plt.cm.ScalarMappable(  # Customize the colorbar appearance
    norm=mpl.colors.Normalize(vmin=df['median_house_value'].min(), vmax=df['median_house_value'].max()), cmap='jet'),  # Set color value range
    label='房价中位数', alpha=0.4)  # Match the colorbar label and transparency to the pandas scatter plot
plt.legend()
plt.show()  # Right plot
```
{% endspoiler %}

---

**Correlation Analysis**

1. Computing the correlation matrix: `df.corr()` returns the pairwise correlation coefficients between all numeric columns (see [Wikipedia on Correlation](https://en.wikipedia.org/wiki/Correlation)).

2. Plotting a scatter matrix: `scatter_matrix(df[attributes])`, where `attributes` is the list of column names to inspect, plots pairwise scatter plots across all selected columns to visualize their correlations.

![Scatter matrix](https://s1.ax1x.com/2022/12/30/pSpwBo8.png)

#### Data Processing

1. `df.reset_index(drop=False)`: Resets the row index sequentially starting from `0`. When `drop=False` (the default), the old index is kept as a new `'index'` column; when `drop=True`, it is discarded (this API is also handy for turning the index into a regular column).

2. `df.value_counts()`: Counts the frequency of each unique value/row.

3. `pd.cut(df['col1'], bins=[a1,a2,...,a9], labels=[1,2,...,8])`: Bins `df['col1']` into $8$ left-open, right-closed intervals `(a1, a2], (a2, a3], ..., (a8, a9]`, assigning label `i` to the `i`-th bin (by default, the interval range itself is used as the label).

4. `df.apply(function, args=(arg1, ...), **kwargs, axis=0)`: Passes slices of `df` into `function` for processing. If `function` accepts additional parameters, the slice is passed as the first argument, extra positional arguments without default values can be supplied via `args`, and keyword arguments with defaults can be passed directly into `apply` and forwarded to `function`. See the diagram below:

![Passing arguments to DataFrame.apply](https://s1.ax1x.com/2023/01/22/pSJtI3V.png)

> Note: Using `apply` to process rows is much faster than iterating over rows and slicing them one by one.

5. `df.groupby('col').apply(function)`: Groups rows of `df` sharing the same value in column `'col'` and passes each group into `function`. Useful when processing sequential or grouped records that share a common attribute.

6. `df.drop_duplicates()`: Removes duplicate rows, keeping only one copy of identical rows.

7. `df1.merge(df2, how='outer', on=['col1'])`: Performs an outer merge of `df1` and `df2` using `'col1'` as the join key (multiple key columns such as `['col1', 'col2']` are supported; defaults to the row index). With `how='outer'`, matching keys across both tables are merged while unmatched keys are filled with `NaN`/`None` (and duplicate keys expand accordingly); with `how='inner'`, only keys present in both tables are kept, and keys appearing in only one table are discarded.

8. `df.sort_values('col', ascending=True)`: Sorts the rows of `df` in ascending order by column `'col'` (pass `ascending=False` for descending order).

##### Data Cleaning

There are three standard options for handling missing features:

1. Drop rows containing missing values: `df.dropna(axis=0, subset=None)`, where `axis=0` drops along rows and `subset` optionally restricts checking to specific columns (by default, checks all columns and drops any row with missing values).

2. Drop columns containing missing values: `df.dropna(axis=1)`.

3. Fill missing values with a constant or statistic (e.g., 0, mean, or median): for example, filling with 0 via `df['col1'].fillna(0)`.

However, handling missing values manually like this can be inconvenient on new unseen data, since a different column might later contain missing values that were not handled during training. Using Scikit-Learn's `SimpleImputer` offers a much cleaner workflow—see the separate post [Scikit-Learn SimpleImputer Class](/posts/65380-en/).

### dask

`dask` is a library that enables efficient parallel computation on top of NumPy and pandas, widely used for processing very large files and chunked out-of-core tables.

Because Dask's API closely mirrors NumPy and pandas—simply swapping `np.array` for `dask.array` and `pd.DataFrame` for `dask.dataframe`—most operations look identical. The key difference is lazy evaluation: operations do not execute immediately, but instead build a deferred task graph (`dask.delayed`) that returns only the metadata/schema without computing concrete values until you explicitly call `.compute()` at the end.

Wrapping the computation with `dask.diagnostics.ProgressBar` displays a progress bar during execution:

```python
from dask.diagnostics import ProgressBar
with ProgressBar():
    out = delayed.compute()
```

#### DataFrame

Import the module with `import dask.dataframe as dd`. Once loaded into a `dask.dataframe`, subsequent processing is nearly identical to pandas—just append `.compute()` when you want the final result.

- Reading files: `ddf = dd.read_csv(file_path, dtype=None)`. Dask infers each column's data type from the initial sample; if a different type appears later in the file, it raises an error along with a suggested `dtype` mapping, which you can pass directly into the `dtype` argument.

- Converting from `pd.DataFrame`: `ddf = dd.from_pandas(df, npartitions=32)` converts `df` into a `dask.DataFrame` split into `npartitions` partitions.

- Saving files: `ddf.to_csv(save_path, single_file=True)`. Saving mirrors pandas as well, except by default Dask writes one file per partition; pass `single_file=True` to output a single combined file.

### cv2

#### Drawing a Sliding Window

```python
from skimage import transform
import cv2

im = cv2.imread(r'mini_fox.jpg')
downscale=1.5 # Downscale the Gaussian pyramid by a factor of 1.5
def sliding_window(im, window_size, step_size):
    for x in range(0, im.shape[0], step_size[0]):
        for y in range(0, im.shape[1], step_size[1]):
            yield x, y, im[x:x+window_size[0], y:y+window_size[1]]

# Gaussian pyramid
for i, im_scaled in enumerate(transform.pyramid_gaussian(im, downscale=downscale, channel_axis=-1)):
    # Sliding window
    for x, y, im_window in sliding_window(im_scaled, (30, 100), (30, 10)):
        if im_window.shape[0] != 30 or im_window.shape[1] != 100:
            continue
        clone = im_scaled.copy()  # Redraw on a fresh copy of the image
        cv2.rectangle(clone, (y, x), (y + 100, x + 30), (255,255,255), thickness=2)  # Draw the window rectangle
        cv2.imshow(f"Sliding Window {im_scaled.shape}", clone)  # Display the window
        cv2.waitKey(20)  # Control frame display duration
cv2.waitKey()
```
![Sliding window over a Gaussian pyramid](https://s1.ax1x.com/2022/12/07/zglsr8.png)

#### Saving MP4 Videos in Real Time
```python
import cv2
import subprocess
import numpy as np
from pathlib import Path

np.random.seed(42)
USE_MP4V = False

### Create video writer
fps = 30
width, height = 540, 360
if USE_MP4V:  # Smaller file size, but may corrupt frames if aborted mid-recording
    path_video = Path("./logs/test.mp4")
    writer = cv2.VideoWriter(str(path_video), cv2.VideoWriter_fourcc(*'mp4v'), fps=fps, frameSize=(width, height))
else:  # Slightly larger file size, but remains intact if aborted mid-recording
    path_video = Path("./logs/test.avi")
    writer = cv2.VideoWriter(str(path_video), cv2.VideoWriter_fourcc(*'XVID'), fps=fps, frameSize=(width, height))

duration_sec = 3
total_frames = duration_sec * fps
update_freq = 30
img = np.zeros((height, width, 3), dtype=np.uint8)
delta = np.ones((1, 1, 3), dtype=np.int32)
scale = 5

for i in range(total_frames):
    # Write image (RGB -> BGR)
    writer.write(img[..., ::-1])

    img = np.clip(img + delta * scale, 0, 255).astype(np.uint8)
    if i % update_freq == 0:
        delta = np.random.randint(-1, 2, size=(1, 1, 3), dtype=np.int32)

# Release writer
writer.release()

# Option: Use ffmpeg to compress video into mp4, for example: 202.8kB -> 7.3kB
subprocess.run(['ffmpeg', '-y', '-i', str(path_video), str(path_video.with_stem(path_video.stem+'_small').with_suffix('.mp4'))])
```
Generated output:
{%
    dplayer
    "url=/figures/essay/commands_functions/cv2_video_writer_demo.mp4"
    "loop=yes"  // loop playback
    "theme=#FADFA3"   // theme color
    "autoplay=true"  // autoplay
    "screenshot=true" // allow screenshot
    "hotkey=true" // enable hotkeys (e.g., press space to pause)
    "preload=auto" // preload: auto
    "volume=0.9"  // initial volume
    "playbackSpeed=1"// playback speed (1x; can also choose 1.5x, 2x, etc.)
    "lang=en"// language
    "mutex=true"// pause other players automatically when playing
%}


### Checking NVIDIA GPU Information

```bash
nvidia-smi  # Display GPU status and usage information
watch -n 1 nvidia-smi  # Refresh GPU usage every 1 second for continuous monitoring
```

### Scikit-Learn

See [Common Scikit-Learn Functions and Model Usage](/posts/65380-en/)

### TensorFlow

See [Common TensorFlow Functions and Model Patterns](/posts/48334-en/)

### JAX + Flax + Optax

See [JAX + Flax + Optax Study Notes](/posts/8349-en/), [Common APIs in JAX, Flax, and Optax](/posts/56847-en/)

### Using TensorBoard and W&B

See [JAX + Flax + Optax Study Notes - Visualizing Training with TensorBoard and W&B](/posts/8349-en/)

### FFmpeg

See [Common FFmpeg Commands](/posts/50944-en/)

### ADB & Waydroid

See [Common ADB & Waydroid Commands](/posts/65181-en/)

### Docker

See [Docker Installation and Common Commands](/posts/51856-en/)
