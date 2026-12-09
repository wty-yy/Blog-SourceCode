---
title: Reproducing YOLOv5 from Scratch in JAX
hide: true
lang: en
math: true
abbrlink: 10056-en
date: 2024-01-17 12:59:25
index_img:
banner_img:
category:
 - CVPR
tags:
---

> Prerequisites: [YOLOv1 Notes](/posts/1018-en/), [YOLOv2 & v3 Notes](/posts/50137-en/), [YOLOv4 Notes](/posts/40875-en/)

## Review of YOLOv1 to YOLOv4

### YOLOv1

We learned the basic framework of YOLO (a one-stage end-to-end model): an image of size $H\times W$ is divided by a stride $s$ (in pixels) into a $(H/s)\times (W/s)=: S\times S$ grid (assuming equal input height and width, so the grid size can be denoted as $S\times S$). Each grid cell contains $B=2$ predicted bounding boxes, and each box is responsible for predicting **bounding boxes whose center falls inside that grid cell**.

A predicted box is determined by at least 6 parameters: $(x,y,w,h,conf,cls)$, where:
- $(x,y)$ are the relative coordinates of the **bounding box center** scaled by the stride $s$, with the top-left corner of the grid cell containing the center as the origin (clearly $x,y\in[0,1]$);
- $(w,h)$ are the **width and height of the bounding box** scaled relative to the stride $s$;
- $conf$ denotes $\text{Pr}(Object)\cdot \text{IOU}_{pred}^{true}$, i.e., the Intersection over Union (IOU) between the predicted box and the ground-truth box;
- $cls$ denotes the class to which the predicted box belongs.

The loss function uses MSE throughout, with only $(w,h)$ taking the square root. The loss function is:
$$
\begin{aligned}
&\ \lambda_{coord}\sum_{i=0}^{S^2}\sum_{j=0}^{B}\mathbb{1}_{ij}^{obj}\left[
\substack{
\displaystyle
(x_i-\hat{x}_j)^2+(y_i-\hat{y}_j)^2\\
\displaystyle
+\left(\sqrt{w_i}-\text{sign}(\hat{w}_j)\sqrt{|\hat{w}_j|}\right)^2+\left(\sqrt{h_i}-\text{sign}(\hat{h}_j)\sqrt{|\hat{h}_j|}\right)^2
}
\right]\\
+ &\ \sum_{i=0}^{S^2}\sum_{j=0}^B\mathbb{1}_{ij}^{obj}(1-\hat{c}_j)^2 + \lambda_{noobj}\sum_{i=0}^{S^2}\sum_{j=0}^B\mathbb{1}_{i}^{noobj}(0-\hat{c}_j)^2\\
+ &\ \sum_{i=0}^{S^2}\mathbb{1}_{i}^{obj}\sum_{c=0}^{C}\bigg(p_i(c)-\hat{p}_i(c)\bigg)^2
\end{aligned}
$$

Here $\mathbb{1}_{ij}^{obj}\in\{0,1\}$ equals $1$ if and only if a ground-truth box exists in grid cell $i$ and predicted box $j$ is the one among the two predicted boxes with the larger IOU with the ground-truth box, and $0$ otherwise; $\mathbb{1}_{i}^{noobj}\in{0,1}$ equals $1$ if and only if grid cell $i$ contains no ground-truth box, and $0$ otherwise. (Simply put, these two boolean variables indicate whether the current grid cell contains a ground-truth box.)

The YOLOv1 backbone uses DarkNet-24, modified from VGG, with LeakyReLU activations.

### YOLOv2, YOLOv3

YOLOv3 introduced substantial improvements over YOLOv1, essentially establishing the foundational architecture for subsequent YOLO models:

1. Model architecture: A Neck structure is added after the Backbone, using a Gaussian-pyramid-style Feature Pyramid Network (FPN) to further extract image features. Instead of YOLOv1's single output head, multiple output heads are used, each producing predictions at a different grid stride, with $B=3$ predicted boxes per grid cell per head. The grid strides are typically $8,16,32$ (corresponding to 3, 4, and 5 downsampling stages via 2D convolutions), commonly referred to as $P3,P4,P5$.

2. **Anchor bounding boxes** are introduced into YOLO: instead of predicting the width and height $(w,h)$ directly, the model predicts **scaling factors relative to a prior bounding box (anchor box)**, $(w_a,h_a)$, which speeds up convergence by incorporating prior information.
Suppose the anchor box has width and height $(A_w,A_h)$; then the predicted box has width and height $(A_ww_a,A_hh_a)$. The anchor dimensions are determined by applying **K-Nearest Neighbors (KNN) to the widths and heights of all bounding boxes across the entire dataset**. Anchors are assigned to output heads in ascending order of area, matching the ascending grid strides (with three output heads and three boxes predicted per grid cell in each head, we need $3\times 3=9$ anchors of different sizes in total).

