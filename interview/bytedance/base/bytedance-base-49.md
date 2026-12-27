## 面试记录与题序

字节跳动剪映后端 AI 开发三面，时长约 1 小时。原帖发表于 2026 年 4 月，列了 9 组问题，末尾还有一道没有编号的算法题。以下按原文顺序展开，短答由编辑整理，项目做法和硬件配置要据实回答。

## 实习、项目与 AI Coding

<details data-knowledge-key="agent-resume-interview">
<summary>（1）实习经历深挖（未列出具体问句）</summary>
</details>
<p>我会选一项真实任务，说清接手时进展到哪、自己具体改了什么、怎么验收。遇到过验收没通过的情况，就讲一次排查和修复过程，分清我的工作和同事的贡献。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（2）你的项目难在哪里？</summary>
</details>
<p>我会从一个能复现的问题讲起，先说期望行为和实际表现，再解释为什么直觉上的做法解决不了。跨端问题可以拿一次请求对照前端传参、接口约定和落库结果，说明难点究竟在哪一层。</p>

<details data-knowledge-key="agent-coding">
<summary>（3）用 AI Coding 做全栈开发，流程是怎样的？</summary>
</details>
<p>先对齐用户要完成的操作、接口字段和失败时的返回值，再让工具分别检查前后端现有代码。改动从一条能跑通的路径开始，补上接口测试和页面交互测试。最后联调，核对用户看到的结果和实际保存的数据。</p>

<details data-knowledge-key="agent-coding">
<summary>（4）这些问题你是怎么解决的？</summary>
</details>
<p>我会接着刚才的难点讲。比如前端把空值当成没修改，后端却当成要清空，就把缺字段和显式空值的含义写进接口约定。两种输入都补测试，最后从页面提交一次再读回数据确认。</p>

<details data-knowledge-key="llm-model-selection">
<summary>（5）用的是什么模型？</summary>
</details>
<p>我会按实际调用记录讲清模型名、版本和用在哪个环节。工具如果只显示一个自动路由的别名，我就说能确认到这一层，不凭生成风格猜它背后的模型。</p>

<details data-knowledge-key="llm-model-selection">
<summary>（6）不同模型用起来有什么区别？</summary>
</details>
<p>可以拿同一个修复任务来比，固定代码版本、提示和工具权限。除了等多久，还看能不能找对文件、一次通过测试、少改无关代码。单次手感只作线索，多试几类任务再说哪个更适合。</p>

<details data-knowledge-key="agent-coding">
<summary>（7）在 CLI 和 IDE 里做 Vibe Coding 有什么区别？</summary>
</details>
<p>在 IDE 里我能选中一段代码，边看上下文边审改动。命令行更方便把仓库搜索、构建和测试串成重复使用的流程。两种入口的能力有交集，实际能读哪些文件、能否执行命令，要看工具配置和授权。</p>

## 框架与多智能体

<details data-knowledge-key="build-agent-framework">
<summary>（8）LangGraph 有哪些组件，各能实现什么功能？</summary>
</details>
<p>可以用状态、节点和边来理解。状态保存任务进度，节点执行模型调用或工具操作并返回更新，边决定接下来去哪。条件边能做分支和循环，配上检查点还能在中断后恢复。</p>

<details data-knowledge-key="build-agent-framework">
<summary>（9）这个框架的优点在哪里？</summary>
</details>
<p>同一个任务要分支、等待审批、失败后继续时，显式的图便于查清停在哪一步、还缺什么状态。跨进程恢复要有可靠的检查点存储，重新执行的写操作还得防重。简单直线流程直接调用函数可能更省事。</p>

<details data-knowledge-key="agent-subagents">
<summary>（10）介绍一下 Deep Agents 的设计框架，也可以在白板上画出大致架构，按系统设计来讲。</summary>
</details>
<p>我会先画主智能体和底层的 LangGraph 运行时，再从主智能体连到工具、文件存储和子智能体。长材料放文件里，子任务只拿必要上下文，完成后带着产物引用回来，由主智能体核验并汇总。规划能力是否启用要看版本和配置。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）最近的 Agent Swarm 有了解吗，是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认指的是某个具体框架，还是一组智能体的协作方式。按后一种理解，不同智能体可以各管一类任务，再根据中间结果移交控制权。要约定谁接手、交哪些信息以及何时停止，避免来回转交。</p>

## 评估与技能设计

