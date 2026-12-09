---
title: SAC (Soft Actor-Critic) Algorithm
hide: true
lang: en
math: true
abbrlink: 10763-en
date: 2023-09-05 20:15:35
index_img:
banner_img:
category:
 - Reinforcement Learning
tags:
---

## Overview

The SAC (Soft Actor-Critic) algorithm can be understood simply as an algorithm that applies Q-Learning to estimate a policy $\pi_{\theta}(a|s)$. Because it uses a policy network, it can be applied to continuous control problems. Unlike the policy gradient theorem (A2C) or policy iteration theorems (TRPO, PPO), the update objective of SAC's policy network is straightforward: it seeks to approximate the `softmax` distribution corresponding to $Q_{\pi^*}(s,\cdot)$. However, the state-value function here also introduces an entropy regularization term. Intuitively, this **adds the entropy of the next state** to the original reward $r_t$, turning it into $r_t^{\pi} := r_t + \gamma \alpha \mathcal{H}(\pi(\cdot|s_{t+1}))$ (where $\alpha$ is the temperature coefficient and $\mathcal{H}$ is Shannon entropy). We can visualize this in the figure below, where the red parts represent the terms included in SAC's discounted return:

<p align="center"><img src="/figures/computer/RL/SAC/SAC_rewards.jpg" alt="SAC reward consists of the red components" width="500px" text-align="center"></p>

