---
title: A2C (Advantage Actor-Critic) Algorithm
hide: true
lang: en
math: true
abbrlink: 6031-en
date: 2023-08-03 15:30:54
index_img:
banner_img:
category:
 - Reinforcement Learning
tags:
---

# A2C (Advantage Actor-Critic)

## Algorithm

Let $\pi(a|s;\theta)$ denote the agent's policy network with parameters $\theta$, and $V_\pi(S)$ the state-value function. The optimization objective is:
$$
\max_\theta\mathbb{E}_S[V_{\pi}(S)] =: J(\theta)
$$
By the **policy gradient theorem with a baseline**:
$$
\frac{\partial J(\theta)}{\partial \theta} =
\mathbb{E}_S[\mathbb{E}_{A\sim\pi(\cdot|S;\theta)}[(Q_{\pi}(S,A)) - V_{\pi}(S)\nabla_{\theta}\ln\pi(A|S;\theta)]]
$$
Let $v(s;w)$ be a value network with parameters $w$ that estimates the state value for policy $\pi(a|s;\theta)$. For a transition tuple $(s,a,r,s')$, it follows from the Bellman equation that $Q_\pi(s,a)$ can be approximated as:
$$
Q_\pi(s,a)\approx r + \gamma\cdot v(s';w)
$$
Then the approximate policy gradient can be expressed as:
$$
\frac{J(\theta)}{\partial\theta} \approx (r+\gamma\cdot v(s';w) - v(s;w))\nabla_\theta\ln\pi(a|s;\theta)
$$

### Model Training

For each transition tuple $(s,a,r,s')$ sampled from policy $\pi(a|s;\theta)$, perform the following computations:

1. **TD target**: $\hat{y} = r + \gamma\cdot v(s';w)$
2. Loss: $\mathcal{L}(w) = \frac{1}{2}||v(s;w)-\hat{y}||_2^2 = \frac{1}{2}||\delta||_2^2$, where $\delta = v(s;w) - \hat{y}$ is the **TD error**
3. Approximate gradient: $g = (\hat{y}-v(s;w))\nabla_\theta\ln\pi(a|s;\theta) = -\delta\cdot\nabla_\theta\ln\pi(a|s;\theta)$

4. Update value network: $w\gets w - \alpha \frac{\partial\mathcal{L}(w)}{\partial w} = w - \alpha\delta\cdot \nabla_wv(s;w)$
5. Update policy network: $\theta\gets\theta + \beta g = \theta - \beta\delta\cdot \nabla_{\theta}\ln\pi(a|s;\theta)$

## Environment Tests

We implemented the A2C algorithm in JAX within [KataRL](https://github.com/wty-yy/KataRL): [core code `a2c_jax.py`](https://github.com/wty-yy/KataRL/blob/master/katarl/agents/a2c_jax.py), [hyperparameter config](https://github.com/wty-yy/KataRL/blob/master/katarl/agents/constants/a2c.py), and [comparisons with other models across different environments](https://api.wandb.ai/links/wty-yy/4f1r6xav).

As the results show, vanilla A2C yields relatively poor performance and slow convergence, though its implementation is straightforward and can later be improved with GAE (similar to PPO). Test commands:

```bash
python katarl/run/a2c/a2c.py --train --wandb-track
python katarl/run/a2c/a2c.py --train --wandb-track --env-name Acrobot-v1
```

### CartPole

[CartPole environment documentation - Gymnasium](https://gymnasium.farama.org/environments/classic_control/cart_pole/)

#### Hyperparameters

**Agent**

1. Model architecture:
   1. Input(4)-Dense(32)-Dense(32)-Output (referred to as **origin**)
   2. Input(4)-Dense(128)-Dense(64)-Dense(16)-Output (referred to as **deeper**)

2. Optimizer & learning rates (empirically tuned across multiple runs):
   1. Adam: $\alpha=10^{-3}, \beta=10^{-5}$
   2. SGD: $\alpha=5\times 10^{-4}, \beta = 10^{-4}$

**Environment**

1. Positive reward $r_{pos} = 1$
2. Negative reward $r_{neg} = -10$ and $-20$ (compared)

#### Test Result 1 (Model Architecture)

We evaluated both the `origin` and `deeper` architectures and found that the deeper model overwhelmingly outperforms the shallower one.

![Comparison between origin and deeper models](/figures/computer/RL/A2C/A2C-model-origin-deeper.png)

#### Test Result 2 (Tuning Strategies for Complete Policy Collapse)

We also found that the deeper model prevents complete policy collapse caused by environmental stochasticity. Below are two drastically different outcomes from restarting the `origin` model twice (one could barely survive 10 steps, while the other achieved a near-optimal policy):

![Large variance across restarts](/figures/computer/RL/A2C/A2C-v3-p5-two-test-compare.png)

The training results across 5 restarts of the `deeper` model are shown below:

![5 restarts of the deeper model](/figures/computer/RL/A2C/A2C-deeper-5-restart.png)

#### Test Result 3 (Impact of Different Reward Penalties)

We also experimented with two different failure penalties: if the pole loses balance before reaching the maximum episode length (500 steps), the final action receives a penalty of $-10$ or $-20$, denoted as `r10` and `r20` in the figure below. From the comparison, a larger failure penalty indeed increases the likelihood of reaching higher step counts—perhaps because it enables the critic to provide more accurate judgments. Specifically, if the failure penalty magnitude is $r_{neg}$ and the discount factor is $\gamma=0.95$, solving the discounted return equation:
$$
1+\gamma+\cdots\gamma^{n-1}-r_{neg}\cdot \gamma^{n} = 0\Rightarrow n = \log_{0.95}\frac{1}{1+r_{neg}/20}
$$
substituting $r_{neg}=10$ and $20$ yields $n\approx 8$ and $13$, respectively. That is, given $r_{neg}$:

1. When the critic's evaluation is accurate, it can anticipate the actor's mistake $n$ steps before eventual failure, enabling timely correction.
2. When the critic's evaluation is inaccurate, at the same number of steps prior to failure, a larger $r_{neg}$ produces a larger TD error, correcting the critic's mistake more rapidly.

![Comparison of different failure penalties](/figures/computer/RL/A2C/A2C-compare-diff-rewards.png)

Is a larger $r_{reg}$ always better? Although $n$ scales roughly logarithmically with $r_{neg}$, we further tested different failure penalty magnitudes under the `deeper` model:

![Comparison of different failure penalties on the deeper model](/figures/computer/RL/A2C/A2C-reward-compare-deeper.png)

#### Test Result 4 (Optimizer Comparison)

We compared two optimizers—Adam and SGD (with the learning rates specified above)—on the `deeper` network architecture:

![Comparison between Adam and SGD optimizers](/figures/computer/RL/A2C/A2C-compare-Adam-SGD.png)

Adam largely outperforms SGD overall, yet interestingly, the SGD optimizer occasionally reaches the optimal return on the very first step, even though it cannot sustain it for long:

![Interesting SGD behavior](/figures/computer/RL/A2C/A2C-SGD-intersting.png)
