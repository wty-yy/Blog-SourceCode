---
title: "Reward-Free Reinforcement Learning: The FB Algorithm"
hide: true
lang: en
math: true
category:
  - Reinforcement Learning
abbrlink: 52897-en
date: 2025-02-16 13:02:15
index_img:
banner_img:
tags:
---

> Original paper: [demo - metamotivo](https://metamotivo.metademolab.com/), [GitHub - metamotivo](https://github.com/facebookresearch/metamotivo)

> Group meeting slides: [WPS Docs - FB Algorithm Study 20250715.pptx](https://kdocs.cn/l/cgcL4KbvqrPp)

## Core Idea

This reward-free reinforcement learning approach essentially works through sampling: it maps the reward $r(s)$ via $B(s)$ into a low-dimensional space $\mathbb{R}^d$ to obtain a low-dimensional representation $z\in\mathbb{R}^d$, and then maps from the low-dimensional space into the policy space $\Pi$ via $\pi$. However, training still requires estimating the action-value function $Q^{\pi}(s,a)$, so we also introduce $F(s,a|\pi)\in\mathbb{R}^d$ to map the policy back into the low-dimensional space, obtaining the value function estimate via the inner product $Q^{\pi}(s,a) = \lang F(s,a|\pi), B(s)\rang = F(s,a|\pi)^TB(s)$. The workflow is illustrated below:
<img src=/figures/computer/RL/forward_backward_representations/FB_diagram.png width=50%/>

> Here, the latent vector $z$ is constrained to lie on the sphere of radius $\sqrt{d}$, which makes it convenient both to represent and to feed as input to neural networks.

## Theoretical Derivation of FB
### Prerequisites
First, let us define the notation. Let $S$ and $A$ denote the state space and action space, respectively, and let the positive integer $d\in \mathbb{Z}^+$ be the dimension of the low-dimensional space. Let $\text{Pr}_{t}(s'|s,a,\pi)$ denote the probability of reaching state $s'$ at step $t$ starting from state $s$ and taking action $a$ under policy $\pi$; similarly, $\mathbb{E}[r_t|s,a,\pi]$ denotes the expected reward $r(s_t)$ obtained at step $t$ starting from state $s$ and taking action $a$ under policy $\pi$.

The idea above can be formalized rigorously by defining:

1. Forward Function: $F(s,a,z): S\times A\times \mathbb{R}^d\to \mathbb{R}^d$. In the intuition above, $F$ maps the policy space $\Pi$ back to $\mathbb{R}^d$. Since $\pi$ is difficult to parameterize directly and there is a mapping $\pi$ between $\Pi$ and $\mathbb{R}^d$, we can represent elements of $\Pi$ through $z$.
2. Backward Function: $B(s): S\to \mathbb{R}^d$
3. Policy Function: $\pi(s,z): S\times \mathbb{R}^d\to A$

How should $F, B, \pi$ be optimized, and what relationships should they satisfy? Should we look to the Bellman equation? Standard Bellman equations for value functions all depend on the reward and thus cannot be used directly here; however, **successor measures** are completely reward-free.

### Definition 1 (Successor Measure)

$\forall X\subset S, s\in S, a\in A, \pi\in \Pi$, the successor measure $M^{\pi}: S\times S\times A\to \mathbb{R}$ is defined as
$$
M^{\pi}(X|s,a):=\sum_{t=0}^{\infty}\gamma^t\text{Pr}_{t+1}(s'\in X|s,a,\pi)
$$
where $\gamma\in\mathbb{R}$ is the discount factor.

> The successor measure represents the cumulative discounted probability of visiting states in $X$ starting from state-action pair $(s,a)$ under policy $\pi$.
> P.S. Successor measures are also used in the PPO algorithm, namely $\rho_{\tilde{\pi}}(S)$ in [Blog - PPO Corollary 1: Parametric Form of Policy Return](/posts/529-en/).

It is straightforward to see that the Bellman equation for the successor measure is
$$
\tag{1}M^{\pi}(X|s,a) = P(X|s,a) + \gamma\mathbb{E}_{\substack{s'\sim p(\cdot|s,a)\\
a'\sim\pi(\cdot|s')}}[M^{\pi}(X|s',a')]
$$

---

### Proposition 1 (Successor Measure and Action-Value Function)
Let the action-value function be $Q^{\pi}(s,a) := \sum_{t=0}^{\infty}\gamma^t\mathbb{E}[r_{t+1}|s,a,\pi]$; then
$$
Q^{\pi}(s,a) = \int_{s'\in S}M_{\pi}(s'|s,a)r(s')\mathrm{d}s'
$$

**Proof**:
$$
\begin{aligned}
Q^{\pi}(s,a) =&\  \sum_{t=0}^{\infty}\gamma^t\mathbb{E}[r_{t+1}|s,a,\pi] = \sum_{t=0}^{\infty}\gamma^t\mathbb{E}_{s_{t+1}}[r(s_{t+1})|s,a,\pi] \\
=&\ \sum_{t=0}^{\infty}\gamma^t\int_{s'\in S}\text{Pr}_{t+1}(s'|s,a,\pi)r(s')\mathrm{d}s'\\
=&\ \int_{s'\in S}r(s')\sum_{t=0}^{\infty}\gamma^t\text{Pr}_{t+1}(s'|s,a,\pi)\mathrm{d}s'\\
=&\ \int_{s'\in S}M_{\pi}(s'|s,a)r(s')\mathrm{d}s'
\end{aligned}
$$
---
Here, if we factorize $M_{\pi_z}$ as $F(s,a,z)^T B(s')$, it is easy to see that the trailing $B(s')r(s')$ maps $r$ onto the low-dimensional vector $z$, while $F(\cdot,\cdot,z)$ maps the policy $\pi(\cdot,z)$ corresponding to $z$ back into the low-dimensional space. This gives:
### Proposition 2 (FB Decomposition of $M_{\pi}$)
$\forall z\in\mathbb{R}^d$, if there exist $F(s,a,z): S\times A\times \mathbb{R}^d\to \mathbb{R}^d$, $B(s): S\to \mathbb{R}^d$, $\pi_z(s)=\pi(s,z): S\times \mathbb{R}^d\to A$, and a distribution $\rho: S\to \mathbb{R}$ such that
$$
M_{\pi_z}(X|s,a) = \int_{s'\in X}F(s,a,z)^TB(s')\rho(s')\mathrm{d}s' = F(s,a,z)^T\mathbb{E}_{s'\sim\rho,s'\in X}[B(s')]
$$
then when $z=\mathbb{E}_{s\sim\rho}[B(s)r(s)]$, we have $Q^{\pi_z}(s,a)=F(s,a,z)^Tz$.
**Proof**:
$$
\begin{aligned}
Q^{\pi_z}(s,a) =&\ \int_{s'\in S}M_{\pi_z}(s'|s,a)r(s')\mathrm{d}s'\\
=&\ \int_{s'\in S}F(s,a,z)^TB(s')\rho(s')r(s')\mathrm{d}s'\\
=&\ F(s,a,z)^T\mathbb{E}_{s\sim \rho}[B(s)r(s)] = F(s,a,z)^Tz
\end{aligned}
$$
---

In this way, we have mapped the reward function $r$ entirely into $\mathbb{R}^d$, so that updating the entire model does not depend on $r$.
### Theorem 1 (FB Constraints and Unsupervised RL)
Suppose there exist $F(s,a,z): S\times A\times \mathbb{R}^d\to \mathbb{R}^d$, $B(s): S\to \mathbb{R}^d$, and $\pi_z(s): S\times \mathbb{R}^d\to A$ such that $\forall z\in\mathbb{R}^d, s,s'\in S, a\in A, X\subset S$:
$$
\tag{2}M_{\pi_z}(X|s,a)=F(s,a,z)^T\mathbb{E}_{s'\sim\rho, s'\in X}[B(s')]
$$
$$
\tag{3}\pi_z(s)=\argmax_{a\in A}F(s,a,z)^Tz
$$

{% spoiler "Alternative Formulation" %}
$$
\begin{cases}
M_{\pi_z}(s'|s,a)=F(s,a,z)^TB(s')\rho(s')\\
\pi_z(s)=\argmax_{a\in A}F(s,a,z)^Tz
\end{cases}
$$
{% endspoiler %}
For any reward function $r: A\to \mathbb{R}$, setting $z=\mathbb{E}_{s\sim\rho}[B(s)r(s)]$ guarantees that $\pi_z$ is an optimal policy for the $\text{MDP}=\{S,A,r,P,\mu\}$.
**Proof:** By Proposition 2, $\pi_z(s)=\argmax_{a\in A}Q^{\pi_z}(s,a)$, which means $\pi_z(s)$ is an optimal policy.

---

Thus we have obtained the representation constraint $(2)$ and the policy optimization objective $(3)$. Equation $(3)$ can be solved with standard RL algorithms (PPO, TD3, SAC, etc.), while Equation $(1)$ requires deriving a loss function from the Bellman equation (analogous to the Q-learning loss in DQN).

### Definition 2 (FB Loss)
Parameterizing $F$ and $B$ with neural networks having parameters $\theta$ and $\omega$, the FB loss is defined as
$$
\begin{aligned}
\mathcal{L}_{FB}(\theta,\omega):=&\ \frac{1}{2}\left[\mathbb{E}_{\substack{s'\sim p(\cdot|s,a),a'\sim\pi(\cdot|s')\\s''\sim\rho,s''\in X}}\left[F_{\theta}(s,a,z)^TB_{\omega}(s'')-\gamma\bar{F}_{\theta}(s',a',z)^T\bar{B}_{\omega}(s'')\right]\right]^2 \\
&\qquad - F_{\theta}(s,a,z)^T\mathbb{E}_{\substack{s'\sim\rho\\s'\in X}}[B_{\omega}(s')]
\end{aligned}
$$
**Explanation**: Substituting the FB representation $(2)$ of $M^{\pi}$ into its Bellman equation $(1)$, we aim to minimize the Bellman residual as our optimization objective—namely, taking the left-hand side as the current network, subtracting the target estimate on the right-hand side, and taking the squared $\ell_2$ norm as the loss for the current parameters (where $\bar{F}, \bar{B}$ denote the target networks from the previous update):
$$
\begin{aligned}
\mathcal{L}(\theta,\omega) =&\ \left[F_{\theta}(s,a,z)\mathbb{E}_{\substack{s'\sim\rho\\s'\in X}}[B_{\omega}(s')]-P(X|s,a)-\gamma\mathbb{E}_{\substack{s'\sim p(\cdot|s,a)\\a'\sim\pi(\cdot|s')}}\bar{F}_{\theta}(s',a',z)\mathbb{E}_{\substack{s''\sim\rho\\s''\in X}}[\bar{B}_{\omega}(s'')]\right]^2\\
=&\ \left[\mathbb{E}_{\substack{s'\sim p(\cdot|s,a),a'\sim\pi(\cdot|s')\\s''\sim\rho,s''\in X}}[F_{\theta}(s,a,z)B_{\omega}(s'')-\gamma\bar{F}_{\theta}(s',a',z)\bar{B}_{\omega}(s'')]\right]^2\\
&\quad -2P(X|s,a)F_{\theta}(s,a,z)\mathbb{E}_{\substack{s'\sim\rho\\s'\in X}}[B_{\omega}(s')] - 2\gamma P(X|s,a)\mathbb{E}_{\substack{s'\sim p(\cdot|s,a)\\a'\sim\pi(\cdot|s')}}\bar{F}_{\theta}(s',a',z)\mathbb{E}_{\substack{s''\sim\rho\\s''\in X}}[\bar{B}_{\omega}(s'')]
\end{aligned}
$$
Minimizing over $\theta,\omega$ eliminates the third term; taking $X$ over trajectory segments yields, for transitions $(s,a,s')$,
$$
\begin{aligned}
\min_{\theta,\omega}\mathcal{L}_{FB}(\theta,\omega)\iff&\ \min_{\theta,\omega}\frac{1}{2}\left[\mathbb{E}_{\substack{s'\sim p(\cdot|s,a),a'\sim\pi(\cdot|s')\\s''\sim\rho,s''\in X}}\left[F_{\theta}(s,a,z)^TB_{\omega}(s'')-\gamma\bar{F}_{\theta}(s',a',z)^T\bar{B}_{\omega}(s'')\right]\right]^2 \\
&\qquad\qquad - F_{\theta}(s,a,z)^T\mathbb{E}_{\substack{s'\sim\rho\\s'\in X}}[B_{\omega}(s')]
\end{aligned}
$$

---
Given a batch of size $n$, we can sample transitions corresponding to $z_i$, $(s_i,a_i,s'_i,z_i),\cdots$, sample $a'_i\sim \pi(\cdot|s_i,z_i)$, and compute the empirical loss:
$$
\mathcal{L}_{FB}(\theta,\omega) = \frac{1}{n(n-1)}\sum_{i\neq j}\left[F_{\theta}(s_i,a_i,z_i)^TB_{\omega}(s_j)-\gamma\bar{F}_{\theta}(s'_i,a'_i,z_i)^T\bar{B}_{\omega}(s_j)\right]^2 - \frac{1}{n}\sum_{i}F_{\theta}(s_i,a_i,z_i)^TB_{\omega}(s'_i)
$$

## Theoretical Derivation of the Imitation Regularizer
Although the derivation above already optimizes $F_{\theta}, B_{\omega}, \pi_{\phi}$, there is no guarantee that policies $\pi_{\phi}$ generated from random sampling can explore a sufficiently broad set of states in the state space. Therefore, we introduce a sufficiently large expert dataset to guide $\pi_{\phi}$ so that it can explore the state space thoroughly.

> The expert dataset consists solely of states, denoted $M=\{(s_1,\cdots,s_{l(\tau)})\}=\{\tau\}$.

**Intuition**: Why does an expert dataset $M=\{\tau\}$ help explore more states? Consider any given state $s$. For a problem such as robot balancing, different policies clearly vary in quality, and an expert selects the right policies so that $s$ is visited more reliably—which also indicates that those policies are more stable. Consequently, this induces a joint distribution over state $s$ and policy $\pi$, denoted $p_{M}(s,\pi)$. Since policy $\pi$ cannot be fed directly into a neural network, $\pi$ is projected onto a low-dimensional vector $z\in\mathbb{R}^d$, turning the joint distribution into $p_{M}(s,z)$.
> The policy neural network $\pi(\cdot|s,z)$ can take both $z$ and $s$ together as network inputs.

<center>
<img src="/figures/computer/RL/forward_backward_representations/pi_s_distribution.jpg" alt="Understanding the joint distribution of Pi and s" width="400" />
<br>
Understanding the joint distribution of Pi and s
</center>

Similarly, for $\pi_{\phi}(\cdot|s,z)$ there is a corresponding joint distribution $p_{\pi_{z}}(s,z)$: for each $s$, there is an induced distribution of policies in the low-dimensional space. If we want $\pi_{\phi}$ to resemble expert policies and explore more states, we want $p_{\pi_z}(s,z)$ to approximate $p_{M}(s,z)$.

We can measure this discrepancy using $KL$ divergence; however, since $p_{M}(s,z)$ is difficult to estimate accurately, we adopt a GAN-style approach (essentially minimizing the Jensen–Shannon (JS) divergence). We introduce a discriminator network $D_{\psi}:S\times \mathbb{R}^d\to [0,1]$ to distinguish whether a pair $(s,z)$ comes from $p_{M}(\cdot|s,z)$ rather than $p_{\pi_{\phi}}(\cdot|s,z)$, while our policy $\pi_{\phi}$ aims to bring $p_{\pi_{\phi}}(\cdot|s,z)$ close to $p_M(\cdot|s,z)$ to fool $D_{\psi}$. This discriminator training objective can be written as the following GAN loss:
$$
\begin{aligned}
\mathcal{L}_{discriminator}(\psi) =&\ -\mathbb{E}_{(s,z)\sim p_{M}}[\log(D_{\psi}(s,z))]-\mathbb{E}_{(s,z)\sim p_{\pi_\phi}}[\log(1-D_{\psi}(s,z))]\\
=&\ -\mathbb{E}_{s\sim M}\left[\log(D_{\psi}(s,\mathbb{E}_{s'\sim\tau(s)}[B(s')])\right] -\mathbb{E}_{z\sim\upsilon,s\sim \rho^{\pi_z}}[\log(1-D_{\psi}(s,z))]
\end{aligned}
$$
This objective admits the theoretical optimal discriminator $D^*(s,z)=\frac{p_{M}(s,z)}{p_{M}(s,z)+p_{\pi_z}(s,z)}$.
> Proof hint: differentiate $p_{M}\log D+p_{\pi_z}\log(1-D)$ with respect to $D$ and set the derivative to $0$.

The goal of $\pi_z=\pi_{\phi}(\cdot|s,z)$ is to fool $D$, which corresponds to maximizing the following reward:
$$
\max r(s,z) = \log\frac{p_{M}(s,z)}{p_{\pi_z}(s,z)} = \log\frac{D^*}{1-D^*} \approx \log\frac{D_{\psi}}{1-D_{\psi}}
$$

Using temporal-difference (TD) learning to estimate the discounted return of this reward, let $Q_{\eta}(s,a):S\times A\to \mathbb{R}$ denote what can be called the imitation return; the corresponding critic loss is
$$
\mathcal{L}_{critic}(\eta) = \mathbb{E}_{\substack{(s,a,s')\sim D_{online}\\z\sim \upsilon,a'\sim\pi_z(\cdot|s')}}\left[\left(Q_{\eta}(s,a,z)-\log\frac{D_{\psi}(s',z)}{1-D_{\psi}(s',z)}-\gamma \bar{Q}_{\eta}(s',a',z\right)^2\right]
$$
Adding the imitation Q-value $Q$ as a regularization term to Equation $(3)$ yields the FB-CPR actor loss:
$$
\tag{4}\mathcal{L}_{actor}(\phi) = \mathbb{E}_{\substack{s\sim D,z\sim\upsilon\\a\sim\pi_{\psi}(\cdot|s,z)}}\left[F_{\theta}(s,a,z)^Tz+\alpha Q_{\eta}(s,a,z)\right]
$$
In summary, we have defined the 4 primary loss functions:
- $\mathcal{L}_{FB}(\theta,\omega)$: optimizes $F_{\theta}(s,a,z)$ and $B_{\omega}(s)$
- $\mathcal{L}_{discriminator}(\psi)$: optimizes the discriminator $D_{\psi}(s,z)$
- $\mathcal{L}_{critic}(\eta)$: optimizes the imitation return estimator $Q_{\eta}(s,z)$
- $\mathcal{L}_{actor}(\phi)$: optimizes the policy $\pi_{\phi}(\cdot|s,z)$

## Training Pipeline

### 1. Online Data Collection
Suppose we maintain an online replay buffer $\mathcal{D}_{online}$ alongside an unlabeled expert dataset $\mathcal{M}$ providing high-quality trajectories. We randomly sample policies from both sources with probabilities $\tau_{online}$ and $\tau_{unlabled}$, respectively, with each sampled rollout having length $T$.

By sampling $z$ and executing the corresponding policy $\pi_{\phi}(\cdot,z)$, we collect trajectories and add them to $\mathcal{D}_{online}$. Here, $z$ can be sampled from three different sources:
$$
\begin{gathered}
z=\begin{cases}
B(s),&\quad s\sim \mathcal{D}_{online}, &\ \text{with probability }\tau_{online},\\
\frac{1}{T}\sum_{t=1}^TB(s_t),&\quad \{s_1,\cdots,s_{T}\}\sim \mathcal{M},&\quad \text{with probability }\tau_{unlabled},\\
\sim\mathcal{N}(0,I_d),&\quad &\quad \text{with probability }1-\tau_{online}-\tau_{unlabled}.
\end{cases}\\
z\gets\sqrt{d}\frac{z}{||z||_2}, \text{ interact with the environment using }\pi_{\phi}(\cdot,z)\text{ for }T\text{ steps, and store the data in } \mathcal{D}_{online}
\end{gathered}
$$

### 2. Trajectory Sampling and Encoding Expert Policies
### 3. Computing the Discriminator Loss
### 4. Resampling Latent Features for Online Data
### 5. Computing FB, Regularization, and Policy Losses, and Updating Networks
