---
title: Notes on the mAP (mean Average Precision) Metric
hide: true
lang: en
math: true
abbrlink: 3463-en
date: 2024-01-18 22:35:07
index_img:
banner_img:
category:
 - CVPR
tags:
---

mAP is a standard evaluation metric in object detection. Below is a walkthrough of how it is computed, covering Recall, Precision, Accuracy, the PR curve, and AUC.

> Reference: [Object-Detection-Metrics](https://github.com/rafaelpadilla/Object-Detection-Metrics)

### Recall, Precision, and Accuracy

These three metrics originate from classical binary classification and are used to evaluate the performance of a binary classifier. Object detection can likewise be framed as a binary classification problem: we treat all predicted bounding boxes in an image as positive predictions, and all other possible bounding boxes as negative ones. Although this makes the number of negative samples in the dataset infinite, that poses no issue because negative samples are not used in our metrics.

Suppose we have a binary classification model that produces a prediction for each sample in a dataset. We categorize the outcomes into four cases:
1. TP/FP (True/False Positive): the number of samples correctly/incorrectly predicted as positive.
2. TN/FN (True/False Negative): the number of samples correctly/incorrectly predicted as negative.

Two identities follow immediately: $TP+FN=:N_{pos}$ is the total number of ground-truth positives in the dataset, $TN+FP=:N_{neg}$ is the total number of ground-truth negatives in the dataset, and the total dataset size is $N_{pos} + N_{neg} =: N$.

Recall, Precision, and Accuracy are defined as follows:
$$
\begin{cases}
R = \dfrac{TP}{TP+FN} = \dfrac{TP}{N_{p}},\text{ proportion of all positive samples in the dataset predicted correctly}\\
\\
P = \dfrac{TP}{TP+FP},\text{ proportion of predicted positives that are correct}\\
\\
A = \dfrac{TP+TN}{N},\text{ proportion of all samples in the dataset predicted correctly}
\end{cases}
$$

## Object Detection

### From a Binary Classification Perspective

In object detection, since every bounding box output by the model can be regarded as a positive prediction, we have $TN=FN=0$. Under this formulation, Precision and Accuracy become identical, namely $A=P=\dfrac{TP}{TP+FP}$, while Recall is redefined as $R=\dfrac{TP}{N_{box}}$, where $N_{box}$ denotes the total number of ground-truth boxes in the entire dataset (analogous to $N_{pos}$ in binary classification).

### Determining True Positives

In object detection, how do we determine whether a predicted bounding box is correct? We introduce the concept of IoU (Intersection over Union) between two bounding boxes, defined as the area of their intersection divided by the area of their union:

<p>
<img src="/figures/computer/CVPR/mAP/iou.jpg" alt="IOU" style="height: 200px"/>
</p>

Assume an image contains $n$ ground-truth detection boxes. We determine whether a predicted box $b^{pred}$ with confidence score $conf$ is a correct prediction through the following two steps:
1. Find the ground-truth box in the image with the largest IoU with $b^{pred}$, denoted as $b^{gt}$. If this IoU exceeds a given threshold $\alpha$, proceed to the next step.
2. Among the $m$ predicted boxes for the current image, for every $b_i^{pred}, (i=1,\cdots,m)$ satisfying $conf_i > conf$, there exists $b_{j}^{gt}, (j=1,\cdots,n)$ such that $IOU_{b_i^{pred}}^{b_j^{gt}} > IOU_{b_i^{pred}}^{b^{gt}}$ (i.e., no higher-confidence predicted box claims the ground-truth box $b^{gt}$).

If the predicted box $(b^{pred}, conf)$ satisfies both conditions above, it counts as a TP (True Positive); otherwise, it counts as an FP (False Positive).

### PR Curve

We sort all predicted bounding boxes in descending order of confidence and plot points one by one on a coordinate plane. For the $i$-th point, we compute the Precision $P_i$ and Recall $R_i$ using the top $i$ highest-confidence predicted boxes, plot $(R_i, P_i)$, and finally connect the points in plotting order to obtain the PR curve. Clearly, $R_i$ is monotonically non-decreasing.

<img src="/figures/computer/CVPR/mAP/bbox_example.png" alt="Predicted boxes and ground-truth boxes" width="48%">
<img src="/figures/computer/CVPR/mAP/precision_recall_example.png" alt="PR curve" width="48%">

As shown above, the predicted boxes in the left figure are labeled A–Y, sorted in descending order of confidence, and evaluated cumulatively for Precision and Recall. Plotting and connecting these points on the right yields the PR curve.

### AP and mAP
AP (Average Precision) is the average of Precision values, typically represented by the Area Under the Curve (AUC) of the PR curve.

mAP (mean Average Precision) averages the AP values across object classes. Suppose there are $C$ classes in total. For the $c$-th class, we compute its AP value at a fixed IoU threshold $\alpha$, denoted as $AP_c$. Then mAP is defined as
$$
mAP = \frac{1}{C}\sum_{c=1}^CAP_c
$$

As illustrated below, the left plot shows the exact area under the PR curve, while the right plot shows the estimate computed using 11-point interpolation. (Note that because the curve is estimated using the maximum precision to the right of each point, the resulting area is slightly larger than the raw area under the unsmoothed curve.)

<img src="/figures/computer/CVPR/mAP/AUC.png" alt="Area under the PR curve (AUC)" width="48%">
<img src="/figures/computer/CVPR/mAP/11-interpolation.png" alt="11-point interpolation" width="48%">

---

To summarize: for an object detection model, given a dataset and an IoU threshold $\alpha\in(0,1)$ (used to judge whether a predicted box is correct), we compute $AP_c$ for each class $c=1,\cdots, C$ and average them to obtain $mAP$.

### COCO mAP

Naturally, one might ask what value $\alpha$ should take. As $\alpha$ approaches $1$, the criterion for a predicted box to be considered accurate becomes stricter. In practice, we commonly evaluate across $10$ different $\alpha$ thresholds: $0.5, 0.55, 0.6, \cdots, 0.9, 0.95$ with a step size of $0.05$. Denoting the mAP computed at threshold $\alpha$ as $mAP@\alpha$ or $mAP@(100\alpha)$, the COCO evaluation metric is defined as
$$
mAP@[50:95:5] := \frac{1}{10}\sum_{i=0}^{9}mAP@(50+5i)
$$
Other commonly reported mAP metrics include $mAP@50$ and $mAP@75$.

## Code Implementation

1. Apply NMS to filter out duplicate bounding boxes predicted by the model.
2. For all predicted boxes in each image, determine whether each predicted box is a True Positive (TP) under each of the 10 IoU thresholds.
3. Aggregate all predicted boxes and their TP flags across all images and IoU thresholds.
4. For each class $c$, count the total number of ground-truth boxes $N_c$ belonging to class $c$ in the dataset, and compute cumulative TP and FP counts across confidence levels.
5. For each class $c$, compute Precision and Recall at cumulative confidence levels (here one can also read off $P@50$ and $R@50$, representing Precision and Recall at an IoU threshold of $0.5$ over predicted boxes with confidence above $0.1$).
6. Finally, construct the discrete PR curve for each of the 10 IoU thresholds, estimate the Area Under the Curve (AUC) via 101-point interpolation (COCO) or 11-point interpolation (PASCAL VOC) to obtain $AP_c@\alpha, (c=1,\cdots,C, \alpha=50,55,\cdots,90,95)$, and average to obtain $mAP@\alpha$ and $mAP@[50:95:5]$.

The core code for computing AP is shown below, adapted from the [official YOLOv4 code](https://github.com/WongKinYiu/ScaledYOLOv4/blob/yolov4-large/utils/general.py):
```python
def ap_per_class(tp, conf, pcls, tcls):
  """
  Compute AP for each class in `np.unique(tcls)`.

  Args:
    tp: True positive of the predicted bounding boxes. [shape=(N,10) or (N,1)]
    conf: Confidence of the predicted bounding boxes. [shape=(N,)]
    pcls: Class label of the predicted bounding boxes. [shape=(N,)]
    tcls: Class label of the target bounding boxes. [shape=(M,)]
  
  Return:
    p: Precision for each class with confidence bigger than 0.1. [shape=(Nc,tp.shape[1])]
    r: Recall for each class with confidence bigger than 0.1. [shape=(Nc,tp.shape[1])]
    ap: Average precision for each class with different iou thresholds. [shape=(Nc,tp.shape[1])]
    f1: F1 coef for each class with confidence bigger than 0.1. [shape=(Nc,)]
    ucls: Class labels after being uniqued. [shape=(Nc,)]
  """
  sort_i = np.argsort(-conf)
  tp, conf, pcls = tp[sort_i], conf[sort_i], pcls[sort_i]
  ucls = np.unique(tcls)
  shape = (len(ucls), tp.shape[1])
  ap, p, r = np.zeros(shape), np.zeros(shape), np.zeros(shape)
  pr_score = 0.1
  for i, cls in enumerate(ucls):
    idx = pcls == cls
    # number of predict and target boxes with class `cls`
    n_p, n_t = idx.sum(), (tcls==cls).sum()
    if n_p == 0: continue
    fpc = (1-tp[idx]).cumsum(0)  # cumulate false precision
    tpc = tp[idx].cumsum(0)  # cumulate true precision
    recall = tpc / n_t
    r[i] = np.interp(-pr_score, -conf[idx], recall[:,0])  # conf[idx] decrease
    precision = tpc / (tpc + fpc)
    p[i] = np.interp(-pr_score, -conf[idx], precision[:,0])
    for j in range(tp.shape[1]):
      ap[i,j] = compute_ap(recall[:,j], precision[:,j])
  f1 = 2 * p * r / (p + r + 1e-5)
  return p, r, ap, f1, ucls.astype(np.int32)

def compute_ap(recall, precision, mode='interp'):
  """
  Compute the average precision (AP) by the area under the curve (AUC) \
  of the Recall x Precision curve.

  Args:
    recall: Recall of the predicted bounding boxes. [shape=(N,)]
    precision: Precision of the predicted bounding boxes. [shape=(N,)]
    mode: The mode of calculating the area. ['continue' or 'interp']
      interp: 101-point interpolation (COCO: https://cocodataset.org/#detection-eval).
      continue: all the point where `recall` changes.
  
  Return:
    ap: The area under the `recall` x `precision` curve.
  """
  # Add sentinel values to begin and end
  r = np.concatenate([(0.0,), recall, (min(recall[-1]+1e-5, 1.0),)])
  p = np.concatenate([(0.0,), precision, (0.0,)])
  # Compute the precision envelope
  p = np.flip(np.maximum.accumulate(np.flip(p)))

  if mode == 'interp':
    x = np.linspace(0, 1, 101)
    ap = np.trapz(np.interp(x, r, p), x)
  elif mode == 'continue':
    i = np.where(r[1:]!=r[:-1])[0]
    ap = np.sum((r[i+1] - r[i]) * p[i])  # p[i] == p[i+1]
  return ap

```
