---
title: Computer Vision and Pattern Recognition (CVPR) Final Review
hide: true
lang: en
math: true
category:
  - CVPR
abbrlink: 23744-en
date: 2023-02-16 12:13:33
index_img:
banner_img:
tags:
---

{% spoiler "2022 CVPR Final Exam Questions" %}
Questions 1–11 cover Computer Vision, and Questions 12–17 cover Pattern Recognition.
1. Properties and proofs of convolution; convolution calculation
2. Bilinear interpolation with a calculation example
3. Bilateral filtering: principles and effects
4. The six 2D geometric transformation matrices and their respective properties
5. Canny edge detection: specific steps and what makes a good edge (not written here; covered in the slides and straightforward)
6. Harris corner detection: specific steps, invariance, and equivariance
7. Camera coordinate transformation: compute the result for a given example
8. Explain the 3D RANSAC algorithm and calculate the probability p of obtaining at least one inlier pair (the difference between 3D and 2D is setting n=3)
9. Definitions of epipole and epipolar line; finding the epipolar line from the fundamental matrix (conceptual)
10. Given a specific fundamental matrix and image points, find the epipolar lines as well as the left and right epipoles
11. Lucas-Kanade (L-K) optical flow estimation: issues when object motion is large, and the coarse-to-fine solution (Gaussian pyramid)
12. Three simple multiple-choice questions, e.g., choosing Softmax for multi-class classification and sigmoid for binary classification
13. Nearest Neighbor (NN) and K-Nearest Neighbors (KNN)
14. Ordering question with five options: sort the operational steps of Stochastic Gradient Descent (SGD)
15. Given the input size and kernel size, state the output size formula and calculate the output size
16. Chain rule differentiation (upstream/downstream gradient flow): a very simple two-step computational graph with sigmoid
17. Design motivation and exact computation steps of Adam
{% endspoiler %}

Gaussian kernel, median filtering, bilateral filtering, Fourier transform, relationship between frequency and spatial domains, forward and inverse image transforms, interpolation, Gaussian pyramid, and Laplacian pyramid (4 questions)

Canny edge detection, computing image gradients, NMS, corner detection (translation invariance, rotation invariance), SIFT descriptor (how to describe translation invariance and rotation invariance), UISIKe (3 questions)

Camera calibration, stereo vision, epipolar geometry (4 questions)

Difference between the motion field and the optical flow field, motion reflected by the optical flow field, optical flow constraint, converting large motion to small motion via Gaussian pyramid (1 question)

For the Computer Vision section, please see the PDF:

{% pdf /file/CVPR期末复习_wty0.5修正.pdf pdf %}

Below is the Pattern Recognition section:

## Traditional Classifiers

### KNN

**Principle of empty regions** in the middle for $K\neq 1$.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216082130478.png" alt="image-20230216082130478" style="zoom:50%;" />

A decision boundary is the boundary between two different classification regions. Decision boundaries can be noisy and affected by outliers. How do we smooth the decision boundary? Use more nearest neighbors!

When K > 1, gaps may appear between different classes, which need to be resolved in some way!

### Bayesian Classifiers

Bayes' rule (Bayes' theorem)

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215162533241.png" alt="image-20230215162533241" style="zoom: 50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215162600296.png" alt="image-20230215162600296" style="zoom:50%;" />

Multivariate Gaussian distribution, determining the probability distribution of $\boldsymbol{x}$

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215162856082.png" alt="image-20230215162856082" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215162921390.png" alt="image-20230215162921390" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215163106362.png" alt="image-20230215163106362" style="zoom:50%;" />

### Linear Classifiers

Scoring mechanism; viewing classifier outputs from three different perspectives (algebraic view, visual view, geometric view)

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215163632931.png" alt="image-20230215163632931" style="zoom: 33%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215163655099.png" alt="image-20230215163655099" style="zoom: 33%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215163813887.png" alt="image-20230215163813887" style="zoom: 33%;" />

### Support Vector Machines

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215164017473.png" alt="image-20230215164017473" style="zoom: 33%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215164047599.png" alt="image-20230215164047599" style="zoom: 33%;" />

Scoring function: Hinge loss

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215164109866.png" alt="image-20230215164109866" style="zoom: 33%;" />

