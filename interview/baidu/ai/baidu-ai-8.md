公司：百度；方向：测试开发；来源自述记录了一至三面，未明确面试年月日与部门。本文按一至三面原始顺序记录，包括明确遗忘的题组及不同场次，不补造未公开条件。以下解答、表结构与例子均为编辑教学补充。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）一面｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

用岗位相关经历和真实测试/开发职责介绍，不补候选人经历。

<details data-binding-status="pending_semantic_verification">
<summary>（2）一面｜上一家公司做了哪些测试工作？</summary>
<p>关联知识点待核实。</p>
</details>

按真实模块、测试目标、设计和缺陷证据说明；原帖未披露实际案例。

<details data-binding-status="pending_semantic_verification">
<summary>（3）一面｜弱网测试。</summary>
<p>关联知识点待核实。</p>
</details>

受控模拟延迟、丢包、抖动、限速、断网及重连，验证超时、恢复、重复请求、状态一致性与用户提示；记录真实网络条件。

<details data-binding-status="pending_semantic_verification">
<summary>（4）一面｜TCP 和 UDP 在计网哪层？</summary>
<p>关联知识点待核实。</p>
</details>

TCP与UDP均属传输层（TCP/IP模型），基于IP网络层提供端到端传输。

<details data-binding-status="pending_semantic_verification">
<summary>（5）一面｜TCP 和 UDP 区别？</summary>
<p>关联知识点待核实。</p>
</details>

TCP连接、可靠有序字节流、流控和拥塞控制，无消息边界；UDP无连接数据报、保消息边界，不内建可靠有序重传；应用可在UDP上实现相关能力。

<details data-binding-status="pending_semantic_verification">
<summary>（6）一面｜不借第三方变量交换 a、b。</summary>
<p>关联知识点待核实。</p>
</details>

Python可用 a,b=b,a，右侧先求值再赋值；加减法只适合特定数值类型，固定宽度整数可能溢出，且不通用于任意对象。原帖有作者答加减法、面试官提示Python写法。

<details data-binding-status="pending_semantic_verification">
<summary>（7）一面｜一些 Python 八股（未公开具体问题）。</summary>
<p>关联知识点待核实。</p>
</details>

无法恢复题面；可按本人需要复习类型、可变性、容器、迭代器和异常处理，不把复习清单当原题。

<details data-binding-status="pending_semantic_verification">
<summary>（8）一面｜两个无序数组合并为有序数组。</summary>
<p>关联知识点待核实。</p>
</details>

可连接后统一排序 O((m+n)log(m+n))，或各自排序再双指针O(m+n)合并，原帖作者自述采用后者；若已排序则只需线性归并。

<details data-knowledge-key="sql-core">
<summary>（9）一面｜SQL 按月份降序统计销售额总和。</summary>
</details>

先按年、月形成分组并对金额求和，再按年、月降序排列。WHERE 筛选参与聚合的原始行，HAVING 筛选聚合后的组；原题没有要求销售额阈值，就不必为了展示 HAVING 而添加过滤条件。只按月份数字分组会把不同年份的同月混在一起。

下面明确采用 MySQL 8.4，假设教学表为 sales(sold_at, amount)，日期已按同一业务时区解释，金额已是可直接相加的销售额；这些字段和口径不是原帖给出的。

```sql
SELECT EXTRACT(YEAR FROM sold_at) AS sales_year,
       EXTRACT(MONTH FROM sold_at) AS sales_month,
       SUM(amount) AS total_sales
FROM sales
GROUP BY EXTRACT(YEAR FROM sold_at), EXTRACT(MONTH FROM sold_at)
ORDER BY sales_year DESC, sales_month DESC;
```