3. Loss function: Binary Cross-Entropy (BCE) is used for the $(x, y)$ and $conf$ terms, and softmax (categorical cross-entropy) is used for the $cls$ term.

4. Backbone architecture: DarkNet-53, designed based on ResNet, using LeakyReLU activations.

YOLOv3's loss function is similar to YOLOv4's and will not be repeated here.

### YOLOv4

YOLOv4 added many more detailed improvements:

1. Backbone: Incorporates CSPNet (which splits channels in half, applies operations to only one half, and concatenates them back at the end, reducing parameters while stabilizing performance) and uses the Mish activation function.

2. Neck: Replaces FPN with PANet (turning one pyramid into two pyramids with cross-connections between their features) and adds SPP (extracting features with three different `max_pool` sizes `5,9,13` and concatenating the channels).

3. Detection Head: Switches the bounding box loss to CIOU loss, and applies the transformation $\big(2\sigma(\cdot)\big)^2$ to $(w,h)$ to constrain the relative scale factor of anchor boxes to $(0,4)$ (where $\sigma(\cdot)$ is the Sigmoid function). When constructing the loss, **only anchors whose width and height ratios to the ground-truth box are less than $4$ are included**, which also accelerates convergence. BCE is used for the $cls$ loss (solely to remove the suppression of other classes when boosting confidence in one class).

