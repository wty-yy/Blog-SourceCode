---
title: Predicting Ex-Situ Yangtze Finless Porpoise Populations with Leslie and Logistic Models
hide: true
lang: en
math: true
abbrlink: 58946-en
date: 2022-01-16 21:48:32
index_img:
banner_img:
category:
 - Mathematical Modeling
tags:
---

Here is a brief recap of the XJTU MCM/ICM selection contest held in early January 2022 (I picked up a few useful MATLAB tricks and some competition experience). The contest ran from 6:00 AM on January 13 to 9:00 AM on January 17 and offered two problems:

> Problem A: Predict the Yangtze finless porpoise population under ex-situ conservation 20 years from now, and determine whether the species would face functional extinction without ex-situ conservation.

> Problem B: Study talent mobility models, evaluate the health of Xi'an's current talent landscape, design a talent-attraction policy system, and propose recommendations.

Problem A is a forecasting and curve-fitting problem, whereas Problem B is an evaluation-criteria problem. Feeling that Problem A was more straightforward and grounded to model, we ultimately chose Problem A. Below are the full problem statements:

{% spoiler Problem A %}
Problem A: Research on Conservation Strategies for the Yangtze Finless Porpoise

The Yangtze finless porpoise is currently the only freshwater mammal remaining in the Yangtze River, distributed across the middle and lower mainstem of the Yangtze as well as Dongting Lake and Poyang Lake. Over the past 20 years, its population has declined rapidly. Records indicate that there were over 2,700 Yangtze finless porpoises in 1991; by 2006, the population had fallen below 1,800; by 2011, it may have dropped to just over 1,000; and in 2018, the population stood at approximately 1,012. In fact, since the 1980s, three major conservation strategies have been progressively explored: in-situ conservation, ex-situ conservation, and captive breeding. Among them, ex-situ conservation—selecting water bodies with ecological environments similar to the Yangtze River to establish protected reserves—is currently the most direct and effective measure for protecting the Yangtze finless porpoise. To date, China has established five ex-situ reserves, housing a combined relocated population of over 150 individuals. On September 18, 2021, CCTV reported that the Yangtze finless porpoise population had stabilized and begun to recover; the steep downward trend has been curbed, though its critically endangered status remains unchanged.

Please address the following tasks:
1) Develop a mathematical model to predict the Yangtze finless porpoise population across the five ex-situ reserves 20 years from now, and use the model to quantify how the sex ratio of the 150 ex-situ individuals affects population growth.
2) Without ex-situ conservation, would the Yangtze finless porpoise suffer functional extinction?
3) Based on your analysis, draft conservation recommendations (no more than 2 pages) for the relevant authorities.


Note: Although the problem statement is in Chinese, the submitted paper must be written in English and submitted as a PDF (including a Summary Sheet, Table of Contents, Reference List, and any Appendices), not exceeding 25 pages.
{% endspoiler %}

{% spoiler Problem B %}
Problem B: "The War for Talent": A Study of Urban Talent Mobility Patterns

Population is the foundation of all economic and social activity, and talent is the primary resource. As General Secretary Xi Jinping has emphasized, "Development is the top priority, talent is the primary resource, and innovation is the primary driving force." Across China in the new era, people increasingly follow industries and seek better opportunities, reflecting the deeper trend of population concentrating in major cities and metropolitan areas. As the demographic dividend fades, the value of talent becomes ever more prominent. What does it mean for a city to have a healthy, sustainable talent mobility pattern? Which issues matter most? How should a city's talent ecosystem be measured? How should a city balance its strengths and weaknesses in attracting, retaining, and cultivating talent? Which Chinese cities excel in talent development? These are questions every municipal leader must address.

Both the size and share of China's working-age population (ages 15–64) peaked in 2011 and 2013, respectively, marking the end of the demographic dividend that long fueled rapid economic growth and signaling an urgent shift toward a "talent dividend." A city's ability to attract talent is a vital endogenous driver of healthy, sustainable development. Across China—from Beijing and Shanghai to Guangzhou and Shenzhen—cities have rolled out diverse talent-attraction policies, each with its own strengths and shortcomings. In the wake of the COVID-19 pandemic, cities need to reconsider which reforms and policies best fit their talent-recruitment goals. Change, however, is difficult; advancing any institutional framework requires sustained long-term execution to build a healthier, better-structured, and more sustainable system.

