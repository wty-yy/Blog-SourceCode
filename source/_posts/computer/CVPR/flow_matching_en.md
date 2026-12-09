---
title: Flow Matching Principles and Demos
hide: true
lang: en
math: true
abbrlink: 303-en
date: 2026-03-16 10:16:10
index_img:
banner_img:
category:
 - CVPR
tags:
---

> Reference paper: [1. Flow Matching for Generative Modeling - 2022](https://arxiv.org/abs/2210.02747)

# Principles of Flow Matching

Flow Matching is a well-known framework for generative modeling, alongside other families such as VAEs, GANs, and Diffusion models (DDPM). Its key advantage lies in high efficiency during both training and sampling. Drawing on Paper [1](https://arxiv.org/abs/2210.02747), this post derives the theory from scratch and concludes with two demos to test the algorithm.

## What Problem Do Generative Models Solve?

Consider a dataset $\mathcal{D}\subset\mathbb{R}^d$, where $d$ denotes the dimensionality of each sample $x\in\mathcal{D}$. For example:

- For a 1080p three-channel image, the dimensionality is $d=1920\times 1080\times 3$.
- For robot control, it is the total number of controllable actuators, $d=n_{dof}$.
- A set of points sampled from the uniform distribution $\mathcal{U}[0,1]$ has $d=1$.
- A set of points sampled from a $d$-dimensional normal distribution $\mathcal{N}(\mu,\Sigma)$.

Our goal is to find the underlying distribution followed by the data in $\mathcal{D}$—called the **true distribution** $P_1$—so that we can sample directly from it to generate new samples $x\sim P_1$.

The various generative models mentioned above adopt different strategies to approximate this distribution. Flow Matching provides an algorithm that transports a noise distribution (the standard normal distribution) to the target distribution, grounded in elegant and insightful mathematical and physical principles.

## Preliminary Definitions

Let $\mathcal{D}\subset\mathbb{R}^d$ be the dataset, with data points denoted by $x_1\in\mathcal{D}$, where $d$ is the data dimensionality and $x_1$ follows the true distribution $P_1$. We aim to approximate this true distribution through training.

To tackle this problem intuitively, can we apply tiny displacements to the noise distribution step by step so that it gradually evolves into the true distribution? Below, we refer to data points in machine learning as "particles" to align with physics terminology and build intuition. Specifically:

**Definition 1 (Probability Density Path)**: A time-dependent probability density function $p_t(x):=p(t,x): [0,1]\times \mathbb{R}^d\to\mathbb{R}$ for $t\in[0,1]$ is called a probability density path.

**Definition 2 (Flow)**: $\phi_t(x):=\phi(t,x):[0,1]\times\mathbb{R}^d\to\mathbb{R}^d$ denotes the position to which particle $x$ has moved at time $t$.

**Definition 3 (Time-Dependent Vector Field, VF)**: $u_t(x):=u(t,x):[0,1]\times\mathbb{R}^d\to\mathbb{R}^d$ denotes the velocity (direction of motion) of particle $x$ at time $t$.

Clearly, the flow represents the spatial position of a particle, while the time-dependent vector field represents its velocity. The two satisfy the following differential/integral relationship:

$$
\frac{\mathrm{d}}{\mathrm{d} t}\phi_t(x) = u_t(\phi_t(x))
$$

Mathematically, this map is called a diffeomorphism—it is continuously differentiable and invertible, i.e., a smooth one-to-one correspondence.

We can also observe that the flow $\phi_t$ describes the position of every particle at every moment in time. Therefore, given the initial distribution $p_0$ and the flow $\phi_t$, the probability density $p_t$ of particles at time $t$ is given by $p_t=[\phi_t]_{*}p_0$. Mathematically, $[\cdot]_{*}$ is called the **push-forward operator** (see Eq. 4 of the paper for its explicit expression).

We can fix an initial random distribution $p_0$ (the standard normal distribution) and transport it via some flow $\phi_t$ to the target distribution $p_1$. The problem thus reduces to finding $\phi_t$. Since flows and time-dependent vector fields are in one-to-one correspondence, solving for $u_t$ becomes our ultimate objective.

**Definition 4 (Flow Matching, FM)**: Given a neural network parameterized function $v_t(x;\theta):[0,1]\times\mathbb{R}^d\to\mathbb{R}^d$, we aim to minimize the objective
$$
\mathcal{L}_{\text{FM}}(\theta):=\mathbb{E}_{t,p_t(x)}||v_t(x;\theta)-u_t(x)||^2 \tag{1}
$$
where $t\sim\mathcal{U}[0,1]$ is uniformly distributed and $x\sim p_t(x)$. This is called the Flow Matching objective.

P.S. Although this objective actually approximates a vector field, it is called *Flow* Matching—likely because recovering the flow is the ultimate goal, and the vector field serves as its equivalent proxy.

The key contribution of the paper is reformulating FM into a tractable Conditional Flow Matching (CFM) objective, which we detail below.

## Two Core Theorems of Conditional Flow Matching

Directly solving for $u_t$ is intractable, so can we instead obtain it by marginalizing (integrating) over a conditional distribution? This leads to the following theorem.

### Theorem 1 (Marginalizing Conditional Probability Paths)
Let $x_1\in\mathcal{D}$, and suppose the conditional probability path $p_t(x|x_1)$ is generated by a conditional vector field $u_t(x|x_1)$. For the true distribution $q(x_1)$, the marginal vector field can be obtained via marginalization:

$$
u_t(x) = \int u_t(x|x_1)\frac{p_t(x|x_1)q(x_1)}{p_t(x)}\mathrm{d}x_1
$$

**Proof**: We rely on two fundamental identities:
$$
\begin{aligned}
\text{Law of total probability}\quad p_t(x)=\int p_t(x|x_1)q(x_1)\mathrm{d}x_1 \\
\text{Continuity equation}\quad \frac{\partial p_t(x)}{\partial t} = -\text{div}(u_t(x)p_t(x))
\end{aligned}
$$
The continuity equation is a foundational identity in fluid mechanics that relates the vector field (flow velocity) $u_t$ and the probability path (fluid density) $p_t$. Here $u_tp_t$ represents the probability flux (mass flux, i.e., probability mass flowing across a unit cross-section), and the equation states that **the local rate of change in density equals the net difference between incoming and outgoing flux**.

$$
\begin{aligned}
-\text{div}(u_t(x)p_t(x))\xlongequal{\text{Continuity eq.}}\frac{\partial}{\partial t}p_t(x)\xlongequal{\text{Total prob.}}&\ \int\frac{\partial}{\partial t}p_t(x|x_1)q(x_1)\mathrm{d}x_1\\
\xlongequal{\text{Continuity eq.}}&\ \int-\text{div}(u_t(x|x_1)p_t(x|x_1))q(x_1)\mathrm{d}x_1\\
=&\ -\text{div}\int u_t(x|x_1)p_t(x|x_1)q(x_1)\mathrm{d}x_1\\
\end{aligned}
$$

Therefore, under standard regularity assumptions, we may take
$$
u_t(x)p_t(x)=\int u_t(x|x_1)p_t(x|x_1)q(x_1)\mathrm{d}x_1
$$
Dividing both sides by $p_t(x)$ yields the result.

**QED**

### Theorem 2 (FM and CFM Share Identical Gradients with Respect to Network Parameters)

Let $q(x_1)$ be the true distribution and $x_1\sim q$ be real data. The Conditional Flow Matching (CFM) objective is defined as

$$
\mathcal{L}_{\text{CFM}}(\theta):=\mathbb{E}_{t,q(x_1),p_t(x|x_1)}||v_t(x;\theta)-u_t(x|x_1)||^2 \tag{2}
$$

Equations (1) and (2) satisfy $\nabla\mathcal{L}_{\text{FM}}(\theta)=\nabla\mathcal{L}_{\text{CFM}}(\theta)$—that is, their derivatives with respect to $\theta$ are identical, making the two objectives equivalent when optimizing $v_t(x;\theta)$ via gradient descent.

**Proof**:
Since $||a-b||^2=||a||^2-2\langle a,b\rangle+||b||^2$, we have
$$
\begin{aligned}
||v_t(x)-u_t(x)||^2=&\ ||v_t||^2-2\langle v_t,u_t\rangle + ||u_t||^2\\
||v_t(x)-u_t(x|x_1)||^2=&\ ||v_t||^2-2\langle v_t,u_t(x|x_1)\rangle + ||u_t(x|x_1)||^2
\end{aligned}
$$
Because we will ultimately differentiate with respect to $\theta$, only terms depending on $\theta$—the first two terms—need to be considered. It suffices to prove that each is equal in expectation:

First term:
$$
\begin{aligned}
\mathbb{E}_{t,p_t(x)}||v_t(x)||^2=&\ \int ||v_t(x)||^2p_t(x)\mathrm{d}x=\int ||v_t(x)||^2\left(\int p_t(x|x_1)q(x_1)\mathrm{d}x_1\right)\mathrm{d}x\\
\xlongequal{\text{Fubini's theorem}}&\ \iint||v_t(x)||^2p_t(x|x_1)q(x_1)\mathrm{d}x_1\mathrm{d}x\\
=&\ \mathbb{E}_{t,q(x_1),p_t(x|x_1)}||v_t(x)||^2
\end{aligned}
$$

Second term:
$$
\begin{aligned}
\mathbb{E}_{t,p_t(x)}\langle v_t(x),u_t(x)\rangle=&\ \int\langle v_t(x),u_t(x)\rangle p_t(x)\mathrm{d}x\\
\xlongequal{\text{Theorem 1}}&\ \int\left\langle v_t(x),\int u_t(x|x_1)\frac{p_t(x|x_1)q(x_1)}{p_t(x)}\mathrm{d}x_1\right\rangle p_t(x)\mathrm{d}x\\
=&\ \int\left\langle v_t(x),\int u_t(x|x_1)p_t(x|x_1)q(x_1)\mathrm{d}x_1\right\rangle \mathrm{d}x\\
\xlongequal{\text{Fubini's theorem}}&\ \iint \langle v_t(x),u_t(x|x_1)\rangle p_t(x|x_1)q(x_1)\mathrm{d}x_1\mathrm{d}x\\
=&\ \mathbb{E}_{t,q(x_1),p_t(x|x_1)}\langle v_t(x),u_t(x|x_1) \rangle
\end{aligned}
$$

In summary, $\mathcal{L}_{\text{FM}}(\theta)=\mathcal{L}_{\text{CFM}}(\theta)+C$ (where $C$ is independent of $\theta$), and therefore $\nabla_{\theta}\mathcal{L}_{\text{FM}}=\nabla_{\theta}\mathcal{L}_{\text{CFM}}$.

**QED**

## How Does Training Work?

Now that we have proved the central result—Theorem 2 for Conditional Flow Matching—how do we use it for training? Given a randomly sampled data point $x_1$ from the dataset, although the marginal target vector field $u_t$ is hard to obtain, the conditional vector field $u_t(x|x_1)$ can indeed be constructed directly. This construction only requires linearly interpolating between two boundary conditions, which the paper calls the Optimal Transport (OT) interpolant, based on the distributions at the two endpoints:

- At $t=0$, $p_0(z)\sim\mathcal{N}(0,I)$ (the standard normal distribution).
- At $t=1$, $p_1(x|x_1)=\mathcal{N}(x_1,\varepsilon I)$ (a normal distribution with mean $x_1$ and covariance $\varepsilon I$, where $\varepsilon\approx 0$).

This lets us easily construct the OT path—also called the conditional flow—via linear interpolation:
$$
\psi_{t}(z) = (1-(1-\varepsilon)t)z+tx_1,\quad \text{where}\ z\sim\mathcal{N}(0,I) \tag{3}
$$

Since the flow and the vector field are related by differentiation, the conditional vector field is
$$
u_t(x|x_1) = \frac{\mathrm{d}}{\mathrm{d}t}\psi_t(z) = x_1 - (1-\varepsilon)z \tag{4}
$$

where $x = \psi_{t}(z)$. From Eq. (3), $x = (1-(1-\varepsilon)t)z+tx_1\Rightarrow z = \dfrac{x-tx_1}{1-(1-\varepsilon)t}$. Substituting this into Eq. (4) yields

$$
u_t(x|x_1) = x_1-(1-\varepsilon)\frac{x-tx_1}{1-(1-\varepsilon)t} = \frac{x_1-(1-\varepsilon)x}{1-(1-\varepsilon)t}
$$

Substituting $x=\psi_t(z)$ and Eq. (4) into the CFM loss in Eq. (2) yields the minimization objective for training our neural network:
$$
\begin{aligned}
\mathcal{L}_{\text{CFM}} =&\ \mathbb{E}_{t,q(x_1),p_t(x|x_1)}||v_t(x;\theta)-u_t(x|x_1)||^2\\
=&\ \mathbb{E}_{t,q(x_1),p_t(x|x_1)}||v_t(\phi_t(z);\theta)-(x_1-(1-\varepsilon)z)||^2
\end{aligned}
$$

In practice, during training we randomly draw a mini-batch of samples $x_1$ from the training set, sample time $t\sim\mathcal{U}[0,1]$ from a uniform distribution, plug them into $\mathcal{L}_{\text{CFM}}$, and compute gradients to update the model.

The architecture for $v_t(x;\theta)$ can be chosen according to the task: an MLP (for simple distributions), a UNet+ResNet (for image generation), or a Transformer (for complex domains and robot control, such as OmniXtreme).

## How Does Inference Work?

Our goal is to transport samples from $p_0 \to p_1$, guided at each time $t$ by the vector field $u_t(x)$. The simplest approach is to choose a fixed time step $\Delta t$ and advance by that step size at each iteration—known as the [Euler method](https://en.wikipedia.org/wiki/Euler_method):
$$
x_{t+\Delta t}=x_t+v_t(x_t)\cdot \Delta t,\quad x_0\sim\mathcal{N}(0,I)
$$

This is an ODE solver—essentially a method for numerical integration. However, the Euler method is rather crude and inaccurate. In the paper, the authors use the [Dormand-Prince method (dopri5, a 5th-order approximation method)](https://en.wikipedia.org/wiki/Dormand%E2%80%93Prince_method), an adaptive improvement over the [Runge-Kutta method (RK4, a 4th-order approximation method)](https://en.wikipedia.org/wiki/Runge%E2%80%93Kutta_methods). It automatically adjusts the step size $\Delta t$—increasing $\Delta t$ when the gradient is small—thereby speeding up generation while achieving higher accuracy than the Euler method.

# Examples
In the examples below, we use the simple Euler method with uniform step sizes—given $n$ integration steps, the step size is $\Delta t=1/n$—to illustrate how generation quality varies with different numbers of steps.

Required packages: PyTorch and matplotlib, with any Python version (preferably 3.8 or above).

> All code was generated with Gemini 3.1 Pro and debugged locally; training was performed on an RTX 4080 GPU.

## 2D Checkerboard Distribution

Let $d=2$. Our target distribution is a uniform checkerboard of unit-length squares on $[-2,2]^2$, as shown on the left below.
| Target Distribution | Generated Distribution |
|-|-|
|![target distribution](/figures/computer/CVPR/flow_matching/target_data.png)|![generation](/figures/computer/CVPR/flow_matching/generated_samples.png)|

The model is a 5-layer MLP with 512 hidden units per layer, trained in 50 seconds. The complete code is below.

{% spoiler "Full Code for 2D Checkerboard Demo" %}
```python
import time
import torch
import torch.nn as nn
from tqdm import tqdm
import matplotlib.pyplot as plt

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class MinimalVectorFieldNet(nn.Module):
    def __init__(self, dim=2):
        super().__init__()
        hidden_dim = 512
        # 网络输入维度是 dim + 1 (空间维度 + 时间维度 t)
        self.net = nn.Sequential(
            nn.Linear(dim + 1, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, dim) # 输出维度与 x 一致，代表各维度的移动速度
        )

    def forward(self, x, t):
        # 确保时间 t 的 shape 正确，并与空间特征拼接
        t_expand = t.view(-1, 1).expand(-1, 1) if t.dim() == 1 else t
        xt = torch.cat([x, t_expand], dim=-1)
        return self.net(xt)

def train_step(model, optimizer, x1, sigma_min=1e-5):
    """
    x1: 真实的批量数据 (比如你从 DataLoader 里抽出来的真实猫狗图)
    """
    batch_size = x1.shape[0]

    # a. 采样起点：抽取纯高斯白噪声 x0
    x0 = torch.randn_like(x1)

    # b. 随机抽取连续时间：从 U[0, 1] 均匀分布采样 t [cite: 41, 59]
    t = torch.rand(batch_size, 1, device=x1.device)

    # c. 根据 OT 直线方程，计算粒子在时刻 t 的精确位置 x_t (论文 Eq. 22) 
    # ψ_t(x0) = (1 - (1 - sigma_min)*t)*x0 + t*x1
    xt = (1 - (1 - sigma_min) * t) * x0 + t * x1

    # d. 论文的工程魔法：回归目标 (论文 Eq. 23) 
    # 注意！论文里代换完后，目标速度不再依赖 t 作分母，直接变成了常数速度！
    target_u = x1 - (1 - sigma_min) * x0

    # e. 让神经网络预测当前位置 xt 应该往哪流
    pred_v = model(xt, t)

    # f. 极其朴素的均方误差 (MSE) 损失
    loss = torch.mean((pred_v - target_u) ** 2)

    # 反向传播更新
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

    return loss.item()

def generate_euler(model, num_steps=20, dim=2, num_samples=1, ax=None):
    """
    因为 OT 路径极其平滑且接近直线，即便不使用复杂的龙格-库塔 dopri5，
    直接用欧拉法且步数(NFE)设得很小，也能得到不错的结果 [cite: 153, 154]。
    """
    model.eval()
    with torch.no_grad():
        # 起点：随机纯噪声
        x = torch.randn(num_samples, dim).to(device)
        
        # 确定固定的步长 dt
        dt = 1.0 / (num_steps + 1e-9)
        t = torch.tensor([0.0]).repeat(num_samples, 1).to(device)  # 从 t=0 开始

        bar = tqdm(range(num_steps), desc="Generating Samples")
        for _ in bar:
            # 1. 问神经网络：我现在在 x，时间是 t，该往哪走？速度是多少？
            v = model(x, t)
            
            # 2. 闭着眼睛往前莽一个 dt 的距离 (Euler step)
            x = x + v * dt 
            
            # 3. 时间流逝
            t = t + dt
            
    display_data(x, fname=f"n_steps={num_steps}.png", ax=ax)
    # 最终到达 t=1，此时的 x 就是生成的样本！
    return x


def generate_checkerboard_data(n_samples=10000):
    """
    生成一个二维的马赛克/棋盘格数据。
    为了与标准正态分布的噪声先验更好地匹配，我们让数据分布在 [-2, 2] 左右。
    """
    # 1. 在一个较大的范围内均匀撒点 (这里取 [-2, 2])
    x1 = torch.rand(n_samples * 4, 2) * 4 - 2 
    x1 = x1.to(device)
    
    # 2. 判断点属于哪个方块区域 (向下取整)
    x_int = torch.floor(x1[:, 0])
    y_int = torch.floor(x1[:, 1])
    
    # 3. 利用奇偶性的“异或”逻辑，只保留间隔的方块（形成马赛克）
    mask = (x_int % 2) == (y_int % 2)
    data = x1[mask]
    
    # 取所需数量的样本
    data = data[:n_samples]
    
    # # 可选：给点加一点点极小的微小噪声，防止数据绝对离散化（流模型更喜欢连续空间）
    # data += torch.randn_like(data) * 0.05
    
    return data

def display_data(target_data, fname="data.png", ax=None):
    use_ax = ax is not None
    if ax is None:
        plt.figure(figsize=(5, 5))
        ax = plt.gca()
    td = target_data.cpu().numpy()
    ax.scatter(td[:, 0], td[:, 1], s=2, alpha=0.5, color='blue')
    ax.set_title(f"Distribution {fname.split('.')[0]}")
    ax.set_xlim(-2, 2)
    ax.set_ylim(-2, 2)
    ax.grid(True)
    if not use_ax:
        plt.tight_layout()
        print("HI")
        plt.savefig(fname, dpi=100)
        plt.close()

def train():
    bar = tqdm(range(num_epochs), desc="Training")
    # --- 训练模型 ---
    for epoch in bar:
        random_indices = torch.randperm(target_data.size(0))
        mean_loss = 0.0
        for i in range(0, target_data.size(0), batch_size):
            batch_indices = random_indices[i:i+batch_size]
            x1_batch = target_data[batch_indices]
            loss = train_step(model, optimizer, x1_batch)
            mean_loss += loss * x1_batch.size(0)
        mean_loss /= target_data.size(0)
        # if (epoch + 1) % 10 == 0:
        bar.set_postfix({"Loss": f"{mean_loss:.4f}"})
        epoches.append(epoch + 1)
        losses.append(mean_loss)
    name = f"net_{int(time.strftime('%Y%m%d_%H%M%S'))}.pth"
    static_dict = {f"{k}": v.detach().cpu() for k, v in model.state_dict().items()}
    torch.save(static_dict, name)

    plt.plot(epoches, losses, marker='o')
    plt.xlabel("Epoch")
    plt.ylabel("Loss")
    plt.title("Training Loss")
    plt.savefig("training_loss.png", dpi=100)
    plt.close()
    return name

# --- 测试数据长什么样 ---
if __name__ == "__main__":
    num_epochs = 500
    num_smaples = int(5e4)
    target_data = generate_checkerboard_data(num_smaples)
    display_data(target_data, fname="target_data.png")

    model = MinimalVectorFieldNet(dim=2).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
    batch_size = 512
    epoches, losses = [], []
    model_name = train()

    # --- 生成样本 ---
    # model.load_state_dict(torch.load("checkerboard/net_20260315162833.pth", map_location=device, weights_only=True))  # 替换成你训练好的模型文件名
    model.load_state_dict(torch.load(model_name, map_location=device, weights_only=True))  # 替换成你训练好的模型文件名
    num_steps_list = [0,1,2,3,4,5,10,50,100,300]
    fig, axs = plt.subplots(2, 5, figsize=(20, 8))

    for num_steps in num_steps_list:
        i, j = divmod(num_steps_list.index(num_steps), 5)
        generate_euler(model, num_steps=num_steps, num_samples=num_smaples, ax=axs[i][j])
    plt.tight_layout()
    plt.savefig("generated_samples.png", dpi=100)
    plt.close()

```
{% endspoiler %}

## MNIST Handwritten Digit Generation

Before training this demo, make sure PyTorch has GPU acceleration enabled, otherwise it will be too slow. Training took 21 minutes using a UNet+ResNet architecture. The generated results are shown below:

|step0|step1|step2|step3|step4|
|-|-|-|-|-|
|![step0](/figures/computer/CVPR/flow_matching/mnist_cond_gen_0_steps.png)|![step1](/figures/computer/CVPR/flow_matching/mnist_cond_gen_1_steps.png)|![step2](/figures/computer/CVPR/flow_matching/mnist_cond_gen_2_steps.png)|![step3](/figures/computer/CVPR/flow_matching/mnist_cond_gen_3_steps.png)|![step4](/figures/computer/CVPR/flow_matching/mnist_cond_gen_4_steps.png)|

|step10|step100|step300|step1000|
|-|-|-|-|
|![step10](/figures/computer/CVPR/flow_matching/mnist_cond_gen_10_steps.png)|![step100](/figures/computer/CVPR/flow_matching/mnist_cond_gen_100_steps.png)|![step300](/figures/computer/CVPR/flow_matching/mnist_cond_gen_300_steps.png)|![step1000](/figures/computer/CVPR/flow_matching/mnist_cond_gen_1000_steps.png)|

{% spoiler "Full Code for MNIST Handwritten Digit Generation" %}
```python
import time
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from torchvision.utils import make_grid

from tqdm import tqdm
import matplotlib.pyplot as plt

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

class ResBlock(nn.Module):
    """标准的残差块，带有 GroupNorm，对图像生成极其重要"""
    def __init__(self, in_ch, out_ch, time_emb_dim):
        super().__init__()
        self.conv1 = nn.Sequential(
            nn.GroupNorm(8, in_ch), # 使用 GroupNorm 稳定特征
            nn.SiLU(),
            nn.Conv2d(in_ch, out_ch, 3, padding=1)
        )
        
        # 将时间特征投影到这个层的通道数
        self.time_proj = nn.Sequential(
            nn.SiLU(),
            nn.Linear(time_emb_dim, out_ch)
        )
        
        self.conv2 = nn.Sequential(
            nn.GroupNorm(8, out_ch),
            nn.SiLU(),
            nn.Conv2d(out_ch, out_ch, 3, padding=1)
        )
        
        # 如果输入输出通道不同，需要一个 1x1 卷积对齐残差
        self.shortcut = nn.Conv2d(in_ch, out_ch, 1) if in_ch != out_ch else nn.Identity()

    def forward(self, x, t_emb):
        h = self.conv1(x)
        # 将投影后的时间特征加到特征图上
        h = h + self.time_proj(t_emb)[..., None, None]
        h = self.conv2(h)
        return h + self.shortcut(x)

class UNet(nn.Module):
    def __init__(self, in_channels=1, num_classes=10):
        super().__init__()
        time_dim = 128
        
        # 时间嵌入
        self.time_embed = nn.Sequential(
            nn.Linear(1, time_dim),
            nn.SiLU(),
            nn.Linear(time_dim, time_dim)
        )
        
        # 标签嵌入
        self.label_embed = nn.Sequential(
            nn.Linear(num_classes, time_dim),
            nn.SiLU(),
            nn.Linear(time_dim, time_dim)
        )
        
        # 输入投影 (1 -> 32)
        self.init_conv = nn.Conv2d(in_channels, 32, 3, padding=1)
        
        # 下采样模块 (加入了 ResBlock)
        self.down1 = ResBlock(32, 64, time_dim)
        self.pool1 = nn.MaxPool2d(2) # 28 -> 14
        
        self.down2 = ResBlock(64, 128, time_dim)
        self.pool2 = nn.MaxPool2d(2) # 14 -> 7
        
        # 瓶颈层
        self.bot1 = ResBlock(128, 128, time_dim)
        self.bot2 = ResBlock(128, 128, time_dim)
        
        # 上采样模块 (拼接 Skip Connection 后，通道数翻倍)
        self.up1 = nn.Upsample(scale_factor=2, mode='nearest')
        self.up_res1 = ResBlock(128 + 128, 64, time_dim) # 7 -> 14
        
        self.up2 = nn.Upsample(scale_factor=2, mode='nearest')
        self.up_res2 = ResBlock(64 + 64, 32, time_dim)   # 14 -> 28
        
        # 输出投影 (32 -> 1)
        self.out = nn.Sequential(
            nn.GroupNorm(8, 32),
            nn.SiLU(),
            nn.Conv2d(32, in_channels, 3, padding=1)
        )

    def forward(self, x, t, y=None):
        t_expand = t.view(-1, 1)
        emb = self.time_embed(t_expand)
        
        if y is not None:
            emb = emb + self.label_embed(y)
            
        # 注意：现在 ResBlock 会自己处理 emb 的空间维度扩展，所以不需要 [..., None, None] 了
            
        x0 = self.init_conv(x)
        
        d1 = self.down1(x0, emb)
        p1 = self.pool1(d1)
        
        d2 = self.down2(p1, emb)
        p2 = self.pool2(d2)
        
        b = self.bot1(p2, emb)
        b = self.bot2(b, emb)
        
        u1 = self.up1(b)
        c1 = torch.cat([u1, d2], dim=1) # 拼接
        u1 = self.up_res1(c1, emb)
        
        u2 = self.up2(u1)
        c2 = torch.cat([u2, d1], dim=1) # 拼接
        u2 = self.up_res2(c2, emb)
        
        return self.out(u2)

def train_step(model, optimizer, x1, y1, sigma_min=1e-5):
    batch_size = x1.shape[0]
    x0 = torch.randn_like(x1)
    
    t = torch.rand(batch_size, 1, device=x1.device)
    t_math = t.view(batch_size, 1, 1, 1)
    
    xt = (1 - (1 - sigma_min) * t_math) * x0 + t_math * x1
    target_u = x1 - (1 - sigma_min) * x0
    
    # === 修改：前向传播时传入标签 y1 ===
    pred_v = model(xt, t, y1)
    
    loss = torch.mean((pred_v - target_u) ** 2)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    return loss.item()

# 推理生成
def generate_euler(model, num_steps=20, num_samples=100):
    model.eval()
    with torch.no_grad():
        x = torch.randn(num_samples, 1, 28, 28).to(device)
        dt = 1.0 / (num_steps + 1e-9)
        t = torch.tensor([0.0]).repeat(num_samples, 1).to(device)
        
        # === 新增：生成我们想要的标签 (0到9，每个数字重复10次) ===
        # 这样生成的图片就会是完美的 10x10 矩阵，第一行全是0，第二行全是1...
        labels = torch.arange(10).repeat_interleave(10).to(device)
        y_onehot = F.one_hot(labels, num_classes=10).float()

        bar = tqdm(range(num_steps), desc=f"Generating {num_steps} Steps")
        for _ in bar:
            # === 传入指定条件的 y_onehot ===
            v = model(x, t, y_onehot)
            x = x + v * dt 
            t = t + dt
            
    # 注意把这里改为 nrow=10 配合我们的数据排列
    display_images(x, fname=f"mnist_cond_gen_{num_steps}_steps.png", nrow=10, nstep=num_steps)
    return x

# 记得把 display_images 的参数加上 nrow=10
def display_images(images, fname="images.png", nrow=8, nstep=0):
    images = (images + 1) / 2.0
    images = torch.clamp(images, 0, 1) 
    
    grid = make_grid(images, nrow=nrow)
    
    plt.figure(figsize=(8, 8))
    # PyTorch 的图片通道在前面，matplotlib 需要通道在后面，所以用 permute 调换
    plt.imshow(grid.permute(1, 2, 0).cpu().numpy(), cmap='gray')
    plt.title(f"Generated MNIST (Steps: {nstep})")
    plt.axis('off')
    plt.tight_layout()
    plt.savefig(fname, dpi=150)
    plt.close()

def train(model, optimizer, dataloader, num_epochs):
    bar = tqdm(range(num_epochs), desc="Training")
    epoches, losses = [], []
    
    for epoch in bar:
        mean_loss = 0.0
        # 3. 数据集迭代：直接从 DataLoader 取真实的图片
        for images, labels in dataloader:
            x1_batch = images.to(device)
            # === 新增：把数字标量转成 10维 One-Hot 向量 ===
            y1_batch = F.one_hot(labels, num_classes=10).float().to(device)
            
            # 传入 y1_batch
            loss = train_step(model, optimizer, x1_batch, y1_batch)
            mean_loss += loss * x1_batch.size(0)
            
        mean_loss /= len(dataloader.dataset)
        bar.set_postfix({"Loss": f"{mean_loss:.4f}"})
        epoches.append(epoch + 1)
        losses.append(mean_loss)
        
    name = f"mnist_fm_net_{int(time.strftime('%Y%m%d_%H%M%S'))}.pth"
    torch.save(model.state_dict(), name)

    plt.plot(epoches, losses, marker='o')
    plt.xlabel("Epoch")
    plt.ylabel("Loss")
    plt.title("MNIST Training Loss")
    plt.savefig("mnist_training_loss.png", dpi=100)
    plt.close()
    return name

if __name__ == "__main__":
    # 配置参数
    num_epochs = 100  # MNIST比较简单，50个Epoch就能出像样的结果
    batch_size = 512
    dim = 28 * 28  # 784

    # 4. 下载并预处理 MNIST 数据集
    transform = transforms.Compose([
        transforms.ToTensor(), # 把像素变到 [0, 1]
        transforms.Normalize((0.5,), (0.5,)) # 把 [0, 1] 平移缩放到了我们需要的 [-1, 1]
    ])
    
    # 会自动在当前目录下建一个 'data' 文件夹下载数据
    dataset = datasets.MNIST(root='./data', train=True, download=True, transform=transform)
    dataloader = DataLoader(dataset, batch_size=batch_size, shuffle=True, drop_last=True)

    # 初始化网络和优化器
    model = UNet(in_channels=1).to(device)
    optimizer = torch.optim.Adam(model.parameters(), lr=5e-4)

    # 训练模型
    print("Starting Training on MNIST...")
    model_name = train(model, optimizer, dataloader, num_epochs)

    # 加载刚训练好的模型
    # model.load_state_dict(torch.load("mnist/mnist_fm_net_20260315180058.pth", map_location=device, weights_only=True))
    model.load_state_dict(torch.load(model_name, map_location=device, weights_only=True))
    
    # 采样生成 64 张图片 (拼成 8x8 的图)
    print("Generating Samples...")
    for num_steps in list(range(0, 11)) + [10, 20, 50, 100, 150, 200, 300, 500, 1000]:
        generate_euler(model, num_steps=num_steps, num_samples=100)
    print("Done! Check your current directory for the generated images.")

```
{% endspoiler %}
