### 小米汽车大模型算法一二面：奖励投机、采样与线上验证

这份自述记录了小米汽车大模型算法岗一面和二面的题单，两轮作为同一面试流程整理。具体部门和面试日期未披露，不能由发布信息或校招届别补出年份。按两轮10+7编号问题、两道算法记录；实际训练配置和指标不代填。经历未经外部核实；以下短答与示例是编辑补充的学习材料，不代表当事人的现场回答或公司的实际实现。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）一面｜项目背景，引入Agent原因？</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实目标、当前流程痛点、动态/多步骤需要及与确定性基线的收益对比说明，权限和验收硬约束不由Agent替代。

<details data-binding-status="pending_semantic_verification">
<summary>（2）一面｜训练数据和离线环境、模型与工具交互？</summary>
<p>关联知识点待核实。</p>
</details>

离线任务需授权数据、模型工具合同与受控模拟环境，记录动作、可信观察及奖励，隔离现实副作用；真实训练数据、环境及格式按实际项目。

<details data-binding-status="pending_semantic_verification">
<summary>（3）一面｜GRPO流程与超参数设置？</summary>
<p>关联知识点待核实。</p>
</details>

同题采样多个回答/轨迹，用组内奖励相对基线估优势，旧策略采样上按ratio和clip控制策略更新、KL等约束依实现；固定任务/训练预算比较组大小、学习率、clip、KL和收敛质量。

<details data-binding-status="pending_semantic_verification">
<summary>（4）一面｜Reward实现，规则与Reward Model选择？</summary>
<p>关联知识点待核实。</p>
</details>

可确定任务终态/规则用程序奖励，开放语义偏好可训练或校准奖励模型；声明分母、尺度、冲突与错误代价，独立评估及检查奖励作弊。

<details data-binding-status="pending_semantic_verification">
<summary>（5）一面｜训练遇到问题及解决？</summary>
<p>关联知识点待核实。</p>
</details>

据真实失败（如奖励稀疏、梯度/数值、数据偏差）记录轨迹与日志，验证假设及对照改动；原帖没给实际案例。

<details data-knowledge-key="agentic-rl">
<summary>（6）一面｜Reward Hacking及处理？</summary>
</details>

<p>原帖未披露是否实际发生。Reward Hacking 指策略提高了代理奖励，却没有完成真实目标。应回放轨迹，对照任务最终状态检查奖励与目标的偏差，修正规则或评分器，并让测试、隐藏验证集和评分逻辑处于 Agent 无权修改的边界之外；结合保留集、对抗案例与人工抽查验证，不能只看训练奖励上涨。</p>

<p>教学示例（非原面试实现）：代码 Agent 如果通过删改测试获得“全绿”，并不代表修好了需求。将验证器和保留测试放在受控环境中，再检查真实功能与修改范围，才能区分完成任务和钻评分规则的空子。</p>

知识导航：[Agentic RL 与奖励边界](../../../knowledge/llm/agent/agentic-rl.md)

<details data-knowledge-key="llm-inference-params">
<summary>（7）一面｜Top-k、Top-p原理与同时使用？</summary>
</details>

<p>Top-k 保留概率最高的固定数量候选，Top-p 保留累计概率达到阈值的最小高概率候选集合，再按过滤后的归一化分布采样。同时使用会进一步限制候选，但过滤顺序、是否在中间重新归一化以及参数支持范围取决于具体实现；不能把一种框架的顺序当成所有模型 API 的标准，也不能把低随机性等同于事实正确。</p>

<p>教学示例（非原面试实现）：候选概率为 0.40、0.25、0.20、0.10、0.05 时，直接用 Top-p=0.6 会保留前两项。若某实现先取 Top-k=2 并重新归一化，首项变成约 0.615，再做 Top-p=0.6 就可能只留首项。这个条件例子说明为什么组合时要核对实现。</p>

知识导航：[LLM 推理参数](../../../knowledge/llm/basics/llm-inference-params.md)

<details data-binding-status="pending_semantic_verification">
<summary>（8）一面｜PPO与GRPO差异？</summary>
<p>关联知识点待核实。</p>
</details>

PPO通常使用优势/价值估计与裁剪概率比更新，GRPO用同输入组内相对奖励估优势、通常不单训价值Critic；两个都需采样、奖励、clip与稳定评估，具体实现的KL和归一化有所区别。

<details data-binding-status="pending_semantic_verification">
<summary>（9）一面｜DPO实现与loss形式？</summary>
<p>关联知识点待核实。</p>
</details>