Multi-class computation results; Cross-Entropy loss

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215164248396.png" alt="image-20230215164248396" style="zoom:33%;" />

Cross-Entropy loss vs. SVM loss

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215164404184.png" alt="image-20230215164404184" style="zoom:33%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215164426561.png" alt="image-20230215164426561" style="zoom:33%;" />

## Deep Neural Networks

How to describe the approach for solving non-linearly separable problems (via non-linear transformations)

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215164735971.png" alt="image-20230215164735971" style="zoom:50%;" />

Neural networks as learnable feature transformations

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215165326217.png" alt="image-20230215165326217" style="zoom:33%;" />

Mechanism for achieving non-linear transformations: activation functions (Sigmoid, tanh, ReLU). Master their gradient computations (for gradient descent).

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215165404247.png" alt="image-20230215165404247" style="zoom:33%;" />

### Gradient Descent (Key Topic)

Compute downstream gradients from upstream gradients and master the principles of backpropagation. Scalar and vector calculations may be tested; matrix calculations will not be tested.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215170336025.png" alt="image-20230215170336025" style="zoom:33%;" />

Flow-based propagation makes gradient computation easier and faster.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215171233691.png" alt="image-20230215171233691" style="zoom:33%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215171253019.png" alt="image-20230215171253019" style="zoom:33%;" />

Gradients of other activation functions

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215171315062.png" alt="image-20230215171315062" style="zoom: 70%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215171942275.png" alt="image-20230215171942275" style="zoom:33%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230215172301822.png" alt="image-20230215172301822" style="zoom:33%;" />

### Optimization Algorithms

Numerical gradients vs. analytic gradients.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216092258290.png" alt="image-20230216092258290" style="zoom:50%;" />

Stochastic Gradient Descent (SGD)

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216092213394.png" alt="image-20230216092213394" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216092425016.png" alt="image-20230216092425016" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216092724864.png" alt="image-20230216092724864" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216092809655.png" alt="image-20230216092809655" style="zoom:50%;" />

**Definition of Momentum**: understand the principles of the Adam algorithm and be able to explain why these optimization methods work.

![image-20230216093028143](/figures/computer/CVPR/CVPR_reviews/image-20230216093028143.png)

In the definition above, $\alpha$ is called the **learning rate (step size)**. Two definitions of momentum:

![image-20230216093419050](/figures/computer/CVPR/CVPR_reviews/image-20230216093419050.png)

**Nesterov Momentum**: Uses the <u>velocity update to step to a lookahead point</u>, computes the gradient at that point, and blends it with the velocity as the current update direction. $\tilde{x}$ denotes the parameter position in Nesterov momentum, mainly because we only want to update $\tilde{x}, f(\tilde{x})$.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216094939693.png" alt="image-20230216094939693" style="zoom:50%;" />

**AdaGrad Normalization Principle**: Scales each parameter inversely proportional to the square root of the sum of all its historical squared gradient values, also known as a "per-parameter learning rate" or "adaptive learning rate." **Characteristics**: Progress along "steep" directions is damped; progress along "flat" directions is accelerated.
$$
w_s^{(i)} \leftarrow w_s^{(i-1)} + ||\nabla w^{(i)}||_2^2,\quad  \boldsymbol{v_i} =  -\alpha\frac{\nabla w^{(i)}}{\sqrt{w_s^{(i)}}}
$$
where $w^{(i)}$ denotes the gradient value before the $i$-th update, and $w^{(i)}_s$ denotes the sum of squared L2-norms of all gradients prior to the $i$-th update.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216095158817.png" alt="image-20230216095158817" style="zoom:50%;" />

**RMSProp**: "Leaky AdaGrad", i.e., AdaGrad with a decay factor $\delta\in (0,1)$.
$$
w_s^{(i)} \leftarrow \delta w_s^{(i-1)} + (1-\delta)||\nabla w^{(i)}||_2^2,\quad  \boldsymbol{v_i} =  -\alpha\frac{\nabla w^{(i)}}{\sqrt{w_s^{(i)}}}
$$
<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216100342662.png" alt="image-20230216100342662" style="zoom:50%;" />

**Adaptive Moment Estimation (Adam)**: RMSProp + Momentum. Adam combines the advantages of both momentum ($\boldsymbol{v}_1$) and RMSProp (adaptive scaling $v_2$).

