## 项目介绍

快手大模型应用算法社招一面。原文先聊项目，再问 Diffusion、最近的学习和推理效率，最后手写二分。下面按提问顺序整理，短答是编辑练习，面试日期和现场答案未记下。

<details data-binding-status="pending_semantic_verification">
<summary>（1）介绍一下项目。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说项目解决什么问题，原先的做法卡在哪里。挑一条自己负责的链路，讲清输入、关键处理和输出，再说用什么样本或测试验收。</p>

## 模型与近期学习

项目介绍后还问了些相关基础知识，记录里没有具体题面。

<details data-knowledge-key="diffusion-basics">
<summary>（2）讲讲你对 Diffusion 的了解。</summary>
</details>
<p>扩散模型可以通过学习去噪来生成样本。以预测噪声的 DDPM 为例，训练时随机选一个时间步，给真实样本加噪，再让模型预测加进去的噪声。生成时从随机噪声出发，用训练好的模型做预测，调度器根据预测逐步更新样本。像素空间扩散直接对图像等数据加噪；潜空间扩散先编码成潜变量，在潜空间加噪和采样，最后还需要解码。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）最近有看什么新东西吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一项最近真正读过或试过的技术，先说它要解决哪个问题。再挑一个和已有方法不同的地方，讲清自己验证了什么，还有哪一点没弄明白。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）推理效率怎么考虑？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先看是单次响应慢，还是同时来很多请求时处理不过来。在模型、硬件和输入分布相同的条件下，把排队和计算耗时分开测。比如加大批次可能提高吞吐，也可能让请求多等一会儿，所以还要一起看尾延迟、显存和输出质量。</p>

## 手写题

<details data-knowledge-key="algorithm-array">
<summary>（5）手写一道简单的二分题，具体题面未记录。</summary>
</details>
<p>先确认判定条件和返回要求。比如练习在数组里找第一个满足条件的位置，假设条件从左到右由假变真，就把左右边界初始设为 0 和数组长度。中点满足就把右边界移到中点，否则把左边界移到中点之后。两边相遇时，若位置等于数组长度就表示没找到。</p>
