---
title: 关于
layout: about
---

## 个人简介

**吴天阳（Wu Tianyang）**，西安交通大学人工智能专业直博生（导师：兰旭光教授）。

- **研究方向**：
  - **机器人运动控制与具身智能**：基于强化学习的底层运动控制与全身控制（WBC），具备丰富的真机部署与调试经验（Unitree Go2 / G1、乐聚夸父），结合上层视觉识别、自主抓取、SLAM 建图与导航应用
  - **强化学习**：无模型强化学习、基于模型的强化学习及其在机器人控制与复杂多智能体游戏博弈中的应用

## 发表论文

- **RSS 2026（一作）**：*Toward Reliable Sim-to-Real Predictability for MoE-based Robust Quadrupedal Locomotion*
  - 提出面向四足机器人鲁棒运动控制的闭环训练与评估框架，将 MoE 本体感知运动策略与 **RoboGauge** sim-to-sim 预测评估套件结合，通过多地形、多难度与域随机化指标量化 sim-to-real 可迁移性并指导策略选择；在 Unitree Go2 真机上实现雪地、沙地、楼梯、斜坡和 30 cm 障碍等未知复杂地形稳定部署，平地最高速度达 **4.01 m/s**，在扰动恢复、速度跟踪与户外泛化上优于 CTS / HIM / DreamWaQ 等基线（纯本体四足运控 SOTA，完全开源）
  - 链接：[项目主页](https://robogauge.github.io/complete/) · [go2_rl_lab (Star 320+)](https://github.com/wty-yy/go2_rl_lab) · [go2_rl_gym](https://github.com/wty-yy/go2_rl_gym) · [RoboGauge](https://github.com/wty-yy/robogauge) · [unitree_cpp_deploy](https://github.com/wty-yy-mini/unitree_cpp_deploy/)
- **ICIRA 2024（一作，Oral）**：*Playing Non-Embedded Card-Based Games with Reinforcement Learning*（本科毕业设计）
  - 基于 YOLO 视觉特征识别与离线强化学习的非嵌入式方案，实现卡牌游戏《皇室战争》AI 训练并击败游戏内置 8000 分 AI；Bilibili 演示视频播放量超 **32 万**，GitHub 开源项目 **Star 480+**
  - 链接：[GitHub (KataCR)](https://github.com/wty-yy/KataCR) · [Bilibili Demo](https://www.bilibili.com/video/BV1xn4y1R7GQ)

## 比赛经历

- **2025 · 腾讯开悟人工智能全球公开赛 · 第一届具身智能强化学习运动控制赛道（全国冠军）**
  - 担任队长，1 个月内带领团队完成 Unitree Go2 仿真训练到真机部署全流程（CTS 复现、MoE 架构、奖励/地形/指令课程学习）；无步频输入下真机越障能力与宇树官方“灵动”模型持平，最高速度达 **2 m/s** 超越官方模型；取得线上/线下/报告综合**第一名**，成为现场首位全通官方复杂地形赛道的操作手
- **2024 – 2026 · 腾讯开悟人工智能全球公开赛 · 第五/六/七届多智能体强化学习大赛（第 7 届全国冠军 / 第 6 届全国第四 / 第 5 届全国第九）**
  - 三届均担任队长，面向《王者荣耀》1v1 / 3v3 对战，基于 IPPO 与 OpenAI Five 架构优化并结合 NoisyNet、RND 奖励与课程学习，在 1024 CPU cores + 1 V100 GPU 的类 IMPALA 分布式 Docker 框架下极致优化训练与推理性能；历届方案全部开源于 [kaiwu_taichu](https://github.com/wty-yy/kaiwu_taichu)（**Star 140+**）

## 开源项目

1. **四足运控与 RoboGauge 开源生态**：[go2_rl_lab](https://github.com/wty-yy/go2_rl_lab)（Star 320+）、[go2_rl_gym](https://github.com/wty-yy/go2_rl_gym)、[RoboGauge](https://github.com/wty-yy/robogauge)、[unitree_cpp_deploy](https://github.com/wty-yy-mini/unitree_cpp_deploy/)、[网页 Demo](https://robogauge.github.io/complete/)
2. [KataCR](https://github.com/wty-yy/KataCR)（Star 480+）：仅通过移动设备屏幕视觉输入实现《皇室战争》决策的非嵌入式强化学习智能体
3. [kaiwu_taichu](https://github.com/wty-yy/kaiwu_taichu)（Star 140+）：历届腾讯开悟多智能体强化学习大赛完整开源方案
4. [ws_618](https://gitee.com/wty-yy/ws_618)：乐聚夸父人形机器人 SLAM 建图、地图配准、自主导航、抓取与交换手多视角缺陷检测全流程
5. [Blog-SourceCode](https://github.com/wty-yy/Blog-SourceCode)：本博客完整源码（支持全站中英双语切换与 GitHub Actions 自动部署）
6. [LaTex-Projects](https://github.com/wty-yy/LaTex-Projects)：LaTeX 模板及各类课程作业与技术报告
7. [ml-scikit-keras-tf2](https://github.com/wty-yy/ml-scikit-keras-tf2)：《机器学习实战：Scikit-Learn、Keras 和 TensorFlow》实践代码
8. [DeepLearing-Summer](https://github.com/wty-yy/DeepLearing-Summer)：MIT 6.S191 公开课暑期学习与实践项目
9. [Bert-Chinese-Text-Classifier-Tensorflow2](https://github.com/wty-yy/Bert-Chinese-Text-Classifier-Tensorflow2)：基于 TensorFlow 2 与 BERT 的中文文本分类模型

## 荣誉与奖项

- **2026**：全球数字贸易创新大赛（具身智能机器人挑战赛）竞速类赛道足式机器人组场地障碍，**第一名**
- **2026**：“创客中国”智能仿生机器人中小企业创新创业大赛，**一等奖**
- **2026**：第二十五届全国大学生机器人大赛 ROBOTAC 挑战赛（四足）越障赛 **一等奖** / 平地赛二等奖
- **2026**：腾讯开悟第七届多智能体强化学习大赛，复赛第一名，**全国冠军**
- **2025**：腾讯开悟第一届具身智能强化学习运动控制赛道，**全国冠军**
- **2025**：腾讯开悟第六届多智能体强化学习大赛，复赛第一名，全国第四名
- **2024**：第五届“弈起进化”智能博弈挑战赛（中国运载火箭技术研究院主办），**全国亚军**
- **2024**：腾讯开悟第五届多智能体强化学习大赛，全国第九名
- **2024**：本科生**国家奖学金**
- **2021 – 2023**：蓝桥杯**国家级二等奖**（2 次）、省部级二等奖（1 次）
- **2021 – 2023**：西安交通大学程序设计竞赛校赛一等奖（2 次）、二等奖（1 次），2023 年获**校内第一名**
- **2022**：美国大学生数学建模竞赛（MCM/ICM）**Meritorious Winner**；全国大学生数学建模竞赛省部级一等奖
- **2018**：CCF NOIP 2018 提高组，**一等奖**

## 《苏菲的世界》

真正的智慧来自于内心。

最聪明的人是明白自己无知的人。

明辨是非者必能进退合宜。

我思故我在。 —— 笛卡尔

世间复合之物必然衰朽，应勤勉修持以求己身之解脱。—— 佛陀