In this problem, your team will develop a model to evaluate the health of Xi'an's talent ecosystem and identify a healthy, sustainable talent-attraction pattern. Accordingly, propose and analyze a suite of municipal talent-attraction policies to transition the city from its current state to your proposed healthy and sustainable state.

Specifically, you are asked to:
- Develop and validate a model (or suite of models) to evaluate the health of Xi'an's current talent landscape;
- Propose an achievable and reasonable vision for Xi'an to support a healthy and sustainable talent-attraction policy system;
- Use your model to measure the health of both the current system and the healthy, sustainable system proposed for your chosen city;
- Propose targeted policies and an implementation timeline to support the transition from the current state to your proposed state;
- Use your model to shape and evaluate the effectiveness of your policies;
- Recognizing that change is difficult in practice, discuss the real-world impact of implementing your plan on urban talent mobility both during the transition and in the final state;
- Apply your model to at least 5 of the 15 New First-Tier cities (Chengdu, Chongqing, Hangzhou, Wuhan, Xi'an, Tianjin, Suzhou, Nanjing, Zhengzhou, Changsha, Dongguan, Shenyang, Qingdao, Hefei, Foshan) and analyze its applicability.

Note: Although the problem statement is in Chinese, the submitted paper must be written in English and submitted as a PDF (including a Summary Sheet, Table of Contents, Reference List, and any Appendices), not exceeding 25 pages.
{% endspoiler %}

### Contest Diary

#### Day 1

Morning: Searched the literature, compiled finless porpoise counts across different waters (Yangtze tributaries, Poyang Lake, Dongting Lake, and reserves such as Tian-e-zhou), built a population summary table, and decided to use the $Leslie$ model for Question 1 and the $Logistic$ model for Question 2.

Afternoon: Studied the $Leslie$ model and modeled data from the Tian-e-zhou Reserve spanning 1991 to 2021 (actually just three data points). The key to the modeling was estimating the **survival rate**.

Evening: Tuned the survival rate parameters and completed the fit.

#### Day 2

Morning: Extracted the data fitted by the $Leslie$ model from the previous day (fertility pattern and age distribution).

Afternoon: Used the 2021 predicted distribution to forecast the total finless porpoise population across the reserves 20 years later (2041) under different sex ratios.

Evening: Plotted scatter charts of finless porpoise counts across different regions, thought through how to fit the $Logistic$ model, and refined the paper formatting.

#### Day 3

Morning: By introducing hypothetical data points, successfully fitted the $Logistic$ model to the data using `Auto2Fit`.

Afternoon: Combined this with the forecast from Question 1 to estimate when functional extinction would occur, extracted the predicted values, and wrote up the fitting methodology.

Evening: Polished the figure formatting for the paper.

#### Day 4

Morning: Learned SPSS (though we ended up not using it) and organized all the code.

Afternoon: Translated the code comments and converted file formats.

Evening: Finalized the paper layout, exported it to PDF, added equation numbering, and improved figure quality.

### Models

#### Leslie Population Projection Model

##### Variable Definitions

$$
\begin{aligned}
l\sim&\ \text{sex parameter},\ l=m\text{ for male},\ l=w\text{ for female}\\
x^l(i, k)\sim&\ \text{population of sex } l \text{ in age group } [i,i+1) \text{ in year } k\\
d^l(i)\sim&\ \text{mortality rate for sex } l \text{ in age group } [i,i+1)\\
&\text{(proportion of deaths relative to the total population that year)}\\
s^l(i)=1-d^l(i)\sim&\ \text{survival rate for sex } l \text{ in age group } [i,i+1)\\
&\text{(proportion surviving from age } i \text{ to } i+1 \text{ that year)}\\
b(i)\sim&\ \text{fertility rate (average births per female aged } [i,i+1)\text{)}\\
a(k)\sim&\ \text{proportion of male newborns}\\
[i_1,i_2]\sim&\ \text{reproductive age interval (age range of fertile females)}\\
v^l(i, k)\sim&\ \text{net migration of sex } l \text{ in age group } [i,i+1) \text{ in year } k\\
&\text{(positive for immigration, negative for emigration)}
\end{aligned}
$$

For this problem, literature shows that the average lifespan of the Yangtze finless porpoise is 20 years and the female reproductive age spans from $4$ to $16$ years. Assuming no immigration or emigration in the reserves, we can fix the following parameters:

$$
\begin{aligned}
a(k) =&\ \frac{1}{2}\\
[i_1,i_2]=&\ [4,16]\\
v^l(i, k) =&\ 0
\end{aligned}
$$

##### Recurrence Relations

Based on the variable definitions above, we obtain the following population recurrence relations:

$$
\begin{cases}
\displaystyle x^l(1, k+1) =s^l(0)a(k)\sum_{i=i_1}^{i_2}b(i)x^w(i, k)+v^l(0, k)\\
\displaystyle x^l(i+1,k+1)=s^l(i)x^l(i, k)
\end{cases}
\quad(l=m, w)
$$
Substituting the known parameters yields:
$$
\begin{cases}
\displaystyle x^l(1, k+1) =\frac{1}{2}s^l(0)\sum_{i=i_1}^{i_2}b(i)x^w(i, k)\\
x^l(i+1,k+1)=s^l(i)x^l(i, k)
\end{cases}
\quad(l=m, w)
$$

##### Matrix Recurrence

To perform the recurrence more conveniently, we replace summation with matrix multiplication by introducing the following notation (hereafter, "age $i$" always refers to individuals in the age interval $[i,i+1)$):

Total fertility rate (average lifetime births per female): $\displaystyle\beta=\ \sum_{i=i_1}^{i_2}b(i)$
Fertility pattern (share of births from age-$i$ females among all reproductive-age females): $\displaystyle h(i) =\ \frac{b(i)}{\beta(k)}$

Population distribution vector (age distribution of the population in year $k$): $\bm{x}^l(k) = \ \left[x^l(1, k), x^l(2, k),\cdots, x^l(n, k)\right]^T$

Survival rate matrix (age-structure transition):

$$
S^l = \left[\begin{matrix}
0&0&\cdots&0&0\\
s^l(1)&0&\cdots&0&0\\
0&s^l(2)&\cdots&0&0\\
\vdots&\vdots&\ddots&\vdots&\vdots\\
0&0&\cdots&s^l(n-1)&0
\end{matrix}\right]
$$

Fertility pattern matrix:

$$
H = \left[\begin{matrix}
0&\cdots&0&h(i_1)&\cdots&h(i_2)&0&\cdots&0\\
0&\cdots&0&0&\cdots&0&0&\cdots&0\\
\vdots&\ddots&\vdots&\vdots&\ddots&\vdots&\vdots&\ddots&\vdots\\
0&\cdots&0&0&\cdots&0&0&\cdots&0
\end{matrix}\right]
$$

Transition equations (one can verify that the matrix recurrence below is equivalent to the recurrence relations above):

$$
\begin{cases}
\displaystyle \bm{x}^m(k+1) = S^m\bm{x}^m(k)+\frac{1}{2}s^m(0)\beta H\bm{x}^w(k)\\
\displaystyle \bm{x}^w(k+1) = S^w\bm{x}^w(k)+\frac{1}{2}s^m(0)\beta H\bm{x}^w(k)
\end{cases}
$$

Inspecting the equations above reveals that the main parameter governing the sex distribution is $S^l$, while the parameters governing the total population size are $\beta, H$ and the initial sex ratio.

The fertility rate is modeled using the $\Gamma$ probability distribution:

$$
y = \frac{1}{b^a\Gamma(a)}x^{a-1}e^{-x/b}
$$

Generated via the following formula (given to me by someone else—I don't really understand the derivation behind it):

$$
h(i) = \frac{1}{2^n\Gamma(n)}(i-i_1+1)^{n-1}e^{-(i-i_1+1)/2}
$$

where $n = \frac{i_c-i_1+2}{2}$, $i_1\leqslant i\leqslant i_2$, and $i_1=4,i_2=16,i_c=6$ ($i_c$ is the peak reproductive age). The resulting pattern is shown below (in the code, 1 must be subtracted from every age index to get the actual age, since MATLAB has no index 0 😢):

![Fertility pattern](https://s4.ax1x.com/2022/01/17/7UUfmD.png)

##### Parameter Tuning and Fitting

After manually tuning the survival rate parameters (manual tuning is all I knew how to do...), we obtained the reasonably good fit shown below:

![Fitting 1991–2021 population data](https://s4.ax1x.com/2022/01/17/7UU4TH.png)

{% spoiler Code %}
```matlab
% 由91年对21年估计生存率参数 
% 考虑到的江豚的最大年龄均不超过20岁 
function main 
    format short g; 
    % 以下所指的n维向量均为n*1的列向量 
    % 以下所述的i岁，均指代年龄属于[i-1,i)岁中的江豚，江豚年龄范围设置为[0,20) 
    % 由于MATLAB从数字1开始，所以只能这样表示0~1岁 
    global n; % 考虑到的江豚的最大年龄 
    n = 20; 
    % s1为雄性生存率随时间的关系，s2为雌性的生存率随时间的关系 
    s1 = [1 repmat(0.99, 1, 7) repmat(0.8, 1, 6) repmat(0.7, 1, 3) 0.7 0.3 0]'; 
    s2 = [1 repmat(0.99, 1, 7) repmat(0.88, 1, 6) repmat(0.8, 1, 3) 0.7 0.3 0]'; 
    % 绘制生存率条形图 
    %{ 
    tiledlayout(1, 2); 
    ax1 = nexttile; 
    bar(ax1, s1); 
    ax2 = nexttile; 
    bar(ax2, s2); 
    %} 
    % 假设5只江豚的性别比例，雄性2只，雌性3只 
    x1 = [0 0 0 1 1 zeros(1, 15)]'; 
    x2 = [0 0 0 2 1 zeros(1, 15)]'; 
    % 调用Leslie函数进行1991到2021年的预测 
    Leslie(x1, x2, s1, s2, 31); 
end 
% 初始时的雄性江豚分年龄数量(n维向量)，x1为雄性，x2为雌性 
% 各个年龄段[0,20)的在一年中存活率(n维向量)，s1为雄性，s2为雌性，预测年数为Years年 
function Leslie(x1, x2, s1, s2, Years) 
    global n; 
    % 育龄区间 [i1,i2] 4岁到16岁 
    i1 = 5; 
    i2 = 17; 
    ic = 7; 
    % 生育模式：i岁女性生育数在育龄女性中的比例，用h表示(1*n的行向量) 
    % 使用Gamma分布生成生育模式 
    t = ic - i1 + 2; 
    a = t/2; 
    b = 2; 
    h = [zeros(1, i1-1) gampdf(1:(i2-i1+1), a, b) zeros(1, n - i2)]; 
    h = h / sum(h); 
    % 绘制生育模式条形图 
    %{ 
    bar(h); 
    xlabel('Age', 'FontName', 'Times New Roman', 'FontSize', 11); 
    ylabel('Fertility Pattern', 'FontName', 'Times New Roman', 'FontSize', 11); 
    set(gca, 'xtick', 0:1:20); 
    %} 
    % 数据导出 
    % writematrix(h', 'Leslie.xlsx', 'Range', 'D1'); 
    % 生育模式矩阵 
    H = [h; zeros(n-1, n)]; 
    % 总和生育率 beta （每个雌性个体一生的平均生育率） 
    beta = (i2 - i1 + 1) / 3; % 假设为周期性生殖，每隔3年生一次 
    % 存活率矩阵，S1为雄性，S2为雌性 
    S1 = [zeros(1, n); [diag(s1(2:n, 1)) zeros(n-1, 1)]]; 
    S2 = [zeros(1, n); [diag(s2(2:n, 1)) zeros(n-1, 1)]]; 
    % 种群总数 
    tot = zeros(1, Years); 
    tot(1) = sum(x1) + sum(x2); 
    % 开始递推 
    for k = 2 : Years 
        x1 = S1 * x1 + 1/2 * s1(1) * beta * H * x2; 
        x2 = S2 * x2 + 1/2 * s2(1) * beta * H * x2; 
        tot(k) = sum(x1) + sum(x2); 
        % 提取出2021年江豚年龄分布，用于代码part2的初始参数 
        %{ 
        if k == 31 
            output1 = x1' 
            output2 = x2' 
            save('out.txt', 'o*', '-ascii'); 
            writematrix([x1 x2], '2021.xlsx'); 
        end 
        %} 
    end 
    x = 1991 + [0:Years-1]; 
    plot(x, tot, '-'); 
    hold on 
    DrawDate(); 
    % 导出数据 
    % writematrix([x', tot'], 'Leslie.xlsx'); 
end 
% 绘制观测数据 
function DrawDate() 
    global out; 
    x = [1991 2015 2017 2021]; 
    y = [5 60 80 101]; 
    plot(x, y, '*'); 
    % 导出数据 
    % writematrix([x', y'], 'Leslie.xlsx', 'Range', 'C1'); 
    xlabel('Year', 'FontName', 'Times New Roman', 'FontSize', 11); 
    ylabel('Total Number of Populations(Unit: Head)', 'FontName', 'Times New Roman', 'FontSize', 11); 
    axis([1991 2021 5 105]); 
end
```
{% endspoiler %}

Next, we normalize the 2021 age distribution predicted from 1991, scale it proportionally according to the given sex ratio so that the total population equals 150 individuals (since all five reserves combined hold 150 porpoises, whereas the fit above only covered Tian-e-zhou), and then apply the $Leslie$ model to forecast the total population 20 years ahead.

The idea is straightforward, so let's jump straight into the code:

{% spoiler Code %}
```matlab
% 2021年变化雄雌比对2042年预测 
function main 
    format short g; 
    global n; 
    n = 20; 
    s1 = [1 repmat(0.99, 1, 7) repmat(0.8, 1, 6) repmat(0.7, 1, 3) 0.7 0.3 0]'; 
    s2 = [1 repmat(0.99, 1, 7) repmat(0.88, 1, 6) repmat(0.8, 1, 3) 0.7 0.3 0]'; 
    % 通过1991年预测出的2021年数据，将总个体数目等比例放大到150只，再等比例修改雄雌比例，进而对2041年进行预测 
    x1 = [6.9607761e+00   6.3417223e+00   5.7640680e+00   5.2331215e+00   4.7603080e+00   4.3499696e+00   3.9894351e+00   3.6526676e+00   2.6816939e+00   1.9513385e+00   1.4179936e+00   1.0431283e+00   7.8205754e-01   5.9151737e-01   3.8581006e-01   2.4277269e-01   1.4821516e-01   9.1458084e-02   2.5760444e-02   0.0000000e+00]'; 
    x2 = [6.9607761e+00   6.3417223e+00   5.7640680e+00   5.2331215e+00   4.7603080e+00   4.3499696e+00   3.9894351e+00   3.6526676e+00   2.9498632e+00   2.3611196e+00   1.8873495e+00   1.5272442e+00   1.2595115e+00   1.0479091e+00   7.8112692e-01   5.6174581e-01   3.9194451e-01   2.4185443e-01   6.8121672e-02   0.0000000e+00]'; 
    % 单位化 
    e1 = x1 / sum(x1); 
    e2 = x2 / sum(x2); 
    % 绘制单位化后的雌雄分布比例条形图 
    tiledlayout(1, 2); 
    ax1 = nexttile; 
    bar(ax1, e1); 
    %ylabel('比例'); 
    xlabel('Age', 'FontName', 'Times New Roman', 'FontSize', 11); 
    ylabel('Ratio', 'FontName', 'Times New Roman', 'FontSize', 11); 
    title('Male', 'FontName', 'Times New Roman', 'FontSize', 11); 
    ax2 = nexttile; 
    bar(ax2, e2); 
    xlabel('Age', 'FontName', 'Times New Roman', 'FontSize', 11); 
    ylabel('Ratio', 'FontName', 'Times New Roman', 'FontSize', 11); 
    title('Female', 'FontName', 'Times New Roman', 'FontSize', 11); 
	figure;
    % 雄雌比0.7到1.3计算 
    for k = 1:7 
        alpha = 0.7 + 0.1 * (k-1); 
        % 计算对应于alpha雌雄个体数目 
        x1 = e1 * 150 * alpha / (alpha + 1); 
        x2 = e2 * 150 / (alpha + 1); 
        Leslie(k, x1, x2, s1, s2, 21); %2021年到2041年 
    end 
    % 用元胞数组Tot保存每一种性别比例下每一年的总种群数量 
    global Tot; 
    x = [2021:2041]'; 
    % 从21年到41年每一年的预测值，用于第二问 
    %{ 
    output = Tot{1, 1}; 
    save('out.txt', 'output', '-ascii'); 
    output = [x output']; 
    writematrix(output, '从21年到41年每一年的预测值.xlsx'); 
    %} 
    % k为不同的alpha个数 
    for k = 1:7 
        plot(x, Tot{k}, '*-'); 
        hold on; 
        %Sum(k, 1) = Tot{k}(21); 
    end 
    % 对不同预测值做图 
    legends = string(0.7:0.1:1.3); 
    legend(legends); 
    axis([2021 2041 150 900]); 
    xlabel('Year', 'FontName', 'Times New Roman', 'FontSize', 11); 
    ylabel('Total Number of Populations(Unit:Head)', 'FontName', 'Times New Roman', 'FontSize', 11); 
end 

% Leslie和代码part1相同部分不再解释 
function Leslie(Id, x1, x2, s1, s2, Years) 
    global n; 
    i1 = 5; 
    i2 = 17; 
    ic = 7; 
    t = ic - i1 + 2; 
    a = t/2; 
    b = 2; 
    h = [zeros(1, i1-1) gampdf(1:(i2-i1+1), a, b) zeros(1, n - i2)]; 
    h = h / sum(h); 
    H = [h; zeros(n-1, n)]; 
    beta = (i2 - i1 + 1) / 3; 
    S1 = [zeros(1, n); [diag(s1(2:n, 1)) zeros(n-1, 1)]]; 
    S2 = [zeros(1, n); [diag(s2(2:n, 1)) zeros(n-1, 1)]]; 
    tot = zeros(1, Years); 
    tot(1) = sum(x1) + sum(x2); 
    for k = 2 : Years 
        b = beta; 
        x1 = S1 * x1 + 1/2 * s1(1) * b * H * x2; 
        x2 = S2 * x2 + 1/2 * s2(1) * b * H * x2; 
        tot(k) = sum(x1) + sum(x2); 
    end 
    global Tot; 
    Tot{1, Id} = tot; 
end
```
{% endspoiler %}

The forecast results are shown below:

![Effect of different 2021 sex ratios on the population 20 years later](https://s4.ax1x.com/2022/01/17/7UUIkd.png)

#### Logistic Curve Fitting

Compared to the model above, this part is much more brute-force: we simply want to fit a $Logistic$ function directly to the target data, using the following approach:

First, the $Logistic$ function is the solution to the following differential equation:

$$
\frac{dx}{dt}=u(x-a)^2-r(x-a)
$$

Solving this gives:

$$
x = \frac{r}{u+e^{rt+c}}+a
$$

The original equation does not actually include the parameter $a$, but omitting $a$ (i.e., setting the lower asymptote to $0$) produces a poor fit for recent years.

We first plot the discrete population series across different regions to select suitable data:

![Population scatter plots across different regions](https://s4.ax1x.com/2022/01/17/7Uycp4.png)

Code used to generate the plot (which includes the actual observed data):

{% spoiler Code %}
```matlab
% 观测数据散点图
x1 = [1988 1991 1993 1994 1997 2000 2006 2011 2012 2017 2019];
y = [2700 2700 2700 2500 2000 2000 1800 1000 1045 1012 1040];
plot(x1, y, '*-');
hold on;
s = "种群数量";
x2 = [2006 2012 2017];
y = [1225 505 445];
plot(x2, y, '*-');
hold on;
s = [s "长江干流"];
x3 = [1997 2000 2006 2007 2009 2010 2012 2016 2017];
y = [250 388 450 180 145 114 90 100 110];
plot(x3, y, '*-');
hold on;
s = [s "洞庭湖"];
x4 = [1998 2012 2017];
y = [300 450 457];
plot(x4, y, '*-');
hold on;
s = [s "鄱阳湖"];
legend(s, 'FontSize', 15);
```
{% endspoiler %}

In the end, we chose to apply the $Logistic$ forecast to the **total population**. Because too few observed data points were available, we had to add several hypothetical points:

![Hypothetical data points](https://s4.ax1x.com/2022/01/17/7UcFPO.png)

We then performed the fit using Auto2Fit (Auto2Fit is quite hard to find online, so here is a Baidu Netdisk download link: [Access code: 1234](https://pan.baidu.com/s/1lFvhm4VQEQEIfrZTC32o4A?pwd=1234)).

Auto2Fit scripts are concise and easy to follow: simply declare the variables, write the tunable parameters directly into the expression, and click the Run button at the top to fit (fitting script below):

```matlab
Variable x, y;
Function y=a/(b+exp(a*x+c))+d;
Data;
         0    2.7000
    4.0000    2.6000
    6.0000    2.4000
    7.0000    2.2000
    9.0000    2.0000
   10.0000    1.8000
   13.0000    1.4000
   17.0000    1.2000
   21.0000    1.0450
   26.0000    1.0120
```

![Comparison of the two fitted curves](https://s4.ax1x.com/2022/01/17/7UUb1P.png)

Code for plotting the fitted curves:

{% spoiler Code %}
```matlab
% 用logistic函数进行拟合 
function main 
    % 观测数据 
    y = [2700 2600 2400 2200 2000 1800 1800 1400 1200 1045 1012]'; 
    x = [1991 1995 1997 1998 2000 2001 2004 2006 2008 2012 2017]'; 
    % 对种群总数缩放1000倍，为了有更好的拟合效果 
    y = y / 1000; 
    % 将年份对1991年做差 
    x = x - 1991; 
    plot(x, y, '*'); 
    hold on 
    % 定义logistic拟合函数f，包含4个参数a,b,c,d，变量x 
    f = @(a, b, c, d, x) a./(b+exp(a.*x+c))+d; 
    x = 0:50; 
    % 通过Auto2Fit求解拟合参数 
    y = f(0.34765, 0.1972, -4.8873, 1.028273819, x); 
    plot(x, y, '-'); 
    hold on 
    axis([0 50 0.5 3]); 
    % 这种没有限制种群总数下限的拟合（效果一般） 
    y = f(0.064, 0.009329, -4.332468, 0, x); 
    p = plot(x, y, '-'); 
    p.Color = '#EDB120'; 
    xlabel('t', 'FontName', 'Times New Roman', 'FontSize', 11); 
    ylabel('x', 'FontName', 'Times New Roman', 'FontSize', 11); 
end
```
{% endspoiler %}

Because ex-situ conserved finless porpoises accounted for a negligible fraction of the total population prior to 2021, the curve fitted above can be treated as the trajectory of the overall population. After 2021, as the reserve population makes up an increasingly large share of the total, simply subtracting the ex-situ forecast gives the projected population trajectory without ex-situ conservation.

![Forecast results](https://s4.ax1x.com/2022/01/17/7UUotA.png)

Plotting code:

{% spoiler Code %}
```matlab
function main 
    % x均为种群数量，t为年份 
    t = [1991 1995 1997 1998 2000 2001 2004 2006 2008 2012 2017]'; 
    % x0为原始观测数据 
    x0 = [2700 2600 2400 2200 2000 1800 1800 1400 1200 1045 1012]'; 
    plot(t, x0, '*'); 
    hold on 
    % x1为第一问中21年到41年的预测数据 
    % 由于前30年数据迁徙保护在总种群数目中占比较小，可用线性增长代替 
    x1 = [5:4.8387:150 1.5000000e+02   1.6302948e+02   1.7713275e+02   1.9243870e+02   2.0909418e+02   2.2723304e+02   2.4696784e+02   2.6840726e+02   2.9168075e+02   3.1695127e+02   3.4441046e+02   3.7426423e+02   4.0672256e+02   4.4200119e+02   4.8033226e+02   5.2197542e+02   5.6722229e+02   6.1639384e+02   6.6983573e+02   7.2791722e+02   7.9103528e+02]; 
    t = 1991:2041; 
    plot(t, x1, '-', 'linewidth', 1.5); 
    hold on 
    % x2为第二问前置程序中拟合的总种群数目的结果 
    x2 = f(t-1991) * 1000; 
    plot(t, x2, '-', 'linewidth', 1.5); 
    hold on 
    % x3为总种群数目减去迁移保护的种群数目 
    x3 = x2 - x1; 
    plot(t, x3, '-', 'linewidth', 1.5); 
    hold on 
    % x4为功能性灭绝阈值 
    x4 = repmat(500, 1, 51); 
    plot(t, x4, 'r--', 'linewidth', 1); 
    legends = ["Total number of observations" "Number of migration protection" "Predicted total number" "Number under natural conditions" "Functional extinction threshold"]; 
    legend(legends, 'FontName', 'Times New Roman', 'FontSize', 11); 
    xlabel('Year', 'FontName', 'Times New Roman', 'FontSize', 11); 
    ylabel('Yangtze Finless Porpoise Population(Unit: Head)', 'FontName', 'Times New Roman', 'FontSize', 11); 
    axis([1991 2041 0 3000]); 
    % 制表 
    % writematrix([t' x1' x2' x3'], 'data.xlsx'); 
end 
% 由代码part1确定的拟合函数 
% x为相对1991年的差值，f(x)*1000为预测的种群总数 
function ret = f(x) 
    a = 0.34765; 
    b = 0.1972; 
    c = -4.8873; 
    d = 1.028273819; 
    ret = a./(b+exp(a.*x+c))+d; 
end
```
{% endspoiler %}

That completes the entire fitting workflow. It actually wasn't very complicated—it was just my first time doing this, so I wasn't very fluent with MATLAB functions yet. Below are a few commonly used functions I noted down for reference:

```matlab
% 在同一个figure中绘制多个子图
tiledlayout(1, 2); 
ax1 = nexttile; 
bar(ax1, s1); 
ax2 = nexttile; 
bar(ax2, s2); 

% 离散Gamma函数
gampdf(x, a, b);

% 将矩阵导出为Excel表格，文件名的后缀要用.xlsx或.xls
% writematrix(矩阵名称, '文件名.xlsx', 'Range', '矩阵输入的左上角对应Excel中的单元格,横轴为A-Z,纵轴为1,2,3...');
writematrix(m, 'Leslie.xlsx', 'Range', 'D1');

% 对x,y轴加标签，标题也是可以的，设置字体，字体大小
xlabel('Year', 'FontName', 'Times New Roman', 'FontSize', 11);
ylabel('Total Number of Populations(Unit: Head)', 'FontName', 'Times New Roman', 'FontSize', 11); 

% x,y轴范围限制，[x左端点 x右端点 y左端点 y右端点]
axis([1991 2021 5 105]);

% 同一个图像中有多个曲线，对不同曲线进行标注，方法是创建一个字符向量，从左到右，分别代表绘制曲线的顺序
legends = string(0.7:0.1:1.3);
legend(legends);

% 设置曲线颜色
p = plot(x, y, '-'); 
p.Color = '#EDB120'; % 好像还可以用RGB设置

% 设置曲线宽度，参数'linewidth'
plot(t, x3, '-', 'linewidth', 1.5); 
```

Finally, a huge thank-you to my teammates for all our joint efforts 😆 in completing the entire paper (their English grammar, typesetting, and formatting were genuinely top-notch—otherwise everything I built above would have just been window dressing ~(>_<)).