<details data-knowledge-key="agent-eval-framework">
<summary>（12）怎么建立评估体系？</summary>
</details>
<p>先从真实任务里选常见、边界和失败样本，给每个样本写清起点、目标状态和不能违反的条件。比较模型时用同一套流程，比较流程时用同一个模型。记录结果、调用轨迹、耗时和成本，让失败能被复现。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（13）怎么判断效果好坏，什么算 Bad Case？</summary>
</details>
<p>比如要求导出报告，先查文件是不是这次新生成的，再核对范围和数字。即使内容对了，越权读了别人的数据也要判失败。把失败分成证据缺失、推断错误和执行失败，再回到对应步骤修。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（14）最后项目效果怎么样？</summary>
</details>
<p>我会拿同一批任务的前后结果说话，报清完成了多少、失败了多少、哪些还得人工修改。只做过离线验证就说明样本范围，线上收益没有测过就留空。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（15）如果把 Skills 用到你的项目里，会怎么设计？</summary>
</details>
<p>我会找一个经常重复、又能验收的任务，比如接口变更检查。技能说明写清什么变更会触发、要读哪些文件、怎么找调用方、最后要跑哪些测试。拿该触发和不该触发的例子各试一遍，执行权限仍由宿主控制。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（16）你提到抽象通用技能、赋予特定技能，能详细展开吗？</summary>
</details>
<p>比如检查接口兼容性，通用部分负责对比字段、找调用方和汇总失败。订单模块再按需加载状态流转、金额精度等业务规则。只有处理订单的角色需要加载这份说明，真正访问数据时仍要单独鉴权。</p>

<details data-knowledge-key="prompt-system">
<summary>（17）PE 怎么分层设计才能减少问题？</summary>
</details>
<p>如果 PE 指提示工程，我会把稳定的角色和限制放在上层，业务规则单独维护，每次只补当前任务和必要资料。检索到的内容当作数据，不能让其中的命令改掉系统权限。再用指令冲突、缺资料和越权请求检查分层有没有用。</p>

## 本地部署、训练与推理

<details data-knowledge-key="llm-open-source-deployment">
<summary>（18）做过模型的本地部署、训练吗？</summary>
</details>
<p>我会把跑通推理服务和更新模型参数分开讲。前者说明模型怎么加载、请求怎么进来、资源怎么测，后者再讲训练数据、目标和验证结果。只做过部署就说清没有训练过。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）了解强化学习和监督微调吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>监督微调用示范答案训练，让模型更倾向生成这些目标内容。强化学习让模型尝试生成结果，根据奖励调整生成策略。示范和奖励都可能有偏差，比如只奖励篇幅，回答就可能变长却没更准确。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（20）本地部署的模型有多大？</summary>
</details>
<p>我会先报实际模型版本和参数量，再说明加载精度与量化方式。比如 70 亿个参数按每个 2 字节粗算，光权重就约 14 GB，还没算推理缓存和临时空间。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（21）你的 GPU 有哪些指标和参数？</summary>
</details>
<p>我会按机器记录报型号、卡数、单卡显存和卡间连接，再根据任务补充内存带宽和对应精度下的算力。讲实际效果时还要带上批大小、输入长度、峰值显存和吞吐，规格表上的峰值不能当实测。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（22）怎么做推理优化和并行加速？</summary>
</details>
<p>先分开测首个 token 的等待时间和后续生成速度。并发请求多时可以连续组批，提高吞吐，单卡放不下模型时再评估张量并行，把大矩阵的计算分到多张卡上。多卡要交换中间结果，通信开销大时延迟反而会上升。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（23）讲讲显存。</summary>
</details>
<p>显存存放 GPU 计算要用的数据。推理时除了权重，还得留出 KV 缓存和工作区，序列越长、并发越大，缓存通常越占空间。训练时还要考虑中间激活、梯度和优化器状态，所以能推理不代表能全量训练。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（24）讲讲 CUDA 的架构。</summary>
</details>
<p>以常见的核函数调用为例，CPU 发起计算，GPU 把线程按块组织，多个块组成网格。线程块分配到流式多处理器上执行，块内可以用共享内存协作。一个 warp 有 32 个线程，走不同分支时可能降低执行效率。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（25）模型训练有哪些同步方式？</summary>
</details>
<p>同步数据并行时，各卡在自己的样本上算梯度，汇总并按约定归一化后，再用一致的梯度更新副本。异步方案允许各个工作进程在不同时间提交更新，等待少一些，但梯度可能是用较旧的参数算出来的。</p>

<details data-knowledge-key="llm-open-source-deployment">
<summary>（26）分布式训练怎么提高通信效率？</summary>
</details>
<p>可以把小梯度合并成桶，一桶准备好就启动异步 All-Reduce，让通信和剩下的反向计算重叠。桶太小会增加启动次数，太大又会推迟第一次通信。各进程还要按一致的顺序参加集合通信，再用时间线看真正省了多少等待。</p>

## 算法题

<details data-binding-status="pending_semantic_verification">
<summary>（27）找出小于 n 的最大数（候选范围和构造条件缺失）</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先问 n 是什么类型，答案能从哪些数里选。如果 n 是整数、候选是任意整数，答案就是 n 减 1。若只能用给定数字拼接，还得问位数、数字能否重复以及前导零的规则，才能确定算法。</p>
