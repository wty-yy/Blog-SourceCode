---
title: Sharing Ubuntu Directories with Windows and Other Devices Over a LAN via Samba
hide: true
lang: en
math: true
abbrlink: 1858-en
date: 2024-02-13 23:08:46
index_img:
banner_img:
category:
 - Linux
tags:
---

Samba makes it straightforward to share directories on a Linux machine with other devices on the same network. On Ubuntu, the setup is very simple; you can also refer to the [official Ubuntu tutorial](https://ubuntu.com/tutorials/install-and-configure-samba#1-overview). This guide uses Ubuntu 22.04 LTS.

> For sharing folders from Windows using Samba, refer to: [Configuring Samba File Sharing on Windows 10 and Troubleshooting Access/Password Errors (in Chinese)](https://www.51cto.com/article/658846.html)

### Installing Samba
```shell
sudo apt update  # Update package lists
sudo apt install samba  # Install Samba
```

### Creating a Samba Shared Directory

You can create the shared folder anywhere. Here, I created a folder named `Share` under my home directory (username `wty`):
```shell
mkdir /home/wty/Share
```

Next, edit the Samba configuration file at `/etc/samba/smb.conf` using your preferred editor (`vim`, `gedit`, `nano`, etc.):
```shell
sudo vim /etc/samba/smb.conf  # Or replace vim with gedit/nano
```

Append the following configuration block to the bottom of the file:
```conf
[sambashare]  # Network share name visible on other devices; opening it navigates to the directory specified by path
    comment = Samba on Ubuntu  # Description of the shared directory
    path = /home/wty/Share  # Path to the directory to share
    read only = no  # Grant write permissions to the shared directory
    browsable = yes  # List this share in Ubuntu's file manager
```

Save the file and restart the Samba service:
```shell
sudo service smbd restart
```

**Be sure to allow Samba through Ubuntu's firewall**, otherwise other devices will not be able to connect:
```shell
sudo ufw allow samba
```

### Adding a User

Because Samba uses its own password database separate from Ubuntu system passwords, you need to set a Samba password for your Ubuntu user (assuming the Ubuntu username is `wty`):
```shell
sudo smbpasswd -a wty  # wty is the Ubuntu username (can also be root)
```
> The username added to Samba must already exist as an Ubuntu system user, otherwise it cannot be saved.

Enter and confirm the password when prompted to finish creating the Samba user.

### Connecting to Samba

First, run `ip addr` to find the IPv4 address of your active network interface (as shown below, the local IP address here is `192.168.3.10`):
![Finding the IPv4 address with ip addr](/figures/computer/Linux/Ubuntu_samba/ip_addr.png)

#### Connecting via the Windows GUI
In Windows File Explorer, type `\\<IP-address>` into the address bar and press Enter. A login prompt will appear—enter the Samba username and password you created earlier to connect:
![Connecting to Samba from Windows File Explorer](/figures/computer/Linux/Ubuntu_samba/Windows_connect_Samba.png)

#### Connecting via the Ubuntu GUI
On Ubuntu 22.04, you can connect directly from the built-in file manager, which works reliably:

Open the file manager, click `Other Locations` in the left sidebar, and enter the server address at the bottom right. For Samba, prefix your IP address with `smb://`, as shown below:
![Connecting to Samba from the Ubuntu file manager](/figures/computer/Linux/Ubuntu_samba/Ubuntu_connect_Samba.png)
Click `Connect`, open the shared folder you configured, and enter your Samba username and password to access it:
![Signing in with the Samba username and password](/figures/computer/Linux/Ubuntu_samba/Ubuntu_connect_Samba2.png)

#### Connecting via the Linux Command Line

You can connect from a terminal using `smbclient` with the syntax `smbclient //<IPv4-address>/<share-name>`. For example, with `ip=192.168.3.10` and `share=sambashare`, run:
```shell
sudo apt install smbclient
smbclient //192.168.3.10/sambashare
```
Enter your Samba password to log in. Once connected, run `ls` to list files and `help` to view available commands (the command set is relatively basic compared to using a GUI file manager).
