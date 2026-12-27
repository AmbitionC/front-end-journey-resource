## 面试记录与题序

阿里 AI 开发一面，约一小时，主要聊项目细节和难点。记录没有题号，页面按出现顺序整理成 7 题，同一话题的追问放在一起。短答是编辑整理的练习思路，项目实现和个人使用情况以实际经历为准。

## 项目文件与记忆

<details data-binding-status="pending_semantic_verification">
<summary>（1）“下文结构”是怎么组织的？有没有做长度约束？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想先确认一下，“下文”具体指哪段内容？如果指送给模型的文本，我会把任务要求和参考材料分开，先给输出留出空间，再按模型的分词方式计算输入长度，超限时先删重复材料。</p>

<details data-knowledge-key="agent-memory-architecture">
<summary>（2）Agent.md 和 memory.md 各自负责什么？</summary>
</details>
<p>文件名本身定不了职责，得看程序什么时候读、谁能写。比如 Agent.md 可以放维护者确认的行为规则，memory.md 只存有来源、可更新的事实。记忆里出现的命令不能改写执行权限。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（3）skills.md 怎么组织，里面写什么？</summary>
</details>
<p>如果它是项目里的技能说明，我会先写适用场景和不该触发的例子，再列输入、步骤和验收条件。比如需要改文件，就写清允许修改的范围，真正执行时由宿主检查权限。具体格式要看加载器。</p>

<details data-knowledge-key="agent-memory-summarization">
<summary>（4）生成长期记忆时，Prompt 怎么组织？</summary>
</details>
<p>提示词里先限定允许保存的内容，再要求每条候选带上主体、适用范围、时间和原话出处，没证据就留空。比如“这次用英文”只管当前任务。写入前还得核对授权、冲突和已有版本。</p>

<details data-knowledge-key="agent-project-evaluation">
<summary>（5）怎么衡量效果？评测怎么做？</summary>
</details>
<p>先定任务怎样才算完成，再让基线和新方案跑同一批有验收答案的案例。拿记忆举例，既要测下次能不能用对偏好，也要看临时要求会不会被误记。最后一起比较完成率、延迟和成本。</p>

## 工具使用与编程

<details data-binding-status="pending_semantic_verification">
<summary>（6）你怎么看 AI 工具，会怎么排名？日常用哪些，项目里用的比例有多少？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会按日常任务分别排，比如改代码看测试通过情况和返工量，查资料看出处能否核实。使用比例先讲口径，比如最近一个项目里用过工具的任务数占总任务数的比例。同一任务只算一次，没统计过就直说。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）AI Coding 任务是做一个“提取目标人群的引擎”（具体题面待补）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>我想先确认目标人群怎么定义、能用哪些字段，以及最后要名单还是人数。假如是按规则筛选，可以先用一条应入选和一条应排除的样例核对规则，再约定缺失值怎么处理、按什么去重、谁有权看结果。</p>
