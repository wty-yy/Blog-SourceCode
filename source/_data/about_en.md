## About Me

**Tianyang Wu (吴天阳)**, Ph.D. student in Artificial Intelligence at Xi'an Jiaotong University (advised by Prof. Xuguang Lan).

- **Research Interests**:
  - **Robot Locomotion & Embodied AI**: Reinforcement learning for low-level locomotion and whole-body control (WBC), with extensive real-robot deployment and debugging experience (Unitree Go2 / G1, Leju Kuavo), combined with high-level perception, grasping, SLAM mapping, and autonomous navigation.
  - **Reinforcement Learning**: Model-free RL, model-based RL, and their applications to robotics and complex multi-agent games.

## Publications

- **RSS 2026 (First Author)**: *Toward Reliable Sim-to-Real Predictability for MoE-based Robust Quadrupedal Locomotion*
  - Proposes a closed-loop training and evaluation framework for robust quadrupedal locomotion, pairing a Mixture-of-Experts (MoE) proprioceptive policy with the **RoboGauge** sim-to-sim predictability suite to quantify sim-to-real transferability across multi-terrain, multi-difficulty, and domain-randomization metrics. Achieved stable real-world deployment on Unitree Go2 over snow, sand, stairs, slopes, and 30 cm obstacles with a peak flat-ground speed of **4.01 m/s**, outperforming CTS, HIM, and DreamWaQ baselines in disturbance recovery, velocity tracking, and outdoor generalization (open-source SOTA for proprioceptive quadrupedal locomotion).
  - Links: [Project Page](https://robogauge.github.io/complete/) · [go2_rl_lab (320+ Stars)](https://github.com/wty-yy/go2_rl_lab) · [go2_rl_gym](https://github.com/wty-yy/go2_rl_gym) · [RoboGauge](https://github.com/wty-yy/robogauge) · [unitree_cpp_deploy](https://github.com/wty-yy-mini/unitree_cpp_deploy/)
- **ICIRA 2024 (First Author, Oral)**: *Playing Non-Embedded Card-Based Games with Reinforcement Learning* (Undergraduate Thesis)
  - Built a non-embedded Clash Royale AI using YOLO visual perception and offline RL directly from mobile screen pixels, defeating the game's built-in 8000-trophy AI. Bilibili demo has **320k+ views** and the open-source repository has **480+ GitHub Stars**.
  - Links: [GitHub (KataCR)](https://github.com/wty-yy/KataCR) · [Bilibili Demo](https://www.bilibili.com/video/BV1xn4y1R7GQ)

## Competition Highlights

- **2025 · Tencent Kaiwu Global AI Open · 1st Embodied AI RL Locomotion Track (National Champion)**
  - Team captain; led full sim-to-real delivery on Unitree Go2 within 1 month (CTS reproduction, MoE policy architecture, and reward/terrain/command curriculum learning). Matched Unitree's official agile controller in obstacle traversal without gait-frequency inputs and reached **2 m/s** peak speed, ranking **1st overall** (online, real-robot, and report) and becoming the first on-site operator to clear every obstacle course stage.
- **2024 – 2026 · Tencent Kaiwu Global AI Open · 5th / 6th / 7th Multi-Agent RL Competitions (7th: National Champion · 6th: 4th Place · 5th: 9th Place)**
  - Team captain across all three editions for *Honor of Kings* 1v1 and 3v3; designed IPPO-based policies inspired by OpenAI Five with NoisyNet, RND exploration, and curriculum learning, rigorously optimizing throughput on a 1,024-core + 1×V100 IMPALA-like distributed Docker training cluster. Open-sourced all solutions in [kaiwu_taichu](https://github.com/wty-yy/kaiwu_taichu) (**140+ Stars**).

## Open-Source Projects

1. **Quadrupedal Locomotion & RoboGauge Ecosystem**: [go2_rl_lab](https://github.com/wty-yy/go2_rl_lab) (320+ Stars), [go2_rl_gym](https://github.com/wty-yy/go2_rl_gym), [RoboGauge](https://github.com/wty-yy/robogauge), [unitree_cpp_deploy](https://github.com/wty-yy-mini/unitree_cpp_deploy/), and [Web Demo](https://robogauge.github.io/complete/).
2. [KataCR](https://github.com/wty-yy/KataCR) (480+ Stars): Non-embedded Clash Royale AI agent perceiving and acting purely from mobile screen pixels.
3. [kaiwu_taichu](https://github.com/wty-yy/kaiwu_taichu) (140+ Stars): Open-source distributed RL solutions across Tencent Kaiwu multi-agent competitions.
4. [ws_618](https://gitee.com/wty-yy/ws_618): End-to-end humanoid pipeline on Leju Kuavo — SLAM mapping, map registration, autonomous navigation, grasping, and bi-manual multi-view defect inspection.
5. [Blog-SourceCode](https://github.com/wty-yy/Blog-SourceCode): Source code for this blog (full-site ZH/EN bilingual switching and GitHub Actions auto-deploy).
6. [LaTex-Projects](https://github.com/wty-yy/LaTex-Projects): LaTeX templates, coursework, and technical reports.
7. [ml-scikit-keras-tf2](https://github.com/wty-yy/ml-scikit-keras-tf2): Practice code for *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow*.
8. [DeepLearing-Summer](https://github.com/wty-yy/DeepLearing-Summer): Sophomore summer study project following MIT 6.S191.
9. [Bert-Chinese-Text-Classifier-Tensorflow2](https://github.com/wty-yy/Bert-Chinese-Text-Classifier-Tensorflow2): BERT-based Chinese text classification model built with TensorFlow 2.

## Honors & Awards

- **2026**: **1st Place**, Legged Robot Obstacle Course (Racing Track), Global Digital Trade Innovation Competition (Embodied AI Robot Challenge)
- **2026**: **First Prize**, "Maker China" Intelligent Bionic Robot SME Innovation & Entrepreneurship Competition
- **2026**: **First Prize** (Obstacle) & Second Prize (Flat Ground), Quadruped Challenge, 25th National University Robot Competition (ROBOTAC)
- **2026**: **National Champion** (1st in Semifinals), 7th Tencent Kaiwu Multi-Agent RL Competition
- **2025**: **National Champion**, 1st Tencent Kaiwu Embodied AI RL Locomotion Track
- **2025**: 4th Place Nationally (1st in Semifinals), 6th Tencent Kaiwu Multi-Agent RL Competition
- **2024**: **National Runner-Up**, 5th "Yiqi Jinhua" Intelligent Gaming Challenge (hosted by China Academy of Launch Vehicle Technology)
- **2024**: 9th Place Nationally, 5th Tencent Kaiwu Multi-Agent RL Competition
- **2024**: **National Scholarship** (Undergraduate)
- **2021 – 2023**: **National Second Prize** (×2) & Provincial Second Prize (×1), Lanqiao Cup
- **2021 – 2023**: **1st Place (2023)**, First Prize (×2) & Second Prize (×1), XJTU University Programming Contest
- **2022**: **Meritorious Winner**, MCM/ICM; Provincial First Prize, CUMCM
- **2018**: **First Prize**, CCF NOIP 2018 Senior Division

## *Sophie's World*

True wisdom comes from within.

The wisest person is the one who knows what they do not know.

He who knows what is right will also do right.

Cogito, ergo sum. — René Descartes

All conditioned things are subject to decay; strive on with diligence. — Gautama Buddha
