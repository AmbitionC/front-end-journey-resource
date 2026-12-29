问题选自作者自述的淘天 AI Agent 开发一面记录。以下短答用于备面讲解，不代表作者当场作答；页面发表于北京时间2026-02-12，面试绝对日期未披露。记录五个原问组；LoRA变体和MHA手写的具体条件未披露，不能复原题面，以下仅给基础原理与条件化教学示例。

## 原始提问

<details data-knowledge-key="agent-tool-design">
<summary>（1）如何提升 Agent Function Call 能力？</summary>
</details>

分别检查工具描述与选择、参数 Schema、业务权限校验、执行结果和后置状态，用代表性成功及失败样例评估。模型生成合法 JSON 只证明结构可解析；错误需返回稳定语义，在预算内修复或重试，副作用另外处理幂等与状态未知后的对账。不能只靠加长提示词保证工具真正成功。

<details data-knowledge-key="agent-memory-architecture">
<summary>（2）上下文工程了解多少，长短期记忆如何做？</summary>
</details>

短期状态围绕当前会话或任务保存进度与必要历史，长期记忆跨会话保存经授权且有来源、作用域和有效期的信息；当前上下文只是本轮按目标与预算选入的内容。先按身份、权限及相关性检索，再处理冲突与版本；写入持久存储并不代表每轮都应全部放进模型窗口。

<details data-knowledge-key="agent-memory-forgetting">
<summary>（3）记忆覆盖问题如何解决？</summary>
</details>

先区分窗口裁剪、同字段事实冲突、并发写入和用户主动更正，处理方法不同。保存实体、字段、来源、时间与版本，明确当前有效视图；并发更新可用条件写入，失败后重读并协调；事实无法仲裁时保留争议并澄清，而非静默最后写入获胜。这些是教学排查方向，原帖没有披露作者具体遇到的覆盖机制。

<details data-binding-status="pending_semantic_verification">
<summary>（4）原帖写“transformerlora变体”。</summary>
<p>关联知识点待核实。</p>
</details>

原词没有明确要问 Transformer 架构、LoRA 还是哪一个变体。标准 LoRA 在冻结的 W 上学习低秩增量 ΔW=BA，以较少训练参数适配模型，rank与选择的层决定容量；不同扩展（例如量化基础权重或改变低秩配置）不能凭原题名断定。

<details data-binding-status="pending_semantic_verification">
<summary>（5）手撕 MHA。</summary>
<p>关联知识点待核实。</p>
</details>

若题目是标准多头自注意力：将 X 分别线性投影成 Q、K、V，重排为 [B,h,L,d]；每头先算 QKᵀ/√d，加入适用mask，按键维 softmax 后乘 V；拼接各头并输出投影。Q长度与K长度可不同于自注意力场景；mask全不可见、dropout、广播、张量形状和训练/推理语义需确认，原帖未披露代码接口。