$\boldsymbol{v}_1$ is called the first moment (vector), and $v_2$ is called the second moment (scalar):
$$
\left\{\begin{aligned}
&\boldsymbol{v}_1\leftarrow \beta_1\boldsymbol{v}_1 + (1-\beta_1)\nabla w\\
&v_2\leftarrow \beta_2v_2+(1-\beta_2)||\nabla w||_2^2
\end{aligned}\right.
\quad \Rightarrow \quad \boldsymbol{v} = -\alpha\frac{\boldsymbol{v}}{\sqrt{v_2}}
$$
At $t=0$, the algorithm cannot start properly because $v_2$ is nearly $0$, so bias correction is also needed (correcting the first- and second-moment estimates initialized at zero):
$$
\left\{\begin{aligned}
&\boldsymbol{v}_1'= \frac{\boldsymbol{v}_1}{1-\beta_1^t}\\
&v_2'= \frac{v_2}{1-\beta_2^t}
\end{aligned}\right.
\quad \Rightarrow \quad \boldsymbol{v} = -\alpha\frac{\boldsymbol{v'}}{\sqrt{v_2'}}
$$
<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216101728613.png" alt="image-20230216101728613" style="zoom:50%;" />

> In Adam, `beta1 = 0.9`, `beta2 = 0.999`, and `learning_rate = 1e-3, 5e-4, 1e-4` are a good starting point for many models!

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216102352560.png" alt="image-20230216102352560" style="zoom:50%;" />

- Adam is a good default choice in many cases
- SGD + Momentum can outperform Adam, but requires more tuning
- If you can afford to do full-batch updates, then try out L-BFGS (and don't forget to turn off all sources of noise)

Second-order Newton methods are too difficult to compute and will not be tested.

## Convolutional Neural Networks (CNN)

### Convolution Computation

Compute the output size after adding padding and stride to a convolutional kernel.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216110159320.png" alt="image-20230216110159320" style="zoom:50%;" />

Worked examples to master:

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216105653924.png" alt="image-20230216105653924" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216105843862.png" alt="image-20230216105843862" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216105949854.png" alt="image-20230216105949854" style="zoom:50%;" />

1x1 convolution: Stacking 1x1 convolutional layers is equivalent to applying a fully connected layer at each spatial location.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216110110263.png" alt="image-20230216110110263" style="zoom:50%;" />

### Principles of Pooling

Pooling layer: Another way to perform downsampling. Output size:

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216110702869.png" alt="image-20230216110702869" style="zoom:50%;" />

### Classic CNN Architecture

Classic architecture: `[Conv, ReLU, Pool] x N, flatten, [FC, ReLU] x N, FC`

`[Conv, ReLU, Pool]`: Called a convolutional block, consisting of a convolutional layer, a non-linear function (ReLU), and a pooling layer.

`flatten`: Flattens the convolutional output feature map $3\times H\times W$ into a 1D vector.

`[FC, ReLU]`: A fully connected block consisting of a fully connected (FC) layer and a non-linear function (ReLU).

`FC`: Finally, a fully connected layer serves as the output layer.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216111312108.png" alt="image-20230216111312108" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216111444429.png" alt="image-20230216111444429" style="zoom:50%;" />

### Normalization Principles

#### Batch Normalization

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216112234516.png" alt="image-20230216112234516" style="zoom:50%;" />

The output dimension of the previous layer is $D$. For an image of size $3\times H\times W$, $H\times W$ can be flattened and treated as $D$, while $N$ denotes the mini-batch size.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216112302840.png" alt="image-20230216112302840" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216112527751.png" alt="image-20230216112527751" style="zoom:50%;" />

Parameter estimation depends on the entire mini-batch, which cannot be done at test time! Therefore, **during testing, running averages estimated from the training data are used instead**.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216112633117.png" alt="image-20230216112633117" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216114155617.png" alt="image-20230216114155617" style="zoom:50%;" />

**Advantages of Batch Normalization**:

- Makes networks much easier to train!
- Allows the use of larger learning rates, accelerating network convergence;
- Makes networks more robust to different weight initializations;
- Normalization acts as a form of regularization during training;
- Zero overhead at test time: can be fused with convolutional layers!

**Disadvantages of Batch Normalization**:

- Still lacks a solid theoretical explanation (only loosely explained as reducing "internal covariate shift");
- Inconsistent behavior between training and testing: a common source of bugs in everyday code!

**Layer Normalization**:

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216113344574.png" alt="image-20230216113344574" style="zoom:50%;" />

**Instance Normalization**:

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216113416765.png" alt="image-20230216113416765" style="zoom:50%;" />

## CNN Architectures

Neural network architectures: AlexNet, VGG, GoogLeNet, ResNet.

Understand the **underlying rationale**: what problem did each network solve? Be able to identify a neural network architecture from its structural diagram.

### AlexNet

227 x 227 input, 5 convolutional layers, max pooling layers, 3 fully connected layers, ReLU non-linear activation function.

**Characteristics**:

- Most memory usage occurs in the early convolutional layers;
- Almost all parameters are in the fully connected layers;
- Most floating-point operations (FLOPs) occur in the convolutional layers.

### VGG

VGG-16 is much larger than AlexNet! VGG design rules:

- All **convolutional layers are 3x3 with stride 1 and pad 1**;
- All max pooling layers are 2x2 with stride 2;
- After each pooling layer, the number of channels doubles.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216114751376.png" alt="image-20230216114751376" style="zoom: 67%;" />

### GoogLeNet

GoogLeNet's innovations for efficiency: reducing parameter count, memory footprint, and computation.

**Stem network**: Aggressively downsamples the input at the beginning (recall in VGG-16: most computation is concentrated in the early stages).

**Inception module**: **A local unit composed of multiple parallel branches**; this local structure is repeated throughout the network, using 1x1 "bottleneck" layers to reduce the number of channels before expensive convolutions.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216115216699.png" alt="image-20230216115216699" style="zoom:50%;" />

**Global Average Pooling**: Removes large FC layers at the end! Instead, uses global average pooling to compress spatial dimensions and a single linear layer to compute class scores.

**Auxiliary Classifiers**: Using loss only at the end fails to train earlier layers effectively: <u>the network is too deep and gradients cannot propagate cleanly</u>. Auxiliary classifiers are attached at intermediate layers to classify images and inject gradients/loss. **However, with BatchNorm, this trick is no longer necessary**.

### ResNet (Residual Networks)

**Residual Networks (ResNet)** originated from an unexpected observation: deeper networks performed worse than shallower ones! In fact, deeper networks suffered from **underfitting**, because their training error was still higher than that of shallower networks. Yet in theory, a deeper neural network should be able to emulate a shallower network via identity mappings and perform at least as well. Therefore, shortcut connections were introduced so the network can easily learn identity mappings (copying the output of the previous layer).

**Problem**: Deeper models are harder to optimize, and in practice they fail to learn identity functions to emulate shallower networks.

**Solution**: Change the network architecture so that extra layers can easily represent identity functions!

**Residual Block**: **Adds a shortcut connection that skips directly across convolutional layers.** A residual network is a stack of multiple residual blocks.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216115818769.png" alt="image-20230216115818769" style="zoom:50%;" />

**Bottleneck Block**: Uses 1x1 convolutional layers to reduce the computational cost of convolutions:

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216120216016.png" alt="image-20230216120216016" style="zoom:50%;" />

**Other features**:

- Uses the same aggressive stem as GoogLeNet before the residual blocks;
- Similar to GoogLeNet, has no large fully connected layers: instead uses global average pooling and a single linear layer at the end of the model;

**Advantages**:

- Enables training very deep networks;
- Deeper networks outperform shallower networks (as expected);
- Won 1st place in all ILSVRC and COCO 2015 competitions;
- Still widely used today!

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216120324917.png" alt="image-20230216120324917" style="zoom:50%;" />

**Competition Summary**:

- VGG: Highest memory and computational cost
- Inception-v4: ResNet + Inception: best accuracy, achieved by combining ResNet with Inception modules
- GoogLeNet: Very efficient!
- AlexNet: Low computation, high parameter count
- ResNet: Simple design, relatively efficient, high accuracy

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216120809776.png" alt="image-20230216120809776" style="zoom:50%;" />

> The annual ImageNet competition ended after 2017 and moved to Kaggle.

**Summary of CNN Architectures**:

- Early work (AlexNet -> ZFNet -> VGG) showed that bigger networks work better
- GoogLeNet was one of the first to focus on efficiency (aggressive stem, 1x1 bottleneck convolutions, global avg pool instead of FC layers)
- ResNet showed us how to train extremely deep networks – limited mainly by GPU memory!
- After ResNet: Efficient networks received more attention—how can we improve accuracy without increasing complexity?
- Many tiny networks focus on mobile devices: MobileNet, ShuffleNet, etc.
- Neural Architecture Search automates network design

**Recommendations for Choosing a Network**:

- If you care primarily about accuracy, use **ResNet-50** or **ResNet-101**;
- If you need an efficient network (e.g., real-time constraints or mobile deployment), try **MobileNets** or **ShuffleNets**.

Open-ended question: Select an appropriate network architecture given the problem constraints.

## Face Recognition

Viola-Jones face detection algorithm:

- Uses AdaBoost for efficient feature selection
- Rectangular features + integral image for fast image analysis
- Fast classification yields a cascade of classifiers

**Fastest known face detector for grayscale images**.

### AdaBoost (Adaptive Boosting)

Key points of the AdaBoost algorithm:

- A strong (non-linear) classifier is constructed as a combination of weak (linear) classifiers.
- Samples misclassified in previous rounds receive greater weight in subsequent rounds.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216151554206.png" alt="image-20230216151554206" style="zoom:50%;" />

Features and integral image

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216152031702.png" alt="image-20230216152031702" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216152045588.png" alt="image-20230216152045588" style="zoom: 50%;" />

### Cascading

Connecting two or more stages in sequence to achieve higher throughput/capacity is called **cascading**.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216152337372.png" alt="image-20230216152337372" style="zoom: 50%;" />

## Semantic Segmentation

Nothing major likely to be tested here; just understand the architectural requirements on the network.

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216153808894.png" alt="image-20230216153808894" style="zoom:50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216153831448.png" alt="image-20230216153831448" style="zoom:50%;" />

## Object Detection

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216154101351.png" alt="image-20230216154101351" style="zoom:50%;" />

The problem with the approach above is that when multiple objects exist in an image, different images require different numbers of output values, which is hard to handle.

### Sliding Window

Apply a CNN to many different crops of the image (sliding window crops); the CNN classifies each crop as an object or background.

**Question**: Consider a bounding box of size $h \times w$. How many possible bounding boxes are there in an image of size $H \times W$?

Possible $x$ positions: $W - w + 1$; possible $y$ positions: $H - h + 1$; total possible positions: $(W - w + 1) \times (H - h + 1)$.

Total number of possible bounding boxes:
$$
\sum_{h=1}^H\sum_{w=1}^W(W-w+1)(H-h+1) = \frac{H(H+1)}{2}\frac{W(W+1)}{2}
$$
Iterating over all possible regions is too slow, so we need **region proposals**: find a small set of candidate boxes that cover as many target objects as possible; based on heuristics (e.g., finding blob-like image regions); relatively fast to run (e.g., Selective Search produces ~2000 region proposals in a few seconds on a CPU).

### Detection Evaluation Metrics

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216164126309.png" alt="image-20230216164126309" style="zoom: 50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216164203178.png" alt="image-20230216164203178" style="zoom: 50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216164232790.png" alt="image-20230216164232790" style="zoom: 50%;" />

<img src="/figures/computer/CVPR/CVPR_reviews/image-20230216164249470.png" alt="image-20230216164249470" style="zoom:50%;" />

### R-CNN

R-CNN stands for Region-based CNN. There are four main variants:

- **"Slow" R-CNN**: Passes each region independently through a CNN
- **Fast R-CNN**: Applies differentiable cropping to shared image features
- **Faster R-CNN**: Uses a CNN to compute region proposals
- **Single-Stage**: Fully convolutional detector

![image-20230216164537272](/figures/computer/CVPR/CVPR_reviews/image-20230216164537272.png)

Deep learning: R-CNN—be very clear on what problem each version solved. Details: how to compute IoU, NMS, AP, and mAP.

## Transformer

Relatively new, frontier material: understand the principles and draw on its ideas for open-ended questions.