> Reference: 1. [Soft Actor-Critic Algorithms and Applications](https://arxiv.org/abs/1812.05905)

## Theoretical Derivation

### Definition 1 (Soft Value Function)

Define the soft action-value function and soft state-value function of policy $\pi$ as follows:

$$
\begin{aligned}
Q_{\pi}(s_t,a_t) =& \mathbb{E}_{\rho_{t+1}\sim\pi}\left[\sum_{i=t}^{\infty}\gamma^{i-t}(R_i+\gamma\alpha\mathcal{H}(\pi(\cdot|S_{t+1})))|S_t=s_t,A_t=a_t\right]\\
=& \mathbb{E}_{\rho_{t+1}\sim\pi}\left[\sum_{i=t}^{\infty}\gamma^{i-t}(R_i-\gamma\alpha\log\pi(A_{i+1}|S_{i+1}))|S_t=s_t,A_t=a_t\right]\\
V_{\pi}(s_t) =& \mathbb{E}_{\rho_{t+1}\sim\pi}\left[\sum_{i=t}^{\infty}\gamma^{i-t}(R_i+\gamma\alpha\mathcal{H}(\pi(\cdot|S_{t+1})))|S_t=s_t\right]\\
\end{aligned}
$$

and $V(s_t) = \mathbb{E}_{A_t\sim\pi(\cdot|s_t)}[Q(s_t, A_t)]$.

### Definition 2 (SAC Optimization Objective)

The objective of the SAC algorithm is to maximize the discounted return **with entropy regularization**:

$$
\pi^* = \argmax_{\pi}\mathbb{E}_{\rho\sim\pi}\left[\sum_{t=0}^{\infty}\gamma^{i-t}(R_t + \gamma\alpha\mathcal{H}(\pi(\cdot|S_{t+1})))\right] = \argmax_{\pi}\mathbb{E}_S[V_{\pi}(S)]
$$

where $\rho = (S_0,A_0,S_1,A_1,\cdots)$ is a trajectory, $\rho\sim\pi$ denotes $A_t\sim \pi(\cdot|S_t),\ \forall t \geqslant 0$, $\alpha$ is the temperature coefficient, and $\gamma\in(0,1)$ is the discount factor.

### Theorem 3 (State-Value Estimation)

$$
\begin{aligned}
\text{Original Bellman equation: } Q_{\pi}(s_t,a_t) =&\ \mathbb{E}_{S_{t+1},A_{t+1}}[R_t+\gamma Q_{\pi}(S_{t+1},A_{t+1})|s_t,a_t]\\
\text{Soft Bellman equation: } Q_{\pi}(s_t,a_t) =&\ \mathbb{E}_{S_{t+1},A_{t+1}}[R_t+\gamma\alpha\mathcal{H}(\pi(\cdot|S_{t+1}))+\gamma Q_{\pi}(S_{t+1},A_{t+1})|s_t,a_t]\\
=&\ R_t + \gamma\mathbb{E}_{S_{t+1},A_{t+1}}[Q_{\pi}(S_{t+1},A_{t+1}) - \alpha\log\pi(A_{t+1}|S_{t+1})]
\end{aligned}
$$

Hence $Q_{\pi}(s,a)$ can be estimated via the TD-1 method.

**Proof**: Simply replace $R_t$ in the original Bellman equation with $R_t + \gamma\alpha\mathcal{H}(\pi(\cdot|S_{t+1}))$.

---

### Theorem 4 (Policy Update)

For a sequence of policies $\{\pi_{k}\}$ satisfying the following recurrence relation:
$$
\pi_{k+1}\gets \argmin_{\pi} D_{KL}\left(\pi(\cdot|s)\bigg|\bigg|\frac{\exp(\frac{1}{\alpha}Q_{\pi_k}(s,\cdot))}{Z_{\pi_k}(s)}\right), \quad(k\in\mathcal{N})
$$
where $Z_{\pi_k}(s) = \sum_{a\in\mathcal{A}}\exp(\frac{1}{\alpha}Q_{\pi_k}(s,\cdot))$ is the normalization constant (partition function). If $\pi_k$ converges, then $\pi_k$ converges to a local optimum of the optimization objective in Definition 2.

**Observation**: This theorem tells us that the update direction of $\pi$ is precisely the softmax distribution corresponding to the current $Q_{\pi}(\cdot|s)$.

**Proof**: (Decompose and simplify the KL divergence, then apply the Bellman equation iteratively; this proof is analogous to the iterative Q-function update proof in Q-Learning.)

$$
\begin{aligned}
J_{\pi}(\pi_k):=&\ D_{KL}\left(\pi(\cdot|s)\bigg|\bigg|\frac{\exp(\frac{1}{\alpha}Q_{\pi_k}(s,\cdot)}{Z_{\pi_k}(s)}\right)\\
=&\ D_{KL}\big(\pi(\cdot|s)||\exp(\tfrac{1}{\alpha}Q_{\pi_k}(s,\cdot) - \log Z_{\pi_k}(s))\big)\\
=&\ \mathbb{E}_{a\sim\pi(\cdot|s)}\big[\log\pi(a|s) - \tfrac{1}{\alpha}Q_{\pi_k}(s,a)+\log Z_{\pi_k}(s)\big]
\end{aligned}
$$

Since $J_{\pi_{k+1}}(\pi_k)\leqslant J_{\pi_k}(\pi_k)$, we have

$$
\begin{aligned}
\mathbb{E}_{a\sim\pi_{k+1}(\cdot|s)}\big[\log\pi_{k+1}(a|s) - \tfrac{1}{\alpha}Q_{\pi_k}(s,a) +&\ \log Z_{\pi_k}(s)\big] \\
\leqslant \mathbb{E}_{a\sim\pi_{k}(\cdot|s)} \big[\log\pi_{k}(a|s) -&\ \tfrac{1}{\alpha}Q_{\pi_k}(s,a) + \log Z_{\pi_k}(s)\big]\\
\Rightarrow \mathbb{E}_{a\sim\pi_{k+1}(\cdot|s)}\big[\log\pi_{k+1}(a|s) - \tfrac{1}{\alpha}Q_{\pi_k}(s,a)\big] 
\leqslant &\ \mathbb{E}_{a\sim\pi_{k}(\cdot|s)}\big[\log\pi_{k}(a|s) - \tfrac{1}{\alpha}Q_{\pi_k}(s,a)\big]\\
\leqslant &\ -\frac{1}{\alpha}\mathbb{E}_{a\sim\pi_k(\cdot|s)}(Q_{\pi_k}(s,a)) = -\frac{1}{\alpha}V_{\pi_k}(s)\\
\Rightarrow V_{\pi_k}(s)\leqslant \mathbb{E}_{a\sim\pi_{k+1}(\cdot|s)}[Q_{\pi_k}(s,a) - \alpha\log\pi_{k+1}&\ (a|s)]
\end{aligned}
$$

Therefore, $\forall (s_t,a_t)\in \mathcal{S}\times \mathcal{A}$, we have
$$
\begin{aligned}
Q_{\pi_k}(s_t,a_t) =&\ \mathbb{E}_{S_{t+1}\sim p(\cdot|s_t,a_t)}[R_t + \gamma V_{\pi_k}(S_{t+1})]\\
\leqslant&\ \mathbb{E}_{\substack{S_{t+1}\sim p(\cdot|s_t,a_t)\\A_{t+1}\sim \pi_{k+1}}}[R_t + \gamma Q_{\pi_k}(S_{t+1},A_{t+1}) - \alpha\log\pi_{k+1}(A_{t+1}|S_{t+1})]\\
=&\ \mathbb{E}_{\substack{S_{t+1}\sim p(\cdot|s_t,a_t)\\A_{t+1}\sim \pi_{k+1}}}[R_t - \alpha\log\pi_{k+1}(A_{t+1}|S_{t+1})]+ \gamma \mathbb{E}_{S_{t+1},A_{t+1},S_{t+2}}[R_{t+1}+\gamma V_{\pi_k(S_{t+2})}]\\
\leqslant&\ \cdots\\
=&\ \mathbb{E}_{\rho_{t+1}\sim\pi_{k+1}}\left[\sum_{i=t}^{\infty}\gamma^{i-t}(R_i-\gamma\alpha\log\pi_{k+1}(A_{i+1}|S_{i+1}))\right]\\
=&\ Q_{\pi_{k+1}}(s_t,a_t)
\end{aligned}
$$

From the inequality above, it follows that $\pi_k$ converges to a local optimum of the optimization objective in Definition 2.

**QED**

---

### Dynamically Adjusting the Temperature Coefficient

The final question is how to choose the magnitude of the temperature coefficient $\alpha$. Paper $^{[1]}$ formulates a constrained optimization problem:

$$
\begin{aligned}
\max_{\pi}&\quad \ \mathbb{E}_{\rho_{pi}}\left[\sum_{t=0}^{T}R_t)\right]\\
s.t.&\quad\  \mathbb{E}_{\rho_{\pi}}[\mathcal{H}(\pi(\cdot|s_t)]\geqslant \bar{\mathcal{H}}
\end{aligned}
$$

where $\bar{\mathcal{H}}$ denotes the target entropy (the constrained objective requires $\mathcal{H}(\pi(\cdot|s))\geqslant \bar{\mathcal{H}}$ for all states, i.e., $\bar{\mathcal{H}}$ is a lower bound on the set of policy entropies across all states in a trajectory). By considering the dual problem and treating $\alpha$ as a Lagrange multiplier, then expanding the return and solving recursively backward from the final state, the authors arrive at the following result:

$$
\alpha^* = \argmin_{\alpha}\mathbb{E}_{a\sim\pi^*}[-\alpha\log \pi^*(a|s;\alpha)-\alpha\bar{\mathcal{H}}) = \alpha [\mathcal{H}(\pi(\cdot|s)) - \bar{\mathcal{H}}] =: J(\alpha)
$$

where $\pi^*(\cdot|s;\alpha)$ denotes the policy that maximizes the reward plus the entropy regularization term with temperature coefficient $\alpha$ for a given $\alpha$; in practice, this is approximated directly using the current policy $\pi$. Thus $\frac{\partial J}{\partial \alpha} = \mathcal{H}(\pi(\cdot|s)) - \bar{\mathcal{H}}$. Here $\alpha$ can only be updated via gradient descent, because solving for $\alpha$ directly yields either $+\infty$ or $-\infty$.

## Algorithm Implementation

Using the clipped double-$Q$ trick from TD3 to estimate the action-value function, the algorithm maintains five networks in total:
$$
\pi_{\phi}(a|s),\ q_{\theta_i}(s,a),\ q_{\theta_i^-}(s,a),\quad(i=1,2),
$$
where $q_{\theta_i^-}$ are the target networks corresponding to $q_{\theta_i}$.

The interaction and training procedure is similar to DQN: first interact with the environment using the policy $\pi_{\phi}(a|s)$ and store the resulting transition tuples $(s,a,r,s')$ in a replay buffer.

Then, at each step, sample a fixed-size batch $B$ from the replay buffer. Each update consists of the following three steps:

1. (Critic) Compute the TD target $\hat{y}(r,s') = r + \gamma\mathbb{E}_{a\sim\pi(\cdot|s')}\left[\min\limits_{i=1,2}q_{\theta_i^-}(s',a) - \alpha\log\pi_{\phi}(a|s')\right]$ for each $(s,a,r,s')$, and update the parameters by minimizing the action-value loss via gradient descent:
$$
\min_{\theta_i}\quad \mathcal{L}(\theta_i) = \frac{1}{2|B|}\sum_{(s,a,r,s')\in B}|q_{\theta_i}(s,a) - \hat{y}(r,s')|^2,\quad(i=1,2)
$$

2. (Actor) Minimizing $D_{KL}\left(\pi(\cdot|s)\bigg|\bigg|\frac{\exp(\frac{1}{\alpha}Q_{\pi_k}(s,\cdot))}{Z_{\pi_k}(s)}\right)$ is equivalent to minimizing the objective below (derived in [Theorem 4](./#theorem-4-policy-update)), which is updated via gradient descent:
$$
\min_{\phi}\quad \mathcal{L}(\phi) = \frac{1}{|B|}\sum_{(s,a,r,s')\in B}\mathbb{E}_{a\sim\pi(\cdot|s)}\left[\alpha\log\pi_{\phi}(a|s) - \min\limits_{i=1,2}q_{\theta_i}(s;a)\right]
$$

3. (Automatically tuning the temperature coefficient $\alpha$, or alternatively fixing $\alpha=0.2$ without autotuning) First set the hyperparameter **target entropy lower bound** $\bar{\mathcal{H}} = -\lambda\sum\limits_{1\leqslant i\leqslant |\mathcal{A}|}\frac{1}{|\mathcal{A}|}\log\frac{1}{|\mathcal{A}|} = \lambda\log|\mathcal{A}|$, where $\lambda\in(0,1)$ is a hyperparameter. Update $\alpha$ using gradient descent:
$$
\frac{\partial J(\alpha)}{\partial\alpha} = \frac{1}{|B|}\sum_{(s,a,r,s')\in B}\mathcal{H}(\pi(\cdot|s)) - \bar{\mathcal{H}}
$$

## Training Results

An implementation of SAC in JAX is available in [KataRL](https://github.com/wty-yy/KataRL) ([core code: sac_jax.py](https://github.com/wty-yy/KataRL/blob/master/katarl/agents/sac_jax.py)). Usage:

```bash
python katarl/run/sac/sac.py --train --wandb-track
python katarl/run/sac/sac.py --train --wandb-track --env-name Acrobot-v1 --flag-autotune-alpha no
```
Training results can be viewed in the wandb [report](https://api.wandb.ai/links/wty-yy/4f1r6xav). As shown there, SAC barely matches DDQN on CartPole-v1 (though with better final stability), while on Acrobot-v1 it performs very poorly and even hyperparameter tuning fails to resolve it.

The main hyperparameter is the target entropy $\bat{\mathcal{H}}$, to which the model is highly sensitive; alternatively, you can disable automatic tuning of $\alpha$ and fix $\alpha = 0.2$.
