---
title: Reinforcement Learning - Solving the CartPole Problem with Deep Q-Learning Network (DQN)
hide: true
lang: en
math: true
abbrlink: 44956-en
date: 2022-08-24 09:19:28
index_img:
banner_img:
category:
 - Machine Learning
tags:
 - RL
 - DQN
---

# Reinforcement Learning

**Reinforcement Learning** (RL) is a class of learning algorithms that improves performance through continuous trial and error.

In general, a game or computer-simulated reality is referred to as the **Environment**, in which an **Agent** takes **Actions** to maximize cumulative **Rewards**. After each action, the agent **Observes** the environment to perceive changes in the **State** and receives the **Reward** associated with the current action. This process repeats sequentially over time and can be represented as the Markov chain shown below:

![Markov chain - SARSA'](https://s1.ax1x.com/2022/11/13/zkM3E6.png)

We begin by initializing the environment at $s_0$. At each iteration, the agent observes the current state $s_t$ and selects the optimal action $a_t$ via a prediction algorithm. The environment then returns the corresponding reward $r_t$, transitions to a new state $s_{t+1}$, and indicates whether the episode has terminated. This loop repeats until the game ends.

## Deep Q-Learning Network (DQN)

Original DQN papers: [2013 paper (arXiv)](https://arxiv.org/abs/1312.5602) [2015 paper (Nature)](http://www.nature.com/nature/journal/v518/n7540/abs/nature14236.html). Below is a detailed introduction to the DQN algorithm.

### Basic Concepts

Let the dimension of the environment's state space be $N$ and the dimension of the action space be $M$. At time step $t$, the state is denoted as $s_t$, the action taken as $a_t$, and the reward received as $r_t$, where $t\in\mathbb{N}, s_t\in \mathbb{R}^N, a_t\in\mathbb{R}^M, r_i\in\mathbb{R}$.

#### 1. Policy

A policy $\pi$ refers to the agent's decision function $\pi(s): \mathbb{R}^N\to \mathbb{R}^M$, mapping from the state space to the action space to specify the action taken by the agent in state $s$. There are two types of policies in reinforcement learning: deterministic policies and stochastic policies. The former outputs a specific action given a state, whereas the latter outputs a probability distribution over actions.

#### 2. Episode

An episode refers to the trajectory of a game from start to finish, ending either when a terminal condition is reached or when the time limit expires. An episode consists of the states, actions, and rewards at every step:
$$
(s_1, a_1, r_1, s_2, a_2, r_2, \cdots, s_{T-1}, a_{T-1}, r_{T-1}, s_T), \quad T\in\mathbb{N}
$$

#### 3. Return Function

Also known as the Cumulative Discounted Reward, the return at time $t_0$ is defined as:
$$
G_{t_0} = \sum_{t=t_0}^\infty\gamma^{t-t_0}r_t=r_t+\gamma r_{t+1}+\gamma^2 r_{t+2}+\cdots
$$
where $\gamma\in(0,1]$ is the discount factor, a constant fixed prior to training. This formula resembles discounted cash flows in finance, with $\gamma$ acting as the discount factor: the relative value of an identical reward diminishes the further in the future it is received.

When $\gamma\in (0, 1]$, $G_{t}$ represents the cumulative reward function. The agent's learning objective is to maximize the expected cumulative reward, namely the value function introduced below.

#### 4. Value Function

There are two types of value functions:

The first is the **state-value function**, $V_\pi(s): \mathbb{R}^N\to\mathbb{R}$, defined as
$$
V_\pi(s_t) = \mathbf{E}_\pi(G_t|S=s_t)
$$
This represents the expected return $G_t$ starting from state $s_t$ at time $t$ and following policy $\pi$ thereafter.

The second is the **action-value function** (or state-action value function), $Q_\pi(s_t, a_t):\mathbb{R}^{N+M}\to \mathbb{R}$, defined as
$$
Q_\pi(s_t,a_t) = \mathbf{E}_\pi(G_t|S=s_t, A=a_t)
$$

This represents the expected return $G_t$ starting from state $s_t$ at time $t$, taking action $a_t$, and subsequently following policy $\pi$. Compared to the state-value function, it additionally specifies the action $a_t$ at the first step. **Approximating the value function $Q_\pi(s_t, a_t)$ using a neural network is the core idea of DQN.**



Reinforcement learning is an iterative process that repeatedly alternates between two subproblems at each step: updating the policy based on the value function, and updating the value function according to the policy.

### Q-Learning

Let us first examine the principle behind Q-Learning. Suppose we do not know the exact policy $\pi$, and instead use an arbitrarily initialized function $Q(s, a)$ to approximate $Q_\pi(s,a)$. Analogous to gradient descent—where taking partial derivatives yields a descent direction for the learnable parameters—we similarly want to find a proper update direction for $Q(s,a)$. By expanding the definition of $Q_\pi(s_t,a_t)$, we obtain an insightful identity when step $t+1$ is non-terminal:
$$
\begin{aligned}
Q_\pi(s_t, a_t) =&\ \mathbf{E}_\pi(G_t|S=s_t, A=a_t)\\
=&\ \mathbf{E}_\pi(r_t+\gamma G_{t+1}|S=s_t, A=a_t)\\
=&\ r_t+\gamma E_\pi(G_{t+1}|S=s_t,A=a_t)\\
=&\ r_t + \gamma E_\pi(G_{t+1}|S=s_{t+1})\\
=&\ r_t + \gamma \max_{a'\in \mathbb{R}^M}E_\pi(G_{t+1}|S=s_{t+1}, A=a')\\
=&\ r_t+\gamma \max_{a'\in\mathbb{R}^M}Q_\pi(s_{t+1}, a')
\end{aligned}
$$
where $r_t$ and $s_{t+1}$ are the reward and new state resulting from taking action $a_t$ in state $s_t$. When step $t+1$ is terminal, we simply have $Q_\pi(s_t,a_t) = r_t$.

Thus we arrive at the update target for $Q(s_t, a_t)$: when step $t+1$ is non-terminal, $y_t=\displaystyle r_t+\gamma \max_{a'\in\mathbb{R}^M}Q(s_{t+1},a')$; when step $t+1$ is terminal, $y_t=r_t$. Denoting the update direction by $\boldsymbol{d} = y_t - Q(s_t, a_t)$, the update rule is

$$
Q(s_t,a_t)\leftarrow Q(s_t, a_t) + \alpha\boldsymbol{d}
$$

where $\alpha\in(0,1)$ is the learning rate (or step size).

### DQN

DQN is essentially a variant of Q-Learning that approximates the value function with a neural network. Let the neural network be parameterized as $Q(s, a;\omega)$, where $\omega$ denotes the network weights. The loss function is then
$$
\begin{gathered}
\mathcal{L}(s_t, a_t, y_t;\omega) = (y_t - Q(s_t, a_t;\omega)) ^ 2, \\
\text{where }y_t=
\begin{cases}
r_t,&\quad t+1\text{ is a terminal step},\\
r_t+\gamma\max_{a\in \mathbb{R}^M}Q(s_{t+1},a;\omega),&\quad \text{otherwise}.
\end{cases}
\end{gathered}
$$
Compared to standard supervised neural network training, $s_t$ and $a_t$ here can be viewed as input features, and $y_t$ as the corresponding target label. In standard neural networks, labels are fixed, whereas in this formulation the targets depend on the current network weights, which can cause divergence. A common solution is to introduce a second neural network with the exact same architecture as $Q$, whose parameters are updated more slowly; this is called the **target network** and is used to compute $y_t$. Denoting the target network's parameters by $\omega^-$ and the online network's parameters by $\omega$, the loss function becomes
$$
\begin{gathered}
\mathcal{L}(s_t, a_t, y_t;\omega) = (y_t - Q(s_t, a_t;\omega)) ^ 2, \\
\text{where }y_t=
\begin{cases}
r_t,&\quad t+1\text{ is a terminal step},\\
r_t+\gamma\max_{a\in \mathbb{R}^M}Q(s_{t+1},a;\omega^-),&\quad \text{otherwise}.
\end{cases}
\end{gathered}
$$
The only difference lies in how $y_t$ is computed. The target network was absent in the 2013 paper and was introduced in the 2015 paper.

### $\varepsilon-greedy$ Policy

The $greedy$ policy always selects the action that maximizes the value function, i.e., $a_t = \mathop{\mathrm{argmax}}\limits_{a\in \mathbb{R}^M}{Q(s_t,a;\omega)}$. However, this means that any state-action pair $(s, a)$ never encountered during sampling will lack an accurate $Q$-value estimate and may never be sampled afterward.

This ties directly into a fundamental concept in reinforcement learning: **Exploration & Exploitation**. Exploration focuses on discovering more information about the environment rather than relying solely on what is already known, whereas exploitation focuses on maximizing rewards based on known information. A purely $greedy$ policy only exploits and fails to explore.

In contrast, the $\varepsilon-greedy$ policy selects a random action uniformly from the action space with probability $\varepsilon$, and follows the greedy policy with probability $1-\varepsilon$, introducing stochasticity. $\varepsilon$ can decay over time, for example as $\varepsilon = \delta^t,\ \delta\in (0,1)$.

## The CartPole Problem

The CartPole problem can be viewed as an [inverted pendulum problem](https://baike.baidu.com/item/%E5%80%92%E7%AB%8B%E6%91%86/7765096), where a pendulum has its center of mass above its [pivot](https://baike.baidu.com/item/%E6%9E%A2%E8%BD%B4/2010044) point. Although inherently unstable, the system can be stabilized by moving the pivot horizontally. Our goal is to keep the pendulum upright for as long as possible.

![CartPole diagram](https://s1.ax1x.com/2022/11/13/zkMlHx.png)

- The purple square represents the pivot point.
- The red and green arrows indicate the horizontal directions in which the pivot can move.

> A pendulum is attached via an un-actuated, frictionless joint to a cart that moves along a frictionless horizontal track. The system is controlled by applying forces of $+1$ or $-1$ to the cart to keep the pole upright. A reward of $+1$ is awarded for every timestep that the pole remains upright. The episode terminates when the pole angle exceeds $15^\circ$ from vertical, or when the cart moves more than $2.4$ units from the center.

### Code Implementation

Full code and explanation: [Complete CartPole Modules](https://github.com/wty-yy/DeepLearing-Summer/tree/master/MIT%206S191/Lab3). The implementation is structured modularly into the following 4 files:

1. `run.py` is the main entry point, responsible for instantiating modules, invoking the training routine, and evaluating the trained model.
2. `cartpole.py` handles environment interaction and logging intermediate data, including creating the environment and prediction model, interacting with the environment, retrieving states, running training, saving checkpoints, and testing model performance.
3. `dqn.py` implements the agent, including building the neural network, predicting the next action, and updating network parameters via experience replay.
4. `constant.py` stores all constants used across the codebase, such as network hyperparameters, maximum training steps, and output directories.

Training progress can be monitored in real time by inspecting the plots saved under `training_checkpoints`. Each full training run plays $80$ episodes and finishes in roughly $30$ minutes, with a maximum episode length of $500$ frames. On average, our model reaches the maximum episode length within $30$ episodes, taking around $15$ minutes. The figure below shows the training curves from one run, where `score` indicates the episode duration (in frames) and `Q Value` shows the predicted $Q$-values from the model.

<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkM8UK.png" alt="DQN training curve" style="zoom:36%;" />
</p>

Below are two animated GIFs showing trained model results. Both images are hosted on GitHub and can be clicked to view.

![Animation 1](https://github.com/wty-yy/DeepLearing-Summer/blob/master/README.figure/Mini_batch_perfect_cut.gif)

![Animation 2](https://github.com/wty-yy/DeepLearing-Summer/blob/master/README.figure/Mini_batch18_best_cut.gif)

## References

1. [Wanjun's blog - Detailed Explanation of RL DQN Algorithm](https://wanjun0511.github.io/2017/11/05/DQN/#more).

   Code references:

2. [Cartpole - Introduction to Reinforcement Learning (DQN - Deep Q-Learning)](https://gsurma.medium.com/cartpole-introduction-to-reinforcement-learning-ed0eb5b58288#:~:text=A%20pole%20is%20attached%20by%20an%20%EE%80%80un-actuated%20joint%EE%80%81,for%20every%20timestep%20that%20the%20pole%20remains%20upright.).

3. [PyLessons - Introduction to Reinforcement Learning](https://pylessons.com/CartPole-reinforcement-learning).
