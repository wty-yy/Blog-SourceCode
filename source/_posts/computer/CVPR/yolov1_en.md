---
title: YOLOv1 Notes
hide: true
lang: en
math: true
category:
  - CVPR
abbrlink: 1018-en
date: 2023-09-19 22:49:01
index_img:
banner_img:
tags:
  - YOLO
---

## Background

[YOLOv1](https://arxiv.org/abs/1506.02640) is an object detection algorithm proposed by Joseph Redmon in 2015. The YOLO family (up to version 8 as of 2023/09/20) is known for its extremely fast inference speed. Other classic object detection networks include R-CNN and SSD, which achieve high accuracy but are at least twice as slow as YOLO.

Notably, Joseph Redmon stepped away from computer vision research after releasing YOLOv3 due to concerns over YOLO being used for commercial privacy intrusion and military applications (as noted in the YOLOv3 paper). Subsequent versions after YOLOv3 mainly refine architectural details and incorporate various modern training tricks while leaving the core paradigm largely unchanged. (Moreover, although the YOLO papers are concise, many key tricks are tucked into the prose and require careful reading.)

Currently, YOLOv4 (2020) was the last one accompanied by a formal academic paper, while YOLOv5 and later versions have been developed primarily for commercial applications (though interestingly without patents), and their ideas are still well worth studying.

## YOLOv1

YOLOv1 takes a very clever approach: unlike R-CNN's sliding-window / region-proposal style pipeline, it predicts bounding boxes directly in an end-to-end manner. The details are as follows:

### Definition 1 (Bounding Box)

Let $c,x,y,w,h\in (0,1)$ be positive real numbers in $(0,1)$. The 5-tuple $B=(c,x,y,w,h)$ is called a bounding box, where $c=\text{Pr}(Object)\cdot \text{IOU}^{true}_{current}$ denotes the confidence score, $(x,y)$ denote the relative coordinates of the box center (relative to the top-left corner of the entire image or the top-left corner of the grid cell containing the center, etc.), and $(w,h)$ denote the width and height of the bounding box (as fractions of the entire image).

### Definition 2 (Intersection over Union, IoU)

For two bounding boxes $B_1$ and $B_2$, let $S_1$ and $S_2$ denote the sets of points enclosed by each box, respectively. The Intersection over Union (IoU) of $B_1$ and $B_2$ is defined as $\dfrac{S_1\cap S_2}{S_1\cup S_2}$.

{% spoiler "Implementation details in katacv/utils/detection/__init__.py" %}
```python
BoxType = jax.Array
def iou(box1: BoxType, box2: BoxType, scale: list | jax.Array = None, keepdim: bool = False, EPS: float = 1e-6):
    """
    (JAX)Calculate the intersection over union for box1 and box2.
    @params::box1, box2 shapes are (N,4), where the last dim x,y,w,h under the **same scale**:
        (x, y): the center of the box.
        (w, h): the width and the height of the box.
    @return::IOU of box1 and box2, `shape=(N,)` when `keepdim=False`
    """
    assert(box1.shape[-1] == box2.shape[-1])
    assert(box1.shape[-1] == 4)
    if box1.ndim == 1: box1 = box1.reshape(1,-1)
    if box2.ndim == 1: box2 = box2.reshape(1,-1)
    if scale is not None:
        if type(scale) == list: scale = jnp.array(scale)
        box1 *= scale; box2 *= scale
    min1, min2 = box1[...,0:2]-jnp.abs(box1[...,2:4])/2, box2[...,0:2]-jnp.abs(box2[...,2:4])/2
    max1, max2 = box1[...,0:2]+jnp.abs(box1[...,2:4])/2, box2[...,0:2]+jnp.abs(box2[...,2:4])/2
    inter_w = (jnp.minimum(max1[...,0],max2[...,0]) - jnp.maximum(min1[...,0],min2[...,0])).clip(0.0)
    inter_h = jnp.minimum(max1[...,1],max2[...,1]) - jnp.maximum(min1[...,1],min2[...,1]).clip(0.0)
    inter_size = inter_w * inter_h
    size1, size2 = jnp.prod(max1-min1, axis=-1), jnp.prod(max2-min2, axis=-1)
    union_size = size1 + size2 - inter_size
    ret = inter_size / (union_size + EPS)
    if keepdim: ret = ret[...,jnp.newaxis]
    return ret
```
{% endspoiler %}

### Algorithm 1 (YOLOv1)

#### Core Idea

Given an input image (at resolution `448x448`), predict the bounding boxes of all objects in the image, along with a **confidence score** and **class label** for each bounding box.

Let $S, B, C \in \mathbb{Z}^+$ be three positive integers denoting the **grid size**, the **number of bounding boxes per grid cell**, and the **total number of object classes**, respectively. Setting $S=7, B=2, C=20$ (the PASCAL VOC dataset has 20 classes), the model predicts $B$ bounding boxes per grid cell and selects the one with the higher confidence as the prediction, with each cell **predicting only a single object**. (If multiple ground-truth box centers fall into the same grid cell, one is chosen arbitrarily—a known limitation of YOLOv1.)

<div style="display: flex; flex-wrap: nowrap; justify-content: space-between;">
    <img src="/figures/computer/CVPR/yolov1/test_build_dataset1.jpg" alt="Sample 1" width="80%" />
    <img src="/figures/computer/CVPR/yolov1/test_build_dataset2.jpg" alt="Sample 2" width="80%" />
</div>
<br>

The figure above shows two labeled training samples as examples. First, the image is resized to $448\times 448$ and divided evenly into an $S\times S$ grid. For each bounding box $B$, its center is marked in yellow; if the box center lies inside grid cell $(i,j)$, then during model prediction that object is expected to be predicted by the bounding box at cell $(i,j)$.

#### Dataset Preprocessing

Suppose there are $N$ images in total; the $i$-th image contains $n_i$ ground-truth bounding boxes to detect, where the $j$-th box belongs to class $c_{ij}$ out of $C$ classes. The label tensor for the current image has shape $S\times S\times (C+5)$, where the first two dimensions correspond to the $S\times S$ grid partition. If grid cell $(u,v)$ contains a bounding box $(x,y,w,h)$ of class $c_k$, then the label entry is
$$
\text{Data}(i,j) = (\text{onehot}_{c_k}, 1, x', y', w, h) \in \mathbb{R}^{C+5}
$$
where $\text{onehot}_{c_k}\in \mathbb{R}^{C}$ is the one-hot vector corresponding to $c_k$, and $(x',y')$ are the coordinates $(x,y)$ rescaled relative to the current grid cell $(u,v)$ (with the origin at the top-left corner of the cell, so that $x',y'\in (0,1)$ after scaling).

#### Model Architecture

The model consists of two parts: `Darknet-24` (feature extraction) and additional convolutional + fully connected layers (object detection). The first half, `Darknet-20`, uses 20 convolutional layers inspired by GoogLeNet and VGG, alternating `(1,1)` and `(3,3)` convolutional kernels with the Leaky ReLU activation function $\phi(x)=\begin{cases}x,&\quad x > 0,\\ 0.1x,&\quad \text{otherwise}\end{cases}$. The network architecture is shown below:

![network](/figures/computer/CVPR/yolov1/network.png)

> Darknet-20 is first pretrained on ImageNet to achieve 88% top-5 accuracy (my own pretraining run reached 89.4% top-5 accuracy), after which the final 4 convolutional layers and 2 fully connected layers are appended for object detection. Adding convolutional layers on top of a pretrained model has been shown in [Object Detection Networks on Convolutional Feature Maps](https://arxiv.org/pdf/1504.06066.pdf) to improve object detection accuracy.

During ImageNet pretraining, the input resolution is $224\times 224$. However, object detection requires higher spatial resolution, so for detection training the input image resolution is increased to $448\times 448$.

#### Model Output

Since each grid cell outputs $B$ bounding boxes and each box is determined by $5$ parameters, the final network output dimension is $S\times S\times (C+5\cdot B)$, which we obtain via the final fully connected layer.

Loss function design: for the $B$ predicted bounding boxes output by each grid cell, we compute the IoU between each predicted box and the target ground-truth box, and select the one with the largest IoU as responsible. For the $j$-th predicted bounding box in the $i$-th grid cell, we define
$$
\mathbb{1}^{obj}_{ij} = \begin{cases}1,&\quad \text{j-th bounding box is responsible and there is an object in i-th cell},\\0,&\quad \text{otherwise}.\end{cases}
$$

For the many grid cells that contain no bounding box, we define

$$
\mathbb{1}^{noobj}_{i} = \begin{cases}1,&\quad \text{i-th cell has no object},\\0,&\quad \text{othersize}.\end{cases}
$$

We can then write the YOLOv1 loss function as:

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

where $\lambda_{coord}=5$ and $\lambda_{noobj} = 0.5$ represent the coordinate loss weight and the no-object loss weight, respectively.

> The loss function above is the one I used in my own implementation, with a slight modification to the original loss: when a grid cell contains no object, the original paper writes $\mathbb{1}^{noobj}_{ij}$, which is somewhat ambiguous, so I changed it to penalize the confidence scores of all predicted boxes in that cell.

#### Prediction Results

From the predicted output tensor of shape $S\times S\times (C+5\cdot B)$, we take the bounding box with the higher confidence score in each grid cell as the cell's predicted box, and determine its predicted class from the maximum probability among the first $C$ class dimensions. This gives $S\times S$ bounding boxes, which are then filtered using NMS (Non-Maximum Suppression) to obtain the final detection boxes as the model's output.

### Implementation Results

> [Core Code](https://github.com/wty-yy/KataCV/tree/master/katacv/yolov1), [PASCAL VOC Dataset Preprocessing](https://github.com/wty-yy/KataCV/tree/master/katacv/utils/VOC), [Object Detection Utilities (Visualization, IoU, NMS, mAP, coco_mAP)](https://github.com/wty-yy/KataCV/blob/master/katacv/utils/detection/__init__.py)

Here I use a pre-packaged [PASCAL VOC 2007/2012](https://www.kaggle.com/datasets/734b7bcb7ef13a045cbdd007a3c19874c2586ed0b02b4afc86126e89d00af8d2) dataset, where `.csv` files split the dataset into training and test sets. First, we convert the dataset into TFRecord files:
```python
python katacv/utils/VOC/translate_tfrecord.py --path /home/wty/Coding/datasets/VOC/ --subset train
python katacv/utils/VOC/translate_tfrecord.py --path /home/wty/Coding/datasets/VOC/ --subset val
```
Next, we preprocess the labels from the TFRecord files and build a `tf.data.dataset` dataset using [katacv/utils/VOC/build_dataset.py](https://github.com/wty-yy/KataCV/blob/master/katacv/utils/VOC/build_dataset.py).

Then we pretrain Darknet-20 on ImageNet 2012 using [katacv/yolov1/yolov1_pretrain.py](https://github.com/wty-yy/KataCV/blob/master/katacv/yolov1/yolov1_pretrain.py). Training results:
![Pretraining results on the validation set](/figures/computer/CVPR/yolov1/Darknet_pretrain.png)

Finally, we train the object detection network using [katacv/yolov1/yolov1.py](https://github.com/wty-yy/KataCV/blob/master/katacv/yolov1/yolov1.py). Training results:
![YOLOv1 validation losses](/figures/computer/CVPR/yolov1/yolov1_val_loss.png)

Testing on our validation split gives the following YOLOv1 results, compared with the 57% mAP reported in the paper (the gap is likely due to differences in learning rate scheduling and dataset splitting):
```
average mAP: 0.52847098262852
average coco mAP: 0.279217751483262
```

#### Visualization Results

Leveraging Jupyter's interactivity, we can upload custom files for inference (video inference is not yet completed; see the [code](https://github.com/wty-yy/KataCV/tree/master/jupyter_interact/YOLOv1)). The results are shown below:

<div style="display: flex; flex-wrap: nowrap; justify-content: space-between;">
    <img src="/figures/computer/CVPR/yolov1/test_img0.png" alt="Test 1" width="80%" />
    <img src="/figures/computer/CVPR/yolov1/test_img1.png" alt="Test 2" width="80%" />
</div>
<div style="display: flex; flex-wrap: nowrap; justify-content: space-between;">
    <img src="/figures/computer/CVPR/yolov1/test_img2.png" alt="Test 3" width="80%" />
    <img src="/figures/computer/CVPR/yolov1/test_img3.png" alt="Test 4" width="80%" />
</div>