例如两笔记录分别属于不同年份的一月，就应输出两个组。若要限制原始订单状态，条件放 WHERE；若另有“每月总额超过某值”的要求，才使用 HAVING SUM(amount) > 指定值。[MySQL 8.4 的 SELECT 文档](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/select.html)区分行条件与组条件，[EXTRACT 文档](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/date-and-time-functions.html#function_extract)说明从日期提取组成部分。

这里给出的是未在数据库运行的教学 SQL。退款、空日期、无销售月份是否补零以及跨时区归月，都要由业务口径决定；不能把一个按月分组查询直接称为完整销售报表。

延伸阅读：[SQL 核心语法与进阶查询](../../../knowledge/data/sql/sql-core.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（10）一面｜WHERE 和 HAVING 的区别？</summary>
<p>关联知识点待核实。</p>
</details>

WHERE 在聚合前过滤行，HAVING 在 GROUP BY/聚合后筛组；例如限制订单状态用WHERE，要求月销售额超过门槛用HAVING。

<details data-binding-status="pending_semantic_verification">
<summary>（11）一面｜数据库范式了解吗？</summary>
<p>关联知识点待核实。</p>
</details>

1NF要求关系属性满足原子性约定，2NF在1NF基础上非主属性完全依赖每个候选键，3NF对非平凡函数依赖 X→A 要求X为超键或A为主属性；教学上常说避免非主属性的传递依赖。

<details data-binding-status="pending_semantic_verification">
<summary>（12）一面｜TCP 四次挥手流程。</summary>
<p>关联知识点待核实。</p>
</details>

正常一方 FIN、对端 ACK，待对端发送完再 FIN、前一方 ACK；FIN/ACK可合并，主动关闭方常进入TIME_WAIT保末次确认重发和隔离旧段。

<details data-binding-status="pending_semantic_verification">
<summary>（13）一面｜其他忘记的题。</summary>
<p>关联知识点待核实。</p>
</details>

原帖明确忘记，不补题。

<details data-binding-status="pending_semantic_verification">
<summary>（14）二面｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按本人真实经历、方向和岗位要求介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（15）二面｜还在实习吗，使用 AI 编程吗，vibe coding 流程？</summary>
<p>关联知识点待核实。</p>
</details>

如实说明现状；需求与约束、AI草拟、人工审查、测试、修复和验收的状态可按真实任务展开，不能把生成代码等同独立完成。

<details data-binding-status="pending_semantic_verification">
<summary>（16）二面｜学校还做过什么项目？</summary>
<p>关联知识点待核实。</p>
</details>

原帖作者说介绍一个 AI Agent 项目，但没公开实现；据本人实际技术和验证说明。

<details data-knowledge-key="agent-skill-design">
<summary>（17）二面｜用过 Skill 吗？</summary>
</details>

Skill 把一类任务的适用说明、操作步骤及可选脚本或资料组织成可发现的能力。可以先用名称和描述选择，再按需加载详细说明；它不会自动赋予工具权限。介绍实践时，应说清触发条件、输入、输出、失败处理与验证方式，不能把没做过的流程包装成自己的经验。

[Agent Skills 规范](https://agentskills.io/specification)以 SKILL.md 的元信息和正文说明能力，并允许附带脚本、参考资料等资源。渐进加载能减少一次塞入所有说明的负担，但具体怎样选择、加载和调用由宿主实现；不能据此声称所有平台都使用同一消息位置或缓存策略。

教学例子可以是一项“检查代码变更”的 Skill：输入是指定仓库与变更范围，步骤是读取项目约束、检查差异、运行适用验证，输出为有证据的问题与结果。脚本存在不代表可以执行任意命令，执行仍受调用者权限与环境边界约束；缺依赖或无法验证时应如实返回限制。

Skill 描述一项能力的使用方法，Agent 运行循环负责在任务中选择工具、接收结果并决定下一步，两者职责不同。原记录没有详细保留 Skill 追问，也没有给出可验证实现；面试回答应以真实使用经历为准，以上流程只是教学示例。

延伸阅读：[Agent Skill：渐进式披露、热插拔与版本治理](../../../knowledge/llm/agent/agent-skill-design.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（18）二面｜一些 Skill 与 AI 流程问题。</summary>
<p>关联知识点待核实。</p>
</details>

原帖具体题面缺失，仅记作者描述 LangGraph/LangChain 问答流程；按目标→工具→观察→验证→下一步/停止解释通用循环，不能还原未公开追问。

<details data-binding-status="pending_semantic_verification">
<summary>（19）二面｜数据库事务的特性？</summary>
<p>关联知识点待核实。</p>
</details>

ACID：原子性、一致性（事务维持定义的不变量）、隔离性、持久性。隔离程度受配置影响，不等同所有事务串行执行。

<details data-binding-status="pending_semantic_verification">
<summary>（20）二面｜Java 八股：JVM 内存有哪些、GC、多线程如何创建？</summary>
<p>关联知识点待核实。</p>
</details>

规范区分线程私有PC/虚拟机栈/本地方法栈与共享堆、方法区及运行时常量池；实际 HotSpot 布局依版本。GC 以可达性等判断，策略依收集器；可 new Thread、Runnable 配 Thread，生产更常由 Executor 管理任务与线程，Callable 可返回结果。原帖另有未公开细节。

<details data-binding-status="pending_semantic_verification">
<summary>（21）三面｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

简明说明真实方向、工作与结果，不编个人数据。

<details data-binding-status="pending_semantic_verification">
<summary>（22）三面｜过去最深刻开发问题，怎么发现解决并学到什么？</summary>
<p>关联知识点待核实。</p>
</details>

用可追溯复现、影响、假设、验证、改动和回归说明，不补原帖案例。

<details data-binding-status="pending_semantic_verification">
<summary>（23）三面｜JMeter 和 Postman 区别？</summary>
<p>关联知识点待核实。</p>
</details>

Postman常用于交互式API调试、集合功能测试；JMeter适合可配置负载/压测和协议采样。都要明确测试目标和断言，不能仅凭请求成功得出性能结论。

<details data-binding-status="pending_semantic_verification">
<summary>（24）三面｜接口测试流程。</summary>
<p>关联知识点待核实。</p>
</details>

读合同与权限、设计正常/边界/异常/幂等数据、准备隔离环境、发送并断言响应和业务状态、记录证据与清理，失败回归。

<details data-binding-status="pending_semantic_verification">
<summary>（25）三面｜JMeter 压测流程。</summary>
<p>关联知识点待核实。</p>
</details>

确定负载模型和SLO、隔离环境与数据；线程/到达速率、ramp-up、定时器、断言与指标设置，非GUI发压，监测客户端与服务端瓶颈及尾延迟，按固定负载复测。

<details data-binding-status="pending_semantic_verification">
<summary>（26）三面｜抢购场景测试用例和覆盖？</summary>
<p>关联知识点待核实。</p>
</details>

含库存边界、重复提交、超卖并发、超时未知与重试、支付状态和回滚/对账、限流降级及权限；按业务不变量和实际库存流水核，而非只断言HTTP200。

<details data-binding-status="pending_semantic_verification">
<summary>（27）三面｜两数之和变种。</summary>
<p>关联知识点待核实。</p>
</details>

原帖明确忘了变种题面，不能擅定要求；常规哈希表版本只作为复习参考，不声称是原题。

## 其他环节

原帖自述一面约40多分钟、二面约35分钟、三面后未通过；候选人还表示复盘发现数据库、Python与测试准备欠缺。



## 延伸阅读（非原题主绑定）

- [MySQL 8.4：SELECT、WHERE 与 HAVING](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/select.html)
- [MySQL 8.4：日期提取 EXTRACT](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/date-and-time-functions.html#function_extract)
- [Agent Skills 规范](https://agentskills.io/specification)