4. Data augmentation: Uses Mosaic augmentation (pick a random center point on a large canvas, randomly sample four images from the dataset, place one in each corner, apply random translation, rotation, and HSV transformations, and finally crop back to the model's input size—making sure bounding boxes are transformed accordingly).

The YOLOv4 loss function can be written as:
$$
\begin{aligned}
\mathcal{L}(\hat{y}, y; \theta) = \sum_{i=1}^W\sum_{j=1}^H\sum_{k}^3&\ \mathcal{1}^{noobj}_{ijk}\lambda_{noobj}\text{BCE}(\hat{c}_{ijk},0)\\
&\ +\mathcal{1}^{obj}_{ijk}\bigg[\lambda_{box}\text{CIOU}(\widehat{box}_{ijk},box_{ijk}) + \lambda_{obj}\text{BCE}(\hat{c}_{ijk},\text{IOU}_{pred}^{true})\\
&\ \qquad\qquad+\lambda_{class}\text{BCE}\bigg(\{\hat{p}_{c_{ijk}}\}, \text{onehot}(class_{ijk}^{true})\bigg)\bigg]
\end{aligned}
$$
where $\hat{y} = (\widehat{box},\hat{c},\{\hat{p}\})$ corresponds to the predicted box's $((x,y,w,h),conf,cls)$.

**Subsequent YOLO models largely adopt this same loss function**, typically setting $\lambda_{noobj}$ and $\lambda_{obj}$ to the same value. In YOLOv5, for an input size of $640\times 640$ and $80$ classes, the hyperparameters are $\lambda_{box}=0.05, \lambda_{obj}=\lambda_{noobj}=1.0, \lambda_{class}=0.5$. When the image size changes, $\lambda_{obj}$ scales proportionally, and when the number of classes changes, $\lambda_{class}$ scales proportionally.

## YOLOv5

Having covered the earlier YOLO algorithms, let us examine the improvements made in YOLOv5:

1. Model optimization: Similar overall architecture to v4, but uses a simplified CSPNet that removes many redundant 1x1 convolutions while maintaining performance (v5: `46,623,741 (186.5 MB)`, v4: `64,407,901 (257.6 MB)`).

2. SPP speed optimization: SPP uses three different `max_pool` sizes (`5,9,13`). The clever trick is that these three sizes can be obtained by repeatedly applying a `max_pool` of size 5 three times, yielding the exact same three outputs while running faster with a smaller kernel size.

Numerous engineering tricks:

1. Because the model size is reduced, the input image resolution can be increased from $442\times 442$ to $640\times 640$, allowing the model to learn finer details.

2. Instead of assigning each ground-truth box center to only one grid cell, two adjacent grid cells can also detect that ground-truth box, increasing the number of positive target boxes.

3. Gradient accumulation: Define a nominal batch size (e.g., $64$). If the actual batch size fed to the model is $32$, accumulate gradients over two steps before performing one parameter update. (Note that each computed total loss must be scaled by a factor of $\dfrac{batchsize}{batchsize_{nominal}}$.)

4. Detection head bias initialization: Following the initialization strategy in Section 3.3 (actually Section 4.1, *Initialization*) of the [Focal Loss paper](https://arxiv.org/pdf/1708.02002.pdf), the detection head biases are initialized using $\log(\pi/(1-\pi))$, where $\pi$ is the average ground-truth proportion for the predicted target across the dataset (since $\pi$ is typically small, $\log(\pi)$ is used as an approximation). For example, in class prediction, $\pi$ for class $c_1$ is the proportion of class $c_1$ bounding boxes in the dataset; in $conf$ prediction, $\pi$ is the ratio of ground-truth boxes predicted by each output head to all predicted boxes in that head.
```python
bias = bias.at[:, 4].set(jnp.log(8 / (args.image_shape[0] / s) * (args.image_shape[1] / s)))  # assume 8 target boxes per image
bias = bias.at[:, 5:].set(jnp.log(0.6 / (args.num_classes - 1 + 1e-6)))  # the distribution for each class in dataset
```

5. Learning rate schedule: During the warmup phase (first 3 epochs), the learning rate for all learnable bias parameters in the model (including those in BatchNorm) goes from $0.1$ to $0.01$, while the learning rate for all other learnable parameters goes from $0$ to $0.01$. Afterward, all learning rates decay linearly from $0.01$ to $0.0001$ (a cosine learning rate schedule can also be tried).

6. Exponential Moving Average (EMA) for validation model parameters: An update strategy that gradually slows down updates to the validation model parameters as training progresses. Given the current training parameters $\theta$ and validation parameters $\tilde{\theta}$, each update of $\theta$ updates $\tilde{\theta}$ as follows:
$$
\tilde{\theta}\gets d_t\tilde{\theta} + (1 - d_t) \theta
$$
where $d_t = d_0\cdot (1 - \exp(-t / \tau))$, $t=1,2,\cdots$ is the number of model updates, and $d_0=0.9999,\tau=2000$. Recall that $d_t = 1 - 1/t$ corresponds to a simple average; exponential averaging can be understood as applying an exponential weighting to averaging, giving larger updates early when $t$ is small and progressively smaller updates later on.

For the architecture diagram, refer to the official [Ultralytics YOLOv5 Architecture](https://docs.ultralytics.com/yolov5/tutorials/architecture_description/):
![YOLOv5-struct](/figures/computer/CVPR/yolov5/YOLOv5-struct.png)

## JAX Implementation

YOLOv5 is reproduced on the COCO dataset. The core code is at [KataCV/yolov5](https://github.com/wty-yy/KataCV/tree/master/katacv/yolov5), organized into the following 16 files:

```bash
- katacv/
  - yolov5/
    - cfg.py  # 模型参数配置文件config
    - logs.py  # 模型callback，打印所需的参数到tensorboar和wandb中
    - loss.py  # 对YOLOv5模型损失函数进行计算，基于输入数据构建target，并对模型参数进行更新
    - model.py  # 搭建YOLOv5模型的Neck和Head部分
    - new_csp_darknet53.py  # 搭建YOLOv5的Backbone部分
    - parser.py  # 使用argparse对超参数指令进行解析
    - predict.py  # 对YOLOv5模型做推断预测，并记录预测结果，用于计算AP@50,AP@75,mAP等指标
    - process_mp4.py  # 使用训练好的YOLOv5模型对mp4文件进行识别
    - train.py  # 对YOLOv5模型进行训练
    - train_state.py  # 定义YOLOv5模型训练状态类TrainState
    - val.ipynb  # 对YOLOv5模型进行验证调试
  - utils/
    - yolo/
      - build_dataset.py  # 对数据集进行读取，并做Mosaic，仿射变换和hsv数据增强
      - predictor.py  # 用于AP指标的计算
      - utils.py  # 和build_dataset相关的函数
    - detection/
      - __init__.py  # 可视化边界框，计算各种IOU，计算NMS
      - utils_ap.py  # 和predictor相关的用于AP指标计算的函数
```

### Training Results

With batch size 32 and image size $640\times 640$, training for $50$ epochs reached 58.6% AP@50, 42.78% AP@75, and 39.92% mAP@[50:95:5]. Total training is scheduled for $300$ epochs (estimated 5.4 days; one epoch of training + validation takes 26 mins on an RTX 4090 and 36 mins on an RTX 4080), awaiting final results (2024.1.18). Training largely converged around epoch 160, with the metrics summarized below (YOLOv5(JAX) shows results at epoch 187):

| Model | P@50 | R@50 | AP50 | AP75 | mAP | Size | FPS |
|---------------|-----|-----|-------|-------|-------|-----|----|
| YOLOv5(JAX)   | 48.57% | 70.2% | 62.97% | 48.11% | 44.64% | 640 | 80 |
| YOLOv4(paper) | NAN | NAN | 65.7% | 47.3% | 43.5% | 608 | 62 |
| YOLOv5(official)$^*$ | 60.24% | 72.38 % | 66.02% | NAN | 47.32% | 640 | 100 |

YOLOv5(official)$^*$ is my own test run of the official YOLOv5 codebase:
```python
python train.py --data coco.yaml --epochs 300 --weights '' --cfg yolov5l.yaml --batch-size 32
```

[Check training result on WandB](https://api.wandb.ai/links/wty-yy/79mc2tt3)

### Implementation Details

There are many subtle details in the implementation, for example:
1. In the CIOU loss, gradients through the $alpha$ coefficient must be stopped (it also remains to be verified whether the coefficient $S$ needs conditional checking and whether gradients through the diagonal length in DIOU can be stopped).
2. In the YOLO loss, after computing the CIOU loss, the gradient of `ciou` must be stopped before using it to compute the `conf` loss.
3. For the bounding box `(x,y,w,h)` in CIOU, $x,y$ are scaled by the stride $s$ relative to the top-left corner of the grid cell, while $w,h$ are $(A_ww_a/s,A_hh_a/s)$, where $(A_w,A_h)$ are the anchor dimensions and $(w_a,h_a)$ are the predicted relative anchor scale factors.
4. After computing each loss term over the targets, take the mean over the non-zero entries.
5. The final output of the detection model has shape $(B,S,S,255)$, where $B$ is the batch size and $S$ is the grid size. Since each grid cell produces 3 predicted boxes, we need to reshape each box's prediction. Be careful **not** to directly `reshape` to $(B,3,S,S,85)$, as that mixes channels across spatial dimensions—we must reshape along the spatial axes first via `reshape(B,S,S,3,85)` and then `transpose(0,3,1,2,4)`. The runs with **noticeably slower training** in the WandB link above were caused by calling `reshape` directly. (Even more absurdly, I made this exact same mistake when reproducing YOLOv4, which ruined its training performance—otherwise I probably wouldn't have moved on to reproducing YOLOv5 🤣)

Below is my code changelog (from the top of [train.py](https://github.com/wty-yy/KataCV/blob/master/katacv/yolov5/train.py)):
```txt
2023/12/22: Start training on my RTX4080.
Fix bugs:
1. Calculating mean loss should use mask.sum() as denominator.
2. Forget stopping gradient when calculating object loss.
3. Fix the prediction function for confidence calculating.
4. Update self.state in predictor for evaluating metrics in-time [must pass new state].
2023/12/23: Use 30 batch size, 97% GPU memory
2023/12/25: Training 79 epochs found no weight decay and gradient norm clip (max_norm=10.0)!
2023/12/26: Update nms iou_thre=0.65, use IOU metrics (old: DIOU),
  add more buffer `max_num_box*30` to nms (old: `max_num_box*9`)
2023/12/27: Update CIOU: `wh` relative to cell.
2023/12/29: Found mAP, AP50, AP75 jump huge after 40 epochs.
  1. Add stopping gradient of DIOU diagonal distance.
  2. Add accumulate gradient to nominal batch size 64. (start train 16 batch size)
2023/12/30: FIX BUG:
  1. Fix weight decay coef size for accumulating gradient.
2024/1/1: FIX BUG:
  1. Loss calculate `train=train`. (Huge different result whether turn on the batch normalize)
  2. Check paper https://arxiv.org/pdf/1906.07155.pdf section 5.2,\
    when use pretrain backbone model, we must freeze BN statistic in backbone model,\
    also we can use 2x learning rate.
2024/1/9: Complete training from scratch (on RTX 4090): batch=32, nominal batch=64, val result:
p: 0.488 r: 0.612 ap50: 0.559 ap75: 0.402 map: 0.379: 100%|██████████| 156/156 [01:28<00:00,  1.76it/s]
2024/1/15: Fix BUG:
1. backbone stage size = [3,6,9,3] and CSP bottleneck channel is output_channel // 2
  YOLOv5: Total Parameters: 46,623,741 (186.5 MB)
Add:
1. Two different learning rate schedule for 'bias' and other weights.
2. Add focus loss initialization, -log(pi) in `model.py`.
Modify:
1. Change decayed weights to optax, should be faster.
2024/1/16: FIX BUG:
1. Detection model output predict, `ScalePredictor` should not reshape logits directly
  that will make wrong dimension exapand. (First reshape then transpose!)
  This change makes training mush faster (x10 epoch).
Add:
1. Add EMA(Exponential Moving Average): `d0 * (1 - exp(-t / tau))`, `t` is the update times.
```
