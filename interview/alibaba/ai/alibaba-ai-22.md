### 阿里云 AI Infra 一面：FlashAttention 与 AI Coding

候选人自述为阿里云 AI Infra 一面，方向是大模型推理性能优化与加速，线上约30分钟、1位面试官。标题仅记“0914”，面试年份未明。

面试经历、岗位方向与轮次来自候选人自述，未独立认证。下列短答与教学例子由编辑补充，不是候选人现场答案或企业标准答案。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）算子在 AI 推理技术栈和优化栈中处于何位置？</summary>
<p>关联知识点待核实。</p>
</details>

模型图的张量操作由运行时调度到设备 kernel 或库函数；优化算子可减少计算、内存搬运、访存延迟和启动开销，但端到端收益还受调度、KV、通信与占比限制。先测瓶颈再优化。

<details data-binding-status="pending_semantic_verification">
<summary>（2）操作较多的硬件平台是哪些？</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实硬件、型号、软件栈和实验任务说明，原帖未披露实际答案。

<details data-binding-status="pending_semantic_verification">
<summary>（3）海光的软件生态是 HIP 吗，HIP 全称？</summary>
<p>关联知识点待核实。</p>
</details>

HIP 是 AMD 维护的 Heterogeneous-computing Interface for Portability，提供可移植 C++ 运行时与 kernel 语言。海光2025年度报告描述其自研 DTK 软件栈；具体是否支持、兼容到哪一版 HIP 需核实相应型号与 SDK，不把品牌等同于单一 API。

<details data-binding-status="pending_semantic_verification">
<summary>（4）海光与 CUDA 生态的异同？</summary>
<p>关联知识点待核实。</p>
</details>

共同目标是异构设备并行计算，通常涉及内存管理、kernel、流、事件与算子库。CUDA 是 NVIDIA 的平台；不同厂商工具链、编译目标、API支持、库覆盖、硬件特性和调试器可能不同，兼容应按正式版本逐项测。

<details data-binding-status="pending_semantic_verification">
<summary>（5）海光 DCU 与 GPU 有什么差别？</summary>
<p>关联知识点待核实。</p>
</details>

海光官方称其 DCU 属于 GPGPU 一类，不是 CPU 与 GPU 那样绝对排斥的分类。比较必须明确具体 DCU/GPU 型号、精度、并行执行宽度、内存带宽、片上存储与软件栈，不能用名称推导所有硬件差异。

<details data-binding-status="pending_semantic_verification">
<summary>（6）两个差别怎样影响算子开发？</summary>
<p>关联知识点待核实。</p>
</details>

kernel 的 tile 大小、线程组织、向量宽度、内存访问、矩阵指令、寄存器压力及编译器优化依具体设备；先做正确性对照，再测不同 shape、精度与并发下的时延和带宽。

<details data-binding-status="pending_semantic_verification">
<summary>（7）CUDA 生态的算子库或实现能直接用于海光吗？</summary>
<p>关联知识点待核实。</p>
</details>

源码级移植与二进制兼容不同；CUDA 专用设备代码、编译产物和库不能由相似 API 推定可直接执行，应核正式适配库、目标架构、编译器与可移植源码，真实运行验证。

<details data-binding-status="pending_semantic_verification">
<summary>（8）为什么不能只调整 API 就直接使用？</summary>
<p>关联知识点待核实。</p>
</details>

API映射只处理部分调用合同，设备指令集、特定内建函数/矩阵指令、内存/同步语义、线程分组与库 ABI 都可能不同。需重新编译、条件化核心代码，做输出误差/边界/性能验证；官方 HIP porting guide 也要求核查不同设备特性。

<details data-binding-status="pending_semantic_verification">
<summary>（9）是否实际优化过推理算子？</summary>
<p>关联知识点待核实。</p>
</details>

只按本人真实 kernel、硬件版本、测试 shape、基线和精度报告；原帖没有披露具体优化。

<details data-binding-status="pending_semantic_verification">
<summary>（10）大模型推理哪些算子关键？</summary>
<p>关联知识点待核实。</p>
</details>

常见热点包括线性层矩阵乘、注意力、归一化、激活、采样；长上下文下 attention/KV 访存也可能主导。Prefill 与 Decode 的瓶颈和批大小不同，需按实际 profiling 排序，不宣称固定通用热点。

<details data-binding-status="pending_semantic_verification">
<summary>（11）知道关键算子的大概原理吗？</summary>
<p>关联知识点待核实。</p>
</details>

例：矩阵乘按块复用输入和权重，关注访存合并、累加精度与并行度；注意力由QK相似度、掩码、归一化及V加权组成。实际题目未指定算子，不替面试官补设。

