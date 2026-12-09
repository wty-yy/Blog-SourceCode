---
title: YOLOv4 Notes
hide: true
lang: en
math: true
category:
  - CVPR
tags:
  - YOLO
abbrlink: 40875-en
date: 2023-11-19 09:37:33
index_img:
banner_img:
---

> References:
> - [YOLOv4: Optimal Speed and Accuracy of Object Detection](https://arxiv.org/pdf/2004.10934.pdf)
> All optimizations used in the resulting optimal model:
>   - [CIOU, DIOU](https://arxiv.org/pdf/1911.08287.pdf): Proposes two IoU-based losses, with CIOU serving as the bounding box regression loss and DIOU as a new metric for NMS.
>   - [CSPNet](https://arxiv.org/pdf/1911.11929.pdf): A simple trick for optimizing ResBlock layers in the backbone that substantially reduces model parameters while maintaining stable generalization capability.
>   - [SPP: Spatial Pyramid Pooling](https://arxiv.org/abs/1406.4729): A feature extraction trick using max pooling, applied at the beginning of the Neck block.
>   - [PANet](https://arxiv.org/pdf/1803.01534.pdf): A feature aggregation method that applies a feature pyramid twice.
The YOLOv4 model code is [implemented in JAX](https://github.com/wty-yy/KataCV/tree/master/katacv/yolov4), while data loading and augmentation are [implemented with PyTorch and Albumentations](https://github.com/wty-yy/KataCV/tree/master/katacv/utils/coco).

## YOLOv4 Overview

Building on YOLOv3, YOLOv4 optimizes and refines various architectural and training details, boosting COCO-AP to 41.2% (compared to 28.2% for YOLOv3) while maintaining high inference speed (96 fps) and reducing the model size by 20 MB.
YOLOv4 first divides the entire object detection model into three components:
![Model Architecture Breakdown](/figures/computer/CVPR/yolov4/model_depart.png)

We only consider one-stage detectors (such as the YOLO family); two-stage detectors like R-CNN are much slower. The three components are:
- Backbone: The part that extracts features from images—for example, VGG16, ResNet, DarkNet, etc. For general tasks, it is typically pretrained on ImageNet53 to initialize model weights.
- Neck (Feature Aggregation): Further aggregates the extracted image features, typically by merging feature information across different scales (feature pyramids), such as FPN and PANet. SPP, which uses multiple max-pooling layers with different kernel sizes, is also a feature aggregation trick.
- Head (Prediction): Labeled as Dense Prediction in the diagram above, though it does not actually use fully connected layers because the model remains an FCN (Fully Convolutional Network). This component refers to the prediction head/formulation used by the model, such as YOLO, SSD, etc.

The paper conducts extensive ablation experiments across many combinations for each module before arriving at the final YOLOv4 architecture. Below, we only cover the details of the final optimal combination.

## Backbone
### CSPNet
The paper [CSPNet: A New Backbone that can Enhance Learning Capability of CNN](https://arxiv.org/pdf/1911.11929.pdf) introduces a trick that enhances a CNN's generalization capability while reducing model parameters. The implementation is very simple, as shown below:

![CSPNet to Res(X)Block](/figures/computer/CVPR/yolov4/CSPNet_to_ResBlock.png)

Suppose the input to a ResBlock has $2C$ channels. First, we use a `1x1Conv` to construct a **bypass (route)** with $C$ channels, and another `1x1Conv` to construct a **main branch** with $C$ channels. The main branch passes through the ResBlock, and its output is concatenated directly with the features saved on the bypass route, yielding an output with $2C$ channels. The advantage of this design is that it cuts the model size nearly in half while improving learning capability. The detailed architecture is shown below:

![CSPNet to ResBlock detail](/figures/computer/CVPR/yolov4/CSPNet_ResBlock_detail.jpg)

{% spoiler "CSPNet ResBlock JAX Implementation" %}
```python
x = input
route = conv(filters=x.shape[-1]//2, kernel=(1,1))(x)
x = conv(filters=x.shape[-1]//2, kernel=(1,1))(x)
for _ in range(resblock_size):
  x = resblock()(x)
x = conv(filters=x.shape[-1], kernel=(1,1))(x)
x = jnp.concatenate([x, route], axis=-1)
x = conv(filters=x.shape[-1], kernel=(1,1))(x)  # Fusion the feature
```
{% endspoiler %}

### DarkNet53 & Mish
Following DarkNet53 from YOLOv3, the image is downsampled by powers of 2 across 5 scales, with $[1,2,8,8,4]$ ResBlocks at each scale respectively; see [YOLOv3-DarkNet53](/posts/50137-en/#darknet-53) for reference.

Here, a SOTA activation function called Mish is used, defined as:
$$
\text{Mish}(x) = x\cdot \tanh(\log(1+e^x)) = x\cdot \tanh(\text{softplus}(x))
$$
It is quite similar to ReLU, except that it prevents vanishing gradients; the downside is that adding $\tanh$ slows down training. A comparison with other activation functions is shown below:
<img src="https://raw.githubusercontent.com/digantamisra98/Mish/master/Observations/Mish3.png" height=500 alt="GitHub - Mish, Compare with other activations">

### Summary

Adding CSP to all ResBlocks in DarkNet53 and replacing the activation function with Mish yields CSP-DarkNet53, which has 26 million parameters in total and an actual size of 110.6 MB, compared to 160 MB for DarkNet53. Furthermore, CSP-DarkNet53 achieves top-1 = 76.55% and top-5 = 93.16% on ImageNet2012, outperforming DarkNet53's 75% and 92.6%. [wandb - View training curve comparison](https://api.wandb.ai/links/wty-yy/jgf9evy6)

## Neck

### PANet

YOLOv4 upgrades the Feature Pyramid Network (FPN) used in YOLOv3 to PANet, whose structure is shown below:
![PANet](/figures/computer/CVPR/yolov4/PANet.png)

In the diagram above, (a) is a single feature pyramid where extracted features are upsampled and merged with earlier features at the same scale, while (b) applies a second feature pyramid on top of the first one. The benefit is that same-scale feature maps from the second pyramid retain more complete information from the original image. Taking P5 and N5 as an example: the features extracted at P5 have passed through the entire backbone and thus retain less low-level information from the original image, whereas N5 can receive low-level scale information from the original image much faster through the green shortcut pathway, yielding better representations.

Of course, intuition alone is not reliable—empirical results are what matter. More complex connectivity patterns such as Bi-FPN exist, but their wiring may be overly complex and slow down inference, so they are not recommended.

### SPP

SPP essentially extracts features using max-pooling layers with three different window sizes and concatenates the resulting feature maps. The original paper used varying strides to **ensure identical output dimensions from variable-sized input features**. In YOLOv4, however, SPP simply applies stride-1 max-pooling with different window sizes directly to the feature map and concatenates the outputs.

{% spoiler "CSPNet ResBlock JAX Implementation" %}
```python
class SPP(nn.Module):  # Spatial Pyramid Pooling
  @nn.compact
  def __call__(self, x):
    x5 = nn.max_pool(x, (5,5), padding="SAME")
    x9 = nn.max_pool(x, (9,9), padding="SAME")
    x13 = nn.max_pool(x, (13,13), padding="SAME")
    x = jnp.concatenate([x, x5, x9, x13], axis=-1)
    return x
```
{% endspoiler %}

### Summary
Referencing the code in [pytorch-YOLOv4 model.py](https://github.com/Tianxiaomo/pytorch-YOLOv4/blob/master/models.py), I drew the model architecture below ([JAX implementation](https://github.com/wty-yy/KataCV/blob/master/katacv/yolov4/yolov4_model.py)):
![YOLOv4 Hand-Drawn Diagram](/figures/computer/CVPR/yolov4/YOLOv4_hand.jpg)

## Head

### DIOU, CIOU

DIOU (Distance-IoU) and CIOU (Complete-IoU) are IoU variants that incorporate a distance term and an additional aspect-ratio regularization term, respectively.

#### DIOU

Let $b^{gt}$ be the target bounding box ($gt$ stands for ground truth) and $b$ be our predicted bounding box. If we directly use $1-\text{IOU}(b^{gt}, b)$ as the IoU loss to update $b$, then when $b$ and $b^{gt}$ do not overlap at all, no gradient updates $b$, which is undesirable.

DIOU solves this non-overlapping problem by directly introducing a term related to the relative position of the bounding box centers. Let $b_c,b_c^{gt}$ denote the center coordinates of $b$ and $b^{gt}$, respectively; then:

$$
\text{DIOU}(b,b^{gt}) = 1 - \text{IOU}(b,b^{gt}) + \frac{||b_c-b_c^{gt}||_2}{c^2}
$$

where $c$ denotes the diagonal length of the smallest enclosing box covering both boxes (the diagonal of the tightest rectangle enclosing both boxes), as illustrated in the figure below:

![DIOU Diagram (from the DIOU paper)](/figures/computer/CVPR/yolov4/DIOU.png)

DIOU can also serve as the criterion for NMS. Standard NMS suppresses the lower-confidence box when the IoU between two bounding boxes exceeds a threshold; with DIOU, you simply replace $\text{IOU}$ with $1-\text{DIOU}$.

#### CIOU

CIOU builds on DIOU by adding a regularization term for bounding box aspect ratio to speed up convergence. Define the aspect-ratio squared-error term and regularization weight as:

$$
v = \frac{4}{\pi^2}\left(\arctan\frac{w^{gt}}{h^{gt}} - \arctan\frac{w}{h}\right)^2,\quad \alpha = \frac{v}{1-\text{IOU}+v} $$

$\dfrac{4}{\pi^2}$ is a normalization factor ensuring $v\in(-1,1)$. The intuition behind the regularization weight $\alpha$ is that when two boxes have close IoU values, we prioritize aligning their aspect ratios. Putting everything together, CIOU is defined as:

$$
\text{CIOU}(b,b^{gt}) = \text{DIOU}(b,b^{gt}) + \alpha v = \text{DIOU}(b,b^{gt}) + \frac{v^2}{1-\text{IOU}(b,b^{gt})+v}
$$

### Prediction Targets

YOLOv4's prediction targets remain consistent with the YOLO family, consisting of $(x,y,w,h,c,\{p_i\})$, where $(x,y)$ denote the coordinates relative to the current grid cell.

The YOLOv4 paper does not actually write out the loss explicitly; it simply replaces the bounding box loss—originally binary cross-entropy for $(x,y)$ and $L_2$ norm for $(w,h)$—with the CIOU loss, and changes the exponential transform for $(w,h)$ to (see [scale-YOLOv4](https://alexeyab84.medium.com/scaled-yolo-v4-is-the-best-neural-network-for-object-detection-on-ms-coco-dataset-39dfa22fa982)):

$$
w\gets \left(2\cdot \text{sigmoid}(w)\right)^2, \quad h\gets \left(2\cdot \text{sigmoid}(h)\right)^2
$$

This constrains $w,h\in(0,4)$, enabling faster convergence than $e^{x}$. Visualizing the target widths and heights in COCO and PASCAL VOC produces the following plots:
![COCO target width and height](/figures/computer/CVPR/yolov4/target_wh_distribution_coco.jpeg)
![PASCAL VOC target width and height](/figures/computer/CVPR/yolov4/target_wh_distribution_pascal.png)
As can be seen, most target values fall within $(0,4)$, so this transformation works well.

### Loss Function

$$
\begin{aligned}
\mathcal{L} = \sum_{i=1}^W\sum_{j=1}^H\sum_{k}^3&\ \mathcal{1}_{ijk}\lambda_{noobj}\left(-\log\left(1+e^{\hat{c}_{ijk}}\right)\right)\\
&\ \mathcal{1}^{obj}_{ijk}\bigg[\lambda_{coord}\text{CIOU}(b_{ijk},\hat{b}_{ijk}) + \lambda_{obj}(-(1+e^{-\hat{c}_{ijk}}))\\
&\ \qquad+\lambda_{class}(-\log(\text{softmax}(\{p_c\})_{c_{ijk}}))\bigg]
\end{aligned}
$$

Finally, softmax is not strictly required: if a single box can have multiple class labels, softmax can be replaced with binary cross-entropy (though even for COCO, which has only one class per box, `pytorch-YOLOv4` still uses binary cross-entropy—not quite sure why).

## Dataset Loading
Compared to before, this implementation uses PyTorch for data loading and `albumentations` for data augmentation. Unlike YOLOv3, targets are no longer generated when constructing the dataset; instead, only data augmentation is performed, returning a 3-tuple `(image, bboxes, num_bboxes)`. Here `image` is the augmented image data, `bboxes` is the bounding box array of `shape=(M,5)` (where `M` is the maximum number of bounding boxes in any single image across the entire dataset), and `num_bboxes` is the number of valid `bboxes` in the current image. In `bboxes`, the entries `bboxes[num_bboxes:]` are dummy placeholders with no semantic meaning, keeping the input shape fixed so that JAX does not recompile the training step.

### Data Augmentation
#### Albumentations
Using [`albumentations`](https://albumentations.ai/) for data augmentation is very convenient—you only need to specify the bounding box format (there are three options: `pascal voc`, `yolo`, and `coco`, where `yolo` uses relative ratios while the other two use pixel coordinates). Here I directly use the `coco` format for augmentation, starting with the training and validation transforms:
```python
scale = 1.1
train_transform = A.Compose(  # 训练集
  [
    A.LongestMaxSize(max_size=int(max(self.args.image_shape[:2])*scale)),  # 最大边长缩放到max_size
    A.PadIfNeeded(  # 填充到目标大小
      min_height=int(self.args.image_shape[0]*scale),
      min_width=int(self.args.image_shape[1]*scale),
      border_mode=cv2.BORDER_CONSTANT,
    ),
    A.ColorJitter(brightness=0.4, contrast=0.0, saturation=0.7, hue=0.015, p=0.4),  # 色彩变换，亮度brightness，对比度contrast，饱和度saturation，色调hue
    A.OneOf(
      [
        A.ShiftScaleRotate(  # 旋转
          rotate_limit=10, p=0.5, border_mode=cv2.BORDER_CONSTANT
        ),
        A.Affine(shear=10, p=0.5, mode=cv2.BORDER_CONSTANT),  # 仿射变换
      ], p=0.4
    ),
    A.HorizontalFlip(p=0.5),  # 水平翻转
    A.ToGray(p=0.05),  # 灰度化
    A.RandomCrop(*self.args.image_shape[:2]),  # 随机裁剪成模型输入尺度
    A.Normalize(mean=[0, 0, 0], std=[1, 1, 1]),  # 数值归一化
  ],
  bbox_params=A.BboxParams(format='coco', min_visibility=0.4)  # 边界框编码格式，裁剪后的最小保留的边界框面积
)
val_transform = A.Compose(  # 验证集
  [
    A.LongestMaxSize(max_size=self.args.image_shape[:2]),
    A.PadIfNeeded(
      min_height=self.args.image_shape[0],
      min_width=self.args.image_shape[1],
      border_mode=cv2.BORDER_CONSTANT,
    ),
    A.Normalize(mean=[0, 0, 0], std=[1, 1, 1]),
  ],
  bbox_params=A.BboxParams(format='coco', min_visibility=0.4)
)
```
#### Mosaic
Mosaic augmentation, taking a 4-image mosaic as an example:
- First, randomly pick a center dividing point within the target image dimensions.
- Crop the current image and place it in the top-left quadrant, then randomly sample three more images from the dataset and place them into the remaining top-right, bottom-left, and bottom-right quadrants respectively.

Specifically, for each image: first apply the standard data augmentation (from the previous section), then perform a pre-crop (cropping within a region 20% larger than the original image while ensuring both cropped width and height are at least 80% of the original dimensions), resize the cropped image to the target image dimensions, and finally perform a second crop to place it into the corresponding quadrant of the mosaic image.

For a step-by-step walkthrough, refer to [Zhihu - Data Augmentation: Mosaic (Mixup, Cutout, CutMix)](https://zhuanlan.zhihu.com/p/405639109), and for reference code see [pytorch-YOLOv4](https://github.com/Tianxiaomo/pytorch-YOLOv4/blob/master/dataset.py).

Benefits of Mosaic augmentation:
- Random cropping on the original image can easily drop bounding boxes, whereas mosaic augmentation helps datasets with small bounding boxes—which matches COCO, so the gain should be substantial.
- Mosaic augmentation reduces padding-induced borders and packs richer visual content into a single training image.

I thought about this method for a long time, but my own implementation never produced satisfactory results, so it is currently disabled during training and will be enabled later when training on COCO.

## Experimental Results

Currently, testing on a small subset of COCO converges, whereas on the full COCO dataset the loss fails to converge at all. The main reasons are:
- I mistakenly treated COCO-format annotations as YOLO-format annotations when building the targets—a fundamental bug that has now been fixed.
- The loss was too large. In other YOLO implementations with `batch_size=64`, the learning rate is only `4e-5`, whereas I set mine to `1e-4`, which was too high and prevented convergence. You can refer to the learning rate and batch size scaling formula in `flax/examples/imagenet`:

```python
base_learning_rate = config.learning_rate * config.batch_size / 256.0
# 在Imagenet2012中config.learning_rate=0.1
# 这里我设置为config.learning_rate=2.5e-4
```

2023/11/20: Restarting training and evaluation on PASCAL VOC.
