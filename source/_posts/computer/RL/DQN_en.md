---
title: DQN (Deep Q-Network) Algorithm
hide: true
lang: en
math: true
category:
  - Reinforcement Learning
abbrlink: 42683-en
date: 2023-08-03 15:21:18
index_img:
banner_img:
tags:
---

# DQN (Deep Q-Network)

## Algorithm

DQN is built on Q-Learning, shifting Q-function estimation from tabular ("grid search") lookup to neural network approximation ("network search"). Because it is an off-policy algorithm, past trajectories can be stored in a replay buffer and replayed during model training. Updates are based on the optimal Bellman equation and Temporal Difference (TD) learning, where the optimal Bellman equation is:
$$
Q_*(S,A) = \mathbb{E}_{S'\sim p(\cdot|S,A)}[R(S,A)+\gamma \max_{a\in\mathcal{A}}Q_*(S',a)|S,A]
$$

### Implementation

#### $\varepsilon$-Greedy Policy

We use an $\varepsilon$-greedy policy as the behavior policy to interact with the environment and store the resulting trajectories in memory.

Given the action space $\mathcal{A} = \{a_1,a_2,\cdots, a_{|\mathcal{A}|}\}$, the $\varepsilon$-greedy policy is defined as:
$$
\pi_{\varepsilon}(a|s) = \begin{cases}
1-\varepsilon, &\quad a=\arg\max\limits_{a\in\mathcal{A}}q(s,a;w)\\
\dfrac{\varepsilon}{|\mathcal{A}|},&\quad a_i\in\mathcal{A}, \quad(i=1,2,...,|\mathcal{A}|)
\end{cases}
$$
where $q(s,a;w)$ denotes our Q-value network.

#### Memory 5-Tuple

Suppose we obtain a 4-tuple $(s,a,r,s')$ from interacting with the environment. Let $t = [s'\text{ is terminal state}]$ be the terminal indicator ($t=1$ if $s'$ is a terminal state, and $t=0$ otherwise). Combining this with the 4-tuple yields the 5-tuple $(s,a,r,s',t)$. We define the replay memory as $M = \{(s,a,r,s',t)\}$, storing all 5-tuples collected by the behavior policy during environment interaction.

#### Model Definition

Let $\mathcal{S}$ denote the state space and $\mathcal{A}$ the action space. The model approximates the action-value (Q-value) function and is denoted as $q(s;w): \mathcal{S}\to \mathcal{A}$, where $w$ represents the model weights. Although the action-value function is $Q(s,a)$, we use the $a$-th output dimension of the network, $q(s;w)_a=:q(s,a;w)$, to approximate it.

#### Model Training

We set `start_fit_size` in `/agents/constants/DQN.py`, meaning that training begins only when the number of samples in memory exceeds `start_fit_size`, and an update is performed after each environment step thereafter.

Training procedure:

1. Sample a random batch of 5-tuples $(s,a,r,s',t)\in M$ from memory.
2. **TD target**: $\hat{y} = r + \gamma \max\limits_aq(s',a;w)$.
3. Loss: $\mathcal{L}(w)=\frac{1}{2}||q(s,a;w)-\hat{y}||_2^2 = \frac{1}{2}||\delta||_2^2$, where $\delta = q(s,a;w) - \hat{y}$ is the **TD error**.
4. Update: $w\gets w-\alpha\frac{\partial\mathcal{L}(w)}{\partial w} = w - \alpha\delta\cdot\nabla_wQ(s,a;w)$.

## Environment Tests

The DDQN algorithm builds on DQN by adding a target network and periodically syncing the online network weights to it, achieving significantly better performance than vanilla DQN. You can find the core DDQN implementation [`ddqn_jax.py`](https://github.com/wty-yy/KataRL/blob/master/katarl/agents/ddqn_jax.py) in [KataRL](https://github.com/wty-yy/KataRL), [benchmark comparisons across environments and algorithms](https://api.wandb.ai/links/wty-yy/4f1r6xav), and [DDQN hyperparameter tuning comparisons](https://api.wandb.ai/links/wty-yy/b95nsbjh). Test commands:

```bash
python katarl/run/dqn/ddqn.py --train --wandb-track
python katarl/run/dqn/ddqn.py --train --wandb-track --env-name Acrobot-v1
```

### CartPole

[CartPole environment documentation - Gymnasium](https://gymnasium.farama.org/environments/classic_control/cart_pole/)

#### Hyperparameters

[DDQN hyperparameter config](https://github.com/wty-yy/KataRL/blob/master/katarl/agents/constants/dqn/ddqn.py)

**Agent**

1. Optimizer: Adam, learning rate $lr = 10^{-3}$

2. Discount factor $\gamma=0.95$

3. $\varepsilon_{max}=1, \varepsilon_{min}=0.01, \varepsilon_{decay} = 0.995$
4. Replay memory size: $10^6$
5. Start fit size: $10^4$
6. Batch sizes tested: $[1,2,3,4,6,8,16]$

**Environment**

1. Positive reward $r_{pos} = 1$
2. Negative reward $r_{neg} = -10$

#### Test Result 1 (Optimal Batch Size)

We tested different batch sizes and, interestingly, found that only small batch sizes reach the maximum episode length (500 steps):

![Batch sizes 1, 6, and 16](/figures/computer/RL/DQN/DQN-batch-1-6-16.png)

#### Test Result 2 (Merged Batch Size Comparison)

The figures below show the mean and 95% confidence interval across multiple runs (each configuration was reset and run 30 times):

DQN-$i$ indicates that a batch size of $i$ was used in the evaluation.

![Batch sizes 1, 2, 3, and 4](/figures/computer/RL/DQN/DQN-batch-1-2-3-4.png)

![Batch sizes 4, 6, 8, and 16](/figures/computer/RL/DQN/DQN-batch-4-6-8-16.png)

![Batch sizes 1, 4, 8, and 16](/figures/computer/RL/DQN/DQN-batch-1-4-8-16.png)

#### Test Result 3 (Model Architecture)

We built a deeper model, `Input(4) - Dense(128) - Dense(64) - Dense(16) - Output(2)`, and compared it against the original model, finding that the deeper architecture performed similarly to or worse than the original one.

`r10 > r20-deeper > r50-deeper`

![Model architecture comparison](/figures/computer/RL/DQN/DQN-deeper-compare.png)

#### Test Result 4 (Negative Reward)

We tested different negative rewards (-10, -20, and -50) and found that they had little effect on `step`.

`r50 > r10 > r20`

![Negative reward comparison](/figures/computer/RL/DQN/DQN-reward-compare.png)