<details data-knowledge-key="transformer-arch">
<summary>（12）了解 FlashAttention 的实现吗？</summary>
</details>

<p>它把注意力计算按块组织，复用片上内存中的数据，避免反复读写完整的n×n注意力中间矩阵。通过逐块维护Softmax归一化统计与输出累积，数学上仍对应标准精确Attention；浮点实现可能有数值差异。优化重点是数据搬运和中间显存，没有把稠密注意力的两两交互变成线性计算。实际收益要固定硬件、输入形状和精度测量。</p>

<p>教学例子（非原项目基准）：在全量注意力的量级设定中，长度从n变为2n，位置对由n²增至4n²。分块可以减少完整矩阵的物化与搬运，却不意味着这些交互自动消失，也不能据此承诺固定加速倍数。</p>

技术核对：[Triton：Fused Attention](https://triton-lang.org/main/getting-started/tutorials/06-fused-attention.html)。

知识导航：[Transformer 架构原理](../../../knowledge/llm/basics/transformer-arch.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（13）参与的论文主要做什么？</summary>
<p>关联知识点待核实。</p>
</details>

按真实论文问题、方法、本人贡献和结果说明；原帖未披露论文题名，不能补论文内容。

<details data-binding-status="pending_semantic_verification">
<summary>（14）论文/项目最主要挑战是什么？</summary>
<p>关联知识点待核实。</p>
</details>

用真实卡点和可复现错误/性能证据、比较方案与验收标准说明，不凭方向猜实验结论。

<details data-binding-status="pending_semantic_verification">
<summary>（15）比较深入的算子有哪些？</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际源码、输出对照与性能数据说明，不把只读过的库说成自己优化过。

<details data-knowledge-key="agent-coding">
<summary>（16）如何用 AI Coding 提升效率？</summary>
</details>

<p>先给出目标、验收样例、允许修改范围和现有约束，让AI读取相关代码、调用方与测试，再按依赖拆成可验证的小任务。一次完成连贯的小补丁，按影响运行验证并审查diff；把错误信息和真实测试结果反馈到下一轮。保留代码基线、用户已有修改和上下文记录，效率用成功交付、返工和成本衡量，不能只看生成速度或模型自称完成。</p>

<p>教学例子（非原项目经历）：修复空输入崩溃时，先提供可复现输入与期望行为，再让AI提交小补丁，运行覆盖该输入的回归检查并审查差异；测试未运行就标明未验证，不能把代码已经生成当成修复成功。</p>

技术核对：[SWE-bench：仓库任务与测试评测](https://www.swebench.com/original.html)、[Git：diff比较](https://git-scm.com/docs/git-diff)。

知识导航：[Coding Agent 的架构与执行循环](../../../knowledge/llm/agent/agent-coding.md)。

<details data-knowledge-key="agent-coding">
<summary>（17）让 AI 更好执行意愿的经验技巧？</summary>
</details>

将问题和验收可执行化：固定可复现输入、边界、依赖约束与基线，要求小改动、先写测试或最小反例、查看实际 diff 和运行证据，再修正；不让模型凭猜测改未授权范围。

<details data-binding-status="pending_semantic_verification">
<summary>（18）手撕：一列数字两两相邻成对，一个落单，找落单值的位置。</summary>
<p>关联知识点待核实。</p>
</details>

若每对是独立连续组且相邻组值不同，落单使后续配对奇偶位置翻转；二分时将 mid 调整为偶数，a[mid]==a[mid+1] 则落单在后，否则在前（含mid），时间 O(log n)、空间 O(1)。若同值可连续出现多个相邻对且不保证边界，判定可能不单调；此时按连续值的奇偶组线性扫描，或先澄清每值恰两次的条件。原帖未给空数组和非法输入合同。

## 其他环节

原帖开场自我介绍、结束反问；未披露反问内容与代码实际结果。

## 延伸阅读（非原题主绑定）

### 技术来源核对（教学边界，非原项目工具）

- [AMD HIP 7.1.1 官方定义](https://rocm.docs.amd.com/projects/HIP/en/docs-7.1.1/what_is_hip.html)
- [AMD CUDA 到 HIP 移植指南](https://rocm.docs.amd.com/projects/HIP/en/latest/how-to/hip_porting_guide.html)
- [海光信息2025年年度报告，第14页相关产品及DTK](https://static.cninfo.com.cn/finalpage/2026-04-08/1225083088.PDF#page=14)
- [海光信息2026年半年度报告，第15页相关DCU分类](https://big5.sse.com.cn/site/cht/www.sse.com.cn/disclosure/listedinfo/announcement/c/new/2026-08-14/688041_20260814_PPJC.pdf#page=15)