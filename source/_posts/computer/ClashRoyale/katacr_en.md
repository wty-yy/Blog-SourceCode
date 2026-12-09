---
title: "Undergraduate Thesis: Non-Embedded Reinforcement Learning for Card Game AI"
hide: true
lang: en
math: true
abbrlink: 12073-en
date: 2024-06-04 15:30:36
index_img:
banner_img:
category:
tags:
---

> Code: [KataCR](https://github.com/wty-yy/KataCR), Image Dataset (segmented sprites & classification images): [Clash-Royale-Detection-Dataset](https://github.com/wty-yy/Clash-Royale-Detection-Dataset), Offline Dataset: [Clash-Royale-Replay-Dataset](https://github.com/wty-yy/Clash-Royale-Replay-Dataset)

This post gives a brief overview of the pipeline and algorithmic details of my undergraduate thesis. First, here is the full thesis PDF for reference (it contains quite a bit of redundant material):

{% pdf /file/基于非嵌入式强化学习的卡牌游戏AI研究（终版）.pdf pdf %}

English paper (submitted to [ICIRA 2024](http://icira2024.org/)):

{% pdf /file/Playing_Non-Embedded_Card-Based_Games_with_Reinforcement_Learning.pdf pdf %}

Final defense slides:

{% pdf /file/毕设结题ppt.pdf pdf %}

This article follows the structure of the thesis: generative object detection dataset construction, visual perception fusion, and policy model design.

YOLOv8 object detection results:
<div align="center">
  <img src="https://github.com/wty-yy/picture-bed/blob/master/1.gif?raw=true" width="49%">
  <img src="https://github.com/wty-yy/picture-bed/blob/master/2.gif?raw=true" width="49%">
</div>

Real-time match evaluation of the agent:
<div align="center">
  <img src="https://github.com/wty-yy/picture-bed/blob/master/2_eval.gif?raw=true" width="100%">
</div>

# Overall System Architecture

![Overall architecture](https://github.com/wty-yy/KataCR/blob/master/asserts/figures/framework.jpg?raw=true)

"Non-embedded" means directly perceiving raw frames from a smartphone screen without hooking into game internals. The data pipeline works as follows: the phone connects to a PC via USB, and Scrcpy streams the screen video to a V4L2 virtual video device in the Linux kernel ([Scrcpy-V4L2](https://github.com/Genymobile/scrcpy/blob/master/doc/v4l2.md)). OpenCV in Python reads each frame as a `np.ndarray`, feeds different regions of the image into dedicated pre-perception models, fuses the outputs via a perception fusion module into state features, and finally passes those features to the policy model to select actions.

# Object Detection Dataset Construction

![Object detection dataset construction pipeline](https://github.com/wty-yy/KataCR/blob/master/asserts/figures/detection_dataset_building.png?raw=true)

Building an object detection dataset is tedious manual work, but we can leverage the [Segment Anything Model (SAM)](https://github.com/facebookresearch/segment-anything) to greatly reduce the effort of creating sprite cutouts. Reading clockwise from the top left:

1. We start from raw gameplay video frames and manually annotate target objects (or use an existing detection model for assisted labeling followed by manual refinement). This yields labeled real-stream data; because the volume is small, it is reserved as the validation set.
2. Next, we feed the original frames and bounding boxes into SAM for foreground segmentation, manually filter the segmented cutouts (which still involves substantial Photoshop touch-ups for fine details), and merge cutouts across classes to obtain a sprite cutout dataset (covering 154 classes).
3. Finally, a generative dataset synthesis algorithm composes training data for object detection. Once a new detector is trained on this synthetic dataset, it is used in the next round of assisted annotation.

## Generative Dataset Algorithm
The synthesis algorithm is layer-based: different sprite classes are assigned to different layer levels and composited onto a blank arena background from lowest to highest layer. The rendering code is in [`generation.py`](https://github.com/wty-yy/KataCR/blob/master/katacr/build_dataset/generator.py), and all configuration parameters are in [`generation_config.py`](https://github.com/wty-yy/KataCR/blob/master/katacr/build_dataset/generation_config.py).

| Layer Level | Sprite Category |
| - | - |
| 0 | Ground spells, ground background elements |
| 1 | Ground troops, towers |
| 2 | Air troops, air spells |
| 3 | Remaining detection targets, aerial background elements |

The generation steps are as follows:
1. Background selection: Randomly sample a clean arena image from the dataset with all towers, troops, and UI text removed.
2. Background augmentation: Place non-target background elements onto the canvas for data augmentation, such as elixir droplets when troops are defeated, or random butterflies and flowers in the arena.
3. Tower placement: At the six fixed tower slots (three per side), randomly spawn intact or destroyed towers along with randomly sampled hit-point bars.
4. Troop placement: Sample classes inversely proportional to their prior generation counts using the distribution $\left\{\frac{1}{n_{c_i}-n_{\min}+1}\right\}_{i=1}^{|C|}$, where $n_{c_i},(c_i\in C)$ is the total number of times cutouts of class $c_i$ have been generated so far and $n_{\min} = \min\{n_{c_i}\}_{i=1}^{|C|}$. Spawn coordinates are sampled from a dynamic spatial probability distribution across the arena, paired with randomly sampled level, HP, elixir, and deployment clock overlays.

After inserting all units, we obtain an ordered candidate list $U$ in insertion order. Because placed cutouts may overlap heavily, we introduce a maximum occlusion threshold $\alpha$: if the occluded area of a unit exceeds $\alpha$ times its own cutout area, that occluded unit is discarded. After filtering, the remaining units are rendered in layer order, and bounding boxes for all target classes $C$ are recorded for detector training.

![Pseudocode of the generative algorithm](/figures/computer/ClashRoyale/katacr/生成算法伪代码.png)

Below are synthetic samples generated with $20$ units: from left to right, small cutouts with $\alpha=0.5$, large cutouts with $\alpha=0.5$, and large cutouts with $\alpha=0.8$.
<div align="center">
  <img src="/figures/computer/ClashRoyale/katacr/nu20,small,0.5.jpg" width="32%">
  <img src="/figures/computer/ClashRoyale/katacr/nu20,big,0.5.jpg" width="32%">
  <img src="/figures/computer/ClashRoyale/katacr/nu20,big,0.8.jpg" width="32%">
</div>

Synthetic samples generated with $40$ units: from left to right, small cutouts with $\alpha=0.5$, large cutouts with $\alpha=0.5$, and large cutouts with $\alpha=0.8$.
<div align="center">
  <img src="/figures/computer/ClashRoyale/katacr/nu40,small,0.5.jpg" width="32%">
  <img src="/figures/computer/ClashRoyale/katacr/nu40,big,0.5.jpg" width="32%">
  <img src="/figures/computer/ClashRoyale/katacr/nu40,big,0.8.jpg" width="32%">
</div>

## Dataset Analysis
1. Generative dataset cutouts: 154 classes in total, including 150 detection target classes, comprising 4,654 sprite cutouts. The size distribution across all target cutouts is shown below.
2. Object detection validation set: 6,939 manually annotated frames containing 116,878 bounding boxes (an average of 17 boxes per image). All validation frames are annotated frame-by-frame from real gameplay streams, whereas model training uses exclusively synthetic data, making this real dataset an ideal validation benchmark.

![Sprite cutout size distribution](https://github.com/wty-yy/Clash-Royale-Detection-Dataset/blob/master/asserts/segment_size.png?raw=true)

## YOLO Object Detection Training
For object detection, we used our custom implementation of [YOLOv5](https://github.com/wty-yy/KataCV/tree/master/katacv/yolov5) and a modified [YOLOv8](https://github.com/wty-yy/KataCR/blob/master/asserts/yolov8_modify.md). Each training set consists of 20,000 synthetic images, trained to convergence within at most 80 epochs. Data augmentations include HSV jitter, image rotation, horizontal/vertical translation, scaling, and horizontal flipping, with parameters listed below.

| Augmentation Type | Parameter Range | Unit |
| - | - | - |
| HSV jitter | $\pm (0.015, 0.7, 0.4)$ | Scale factor |
| Rotation | $(-5, 5)$ | Degrees |
| Horizontal & vertical translation | $(-0.05, 0.05)$ | Scale factor |
| Scaling | $(-0.2, 0.2)$ | Scale factor |
| Horizontal flip | $0.5$ | Probability |


Experimental results are shown in Table 4-1 below, with columns explained as follows:
1. Model name: The letter after the hyphen indicates model size (`l` for large, `x` for extra-large). `YOLOv8-l` $\times n$ denotes an ensemble of $n$ `YOLOv8-l` sub-models, each responsible for detecting a subset of classes partitioned by the dividing lines in the figure above; their predictions are merged via NMS with an IoU threshold of 0.6.
2. Inference speed: Evaluated with batch size 1. `FPS` is measured on a GeForce RTX 4090 during validation with a confidence threshold of 0.001. For live video stream inference, the confidence threshold is raised to 0.1 and ByteTrack is applied for multi-object tracking and box filtering; `FPS(T)` reports the tracking-enabled inference speed on a GeForce RTX 4060 Laptop GPU.

Balancing tracking-enabled speed `FPS(T)` and small-object accuracy `mAP(S)`, we selected `YOLOv8-l` $\times 2$ as our final object detector.

![YOLO model comparison results](/figures/computer/ClashRoyale/katacr/YOLO模型对比测试结果.png)

# Visual Perception Feature Extraction

Our visual perception pipeline runs three models in parallel ([PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR), [YOLOv8](https://github.com/ultralytics/ultralytics), and ResNet) as stage-one feature extractors to obtain three types of raw cues at each timestep: remaining match time (OCR), arena bounding boxes (YOLO), and current hand cards plus total elixir (image classifier). Below we describe how the feature extractor converts these raw cues into RL inputs—namely State, Action, and Reward features.

<div align="center">
<img src="/figures/computer/ClashRoyale/katacr/introduction.png" width="32%">
</div>

## State Features
The state representation contains four components:
1. Elapsed match duration $time$, read directly via OCR from the top-right corner;
2. Arena unit information $s_t^{img}$, detected in the central arena by YOLOv8 and refined via the relational association reasoning described below (encoding unit class, position, faction/side, and health bar patch);
3. Hand card information $s_t^{card}$, a 4-dimensional vector representing the card class in each hand slot (note that when a card is dragged out onto the arena without yet being released, its hand slot remains non-empty);
4. Elixir count $elixir$, read directly from the elixir digit at the bottom.

State feature extraction relies on two key mechanisms, both implemented simply by adding a temporal memory buffer to the perception fusion module.

### Relational Association Reasoning
<div align="center">
  <img src="/figures/computer/ClashRoyale/katacr/关联性推理.png" width="40%">
</div>

Because level tags and health bars are much easier to detect reliably than full troop bodies—and every troop **has a unique corresponding level and HP indicator** whose relative offset to the troop remains largely constant—we can use previously associated level and HP boxes to recover or correct a troop's bounding box when the detector misses it, misclassifies its unit type, or flips its faction, as illustrated above.

Once the model links Troop 1 with its level and HP indicators in frame 1, even if the detector fails to detect Troop 1 in frames 2 and 3, object tracking and cross-frame memory allow relational association reasoning to infer the troop's true position from its tracked level or HP bar.

### Erroneous Action Priors
<div align="center">
  <img src="/figures/computer/ClashRoyale/katacr/错误动作先验信息.png" width="80%">
</div>

Before an action is executed, the state features must not contain any **prior cues directly revealing that upcoming action**. Otherwise, imitation learning will cheat by predicting the action from that visual cue—cues that do not exist in real online interaction (such as the card placement ghost preview or an early elixir drop)—causing the agent to fail at test time, as shown above.

Handling the placement ghost is straightforward: a ghost preview only appears while dragging/placing a card and always displays the card's name label directly above it, so we can filter out the ghost whenever the recognized text label matches the detected unit class. The second issue arises because action-frame detection relies on YOLO spotting the elixir-spend animation, which lags slightly behind the actual spend; we resolve this by shifting the recorded action backward to the exact frame where the OCR-recognized elixir count drops.

## Action Features
The action representation consists of two components:
1. The 2D deployment coordinates $\boldsymbol{x}$ of the executed action;
2. The hand-slot/card identifier $card$ played in the action.

As noted in [Erroneous Action Priors](./#erroneous-action-priors), due to the lag in YOLO-based action recognition, an action detected at frame 3 must be shifted back to frame 2 (where the elixir digit abruptly drops).

## Reward Features
The reward function is designed as follows:

The reward signal is a scalar $r\in\mathbb{R}$. Using OCR to read the exact HP of every friendly and enemy tower, let $h_{i}^{\text{bel}}, (i\in\{0,1,2\},\text{bel}\in\{0,1\})$ denote tower HP, where $i=1,2$ correspond to the left and right Princess Towers, $i=0$ corresponds to the King Tower, and $\text{bel}=0,1$ indicate friendly and enemy towers, respectively. Let $\Delta h_{i}^{\text{bel}}$ be the HP decrease between the previous and current frames, and $H_{i}^{\text{bel}}$ be the tower's maximum HP. We define four reward terms:

1. Tower HP reward:
$$
r_{tower} = \sum_{\text{bel}=0}^1\sum_{i=0}^2(-1)^{\text{bel}+1}\frac{\Delta h_{i}^{\text{bel}}}{H_{i}^{\text{bel}}}
$$

2. Tower destruction reward $r_{distory}$: Grants $(-1)^{\text{bel}+1}$ when a Princess Tower is destroyed, and $3$ times that value when a King Tower is destroyed.

3. King Tower activation reward $r_{activate}$: When both Princess Towers are still standing and a King Tower takes damage for the first time, grants $(-1)^{\text{bel}}~0.1$.

4. Elixir overflow penalty $r_{elixir}$: While total elixir remains capped at maximum, applies a penalty of $0.05$ every $1$ second.

Combining all terms gives the total reward:
$$
r = r_{tower} + r_{destory} + r_{activate} + r_{elixir}
$$

# Policy Model
## State Space
The policy model's state input has two parts:
1. A grid-structured unit tensor $S^{img}\in\mathbb{R}^{18\times 32\times 15}$. At row $i$ and column $j$, the feature vector $\boldsymbol{z}_{ij}:=(S^{img})_{ij}\in\mathbb{R}^{15}$ encodes $4$ attributes for the unit occupying that cell: $(\boldsymbol{z}_{ij})_{1:8}$ is the class embedding, $(\boldsymbol{z}_{ij})_9$ is the faction indicator, $(\boldsymbol{z}_{ij})_{10:12}$ encodes the HP bar image, and $(\boldsymbol{z}_{ij})_{13:15}$ encodes other bar-like indicators;
2. A global vector $\boldsymbol{s}^{card}\in\mathbb{R}^6$ encoding two global features: $(\boldsymbol{s}^{card})_{1:5}$ represents the current hand cards, and $(\boldsymbol{s}^{card})_6$ represents total elixir.

The policy model's action input has two parts:
1. $\boldsymbol{a}^{pos}\in\mathbb{R}^2$, the deployment grid coordinates;
2. $a^{select}\in\mathbb{R}$, the selected card slot index.

## Prediction Target Design and Resampling
Actions in the offline replay dataset are extremely sparse: only $4\%$ of frames contain an action, while all other frames are no-ops. Directly predicting actions frame-by-frame creates a severe long-tail imbalance that collapses the policy into predicting no-ops almost everywhere. To turn sparse discrete events into a dense continuous target, we introduce delayed action prediction: for frame $i$, let $j$ be the nearest action frame at or after $i$, and let $T_{delay}$ be the maximum lookahead horizon; every non-action frame is assigned a delay target $a^{delay}_{i} = \min\{j-i, T_{delay}\}$.

When sampling trajectories from the offline dataset, we further apply importance resampling to counter long-tail skew. Let $N$ be the total number of frames and $N_{action}$ the number of action frames, so the action ratio is $r_a:=N_{action} / N$. If the $i$-th action occurs at frame $t_i$, then for every frame $j\in\{t_{i},\cdots,t_{i+1}-1\}$, its resampling weight is
$$
s_j = \max\left\{\frac{1}{1-r_a}, \frac{1}{r_a(j-t_i+1)}\right\},\quad (t_i\leqslant j\leqslant t_{i+1})
$$
The sampling distribution over trajectory end frames is then $\left\{\frac{s_j}{\sum_{j=1}^{N}s_j}\right\}_{j=1}^N$. The figure below illustrates the resampling weights and delay prediction targets along a sample trajectory from the offline dataset.

![Resampling weights and delay targets](/figures/computer/ClashRoyale/katacr/重采样.png)

## Policy Model Design

![Policy model architecture](https://github.com/wty-yy/KataCR/blob/master/asserts/figures/policy_model.png?raw=true)

We adopt a StARformer-based architecture. StARformer extends Decision Transformer (DT) to visual state inputs: following ViT, it tokenizes spatial patches and feeds them into a spatial Cross-Attention Transformer (left), then passes the aggregated spatial representations into a temporal Causal-Attention Transformer to predict actions (whereas DT only includes the temporal Transformer).

> For an explanation of Cross-Attention and Causal-Attention, see [Reproducing a Transformer-Based miniGPT Model in JAX - Attention Mechanism](/posts/9164-en/).

Note one implementation detail: tokens from the same timestep are allowed to attend to each other (implemented simply by modifying the attention mask).

## Model Training

We define the training loss as

$$
\mathcal{L} =
\sum_{\substack{i=1\\}}^N\mathbb{I}_{a_i^{delay} < T_{delay}}\left[\mathcal{L}_{\text{CE}}(\hat{\boldsymbol{a}}_i^{pos}, \boldsymbol{a}_i^{pos})+
\mathcal{L}_{\text{CE}}(\hat{a}_i^{select}, a_i^{select}) +
\mathcal{L}_{\text{CE}}(\hat{a}_i^{delay}, a_i^{delay})\right],
$$
where $T_{delay},\boldsymbol{a}_i^{pos},a_i^{select},a_i^{delay}$ denote the maximum delay threshold, target deployment coordinates, selected card slot, and deployment delay, respectively. Notice that gradients are computed only for frames within each trajectory satisfying $a_i^{delay} < T_{delay}$.

![Policy model comparison](/figures/computer/ClashRoyale/katacr/决策模型对比.png)

The table above reports the highest average reward over 20 evaluation episodes among the first 10 training checkpoints for each model. Switching from discrete to continuous delay prediction improves performance by 37%, and scaling the StARformer depth from 2L to 3L yields a further 24% gain. The columns represent:

- Horizon $L$: Input trajectory length in [Policy Model Design](./#policy-model-design).
- Checkpoint Epoch: The checkpoint index (among the first $10$) achieving the highest evaluation reward.
- Total Reward: Cumulative reward computed using the [Reward Features](./#reward-features) formula.
- Match Duration: Average duration of each evaluated match.
- Action Count: Number of valid actions executed per match by the agent.

Evaluation hardware setup: HarmonyOS smartphone, Ubuntu 24.04 LTS PC with AMD R9 7940H CPU and GeForce RTX 4060 Laptop GPU. Average policy inference latency is 120 ms, and visual perception fusion takes 240 ms.

The validation reward curves across the first $10$ training checkpoints for selected models are shown below.
![Validation curves](/figures/computer/ClashRoyale/katacr/验证曲线.png)

# Future Work

The resulting agent still fell far short of the average human player level targeted in the thesis proposal, achieving **less than a 5% win rate** against the built-in AI. The primary bottleneck lies in offline reinforcement learning itself.

Even on classic Atari benchmarks, the strongest offline RL StARformer models reach less than 20% of the performance of online DQN or PPO and suffer from **high variance**. Unable to interact directly with the environment, offline RL explores roughly 1,000x fewer states than online algorithms. Even though **this thesis trained on 100,000 frames** (8 hours of gameplay), vast regions of the state space remained unseen, preventing the policy from making optimal decisions in novel situations.

With only two weeks remaining for policy model design near the end of the thesis, offline RL was chosen as a conservative way to validate end-to-end feasibility under the non-embedded constraint.

**Next steps**: Redesign the policy pipeline by running an Android emulator plus the perception fusion module on Windows, streaming the fused features to Linux over TCP/UDP, and training an online agent using an LSTM backbone with PPO.