偏好对chosen/rejected，经典DPO loss=-logσ(β[(logπθ(yw|x)-logπref(yw|x))-(logπθ(yl|x)-logπref(yl|x))])，参考模型冻结，比较条件下相对log概率优势；训练/推理任务真实评测不能只看loss。

<details data-binding-status="pending_semantic_verification">
<summary>（10）一面｜DPO Reference Model作用？</summary>
<p>关联知识点待核实。</p>
</details>

作为固定基线约束偏好优化的相对变化，反映初始模型/隐式奖励的参照；经典目标的log概率相对参考比较，不等于所有变体都需要显式独立reference，配置依实现。

<details data-binding-status="pending_semantic_verification">
<summary>（11）一面手撕｜LeetCode64最小路径和。</summary>
<p>关联知识点待核实。</p>
</details>

常规非负网格只能向右/下，dp[i][j]=grid[i][j]+min(dp[i-1][j],dp[i][j-1])，起点自身、首行首列单路径；O(mn)时间，可滚动O(n)空间。其他移动限制需题面。

<details data-binding-status="pending_semantic_verification">
<summary>（12）二面｜模型选型依据要素？</summary>
<p>关联知识点待核实。</p>
</details>

固定真实任务对比成功、事实/工具、限制风险、延迟/成本、训练部署资源以及失败分布；原帖无型号数据。

<details data-binding-status="pending_semantic_verification">
<summary>（13）二面｜训练输入构造、缺完整监督轨迹如何给训练信号？</summary>
<p>关联知识点待核实。</p>
</details>

可从已验证终局结果、规则奖励、偏好排序、程序/人标注局部步骤或受控合成轨迹构造，明确信号可靠性和归因边界；缺轨迹时不编GT，分训练与留出。

<details data-binding-status="pending_semantic_verification">
<summary>（14）二面｜业务规则如何融入模型？</summary>
<p>关联知识点待核实。</p>
</details>

规则明确的权限、有副作用或业务不变量由程序硬校验；模型可学习格式/意图/行为，数据示范或奖励强化但不能保证规则绝不违背，实测失败回归。

<details data-binding-status="pending_semantic_verification">
<summary>（15）二面｜微调方式与GRPO基础？</summary>
<p>关联知识点待核实。</p>
</details>

SFT/偏好/RL是目标维度，全参/LoRA是训练参数的实现维度。GRPO组内奖励对照及重要性概率比更新，通常不需独立价值模型，具体训练按版本目标与预算。

<details data-binding-status="pending_semantic_verification">
<summary>（16）二面｜实际收益、测试集表现？</summary>
<p>关联知识点待核实。</p>
</details>

依据固定留出样本、真实分母与基线报告结果/不确定性，并测失败切片、成本和原能力回归；原帖无数字。

<details data-knowledge-key="agent-online-eval">
<summary>（17）二面｜离线评测后线上效果验证？</summary>
</details>

<p>原帖没有披露上线方案。先固定版本、指标口径与失败标准，再从经过隐私处理的生产 Run 中分层随机抽样，结合自动检查和人工复核，用 Trace 关联模型、工具、数据与策略版本，同时观察任务质量、安全、时延和成本。风险与异常队列适合找问题，不能直接当总体失败率；要判断版本是否造成业务改善，还需合适的随机对照实验。</p>

<p>教学示例（非原面试实现）：保留一组按任务类型随机抽取的样本估计整体质量，再单独复核高风险工具失败。两队列去重并保留入选原因，不能把过采样的失败案例比例直接报告为全部线上请求的失败率。</p>

知识导航：[在线评估、抽样与质量监控](../../../knowledge/llm/production/agent-online-eval.md)

<details data-binding-status="pending_semantic_verification">
<summary>（18）二面｜日均数据量、吞吐及业务覆盖能力？</summary>
<p>关联知识点待核实。</p>
</details>

说明实际观测窗口、去重单位、输入输出长度与并发、成功率/QPS/token吞吐、P95及覆盖率分母；原文无量级结果，不代填。

<details data-binding-status="pending_semantic_verification">
<summary>（19）二面手撕｜LeetCode704二分查找。</summary>
<p>关联知识点待核实。</p>
</details>

标准升序整数数组，闭区间[l,r]，mid=l+(r-l)//2，等于target返回，较小则l=mid+1，较大r=mid-1，循环l≤r，未找到返回-1；O(log n)/O(1)，重复规则依题面。

## 其他环节

原帖反问团队Agent项目、模型训练规模/硬件资源、节奏及实习职责。

