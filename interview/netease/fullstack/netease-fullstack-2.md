问题选自作者自述的面试记录。以下短答用于备面讲解，不代表作者当场作答；按原帖可见问组（部分编号含多个子问）记录，不补作者未披露项目与数据。原帖标题明确面试日期为2026-10-14；正文自述网易互联网—网易云音乐。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按真实岗位、项目责任和结果介绍。

<details data-binding-status="pending_semantic_verification">
<summary>（2）简单介绍项目。</summary>
<p>关联知识点待核实。</p>
</details>

说清业务目标、输入输出、核心链路与本人负责。

<details data-binding-status="pending_semantic_verification">
<summary>（3）什么是变量提升？</summary>
<p>关联知识点待核实。</p>
</details>

JS执行前建立声明绑定。var声明绑定提前存在初始化undefined而赋值留在原处；函数声明通常可提前调用，let/const有词法绑定及暂时性死区，不能概括全是变量移到顶部。

<details data-binding-status="pending_semantic_verification">
<summary>（4）作用域链。</summary>
<p>关联知识点待核实。</p>
</details>

词法作用域由代码声明位置决定，标识符从当前环境逐级查外层；闭包保外部环境引用，函数调用位置通常不改变词法链。

<details data-knowledge-key="garbage-collection">
<summary>（5）垃圾回收机制及堆栈、内存分配、新生代/老生代？</summary>
</details>

可达性回收从根出发判断仍可访问的对象，不能到达的对象才是回收候选。调用栈描述执行上下文，堆与分代属于具体引擎的内存实现；不能断言所有原始值固定在栈、所有对象都按同一规则晋升。年轻代与老年代采用的算法和触发条件须结合引擎版本说明。

<details data-knowledge-key="event-loop">
<summary>（6）事件循环、宏任务/微任务与同步队列本质区别？</summary>
</details>

同步代码在当前执行栈推进，任务和微任务由宿主按事件循环规则调度。一次任务执行后会在规定检查点清空微任务，再可能进入渲染机会或后续任务；同步代码不是另一种等待队列。Promise回调与定时器属于不同调度入口，具体API及运行环境要分清。

<details data-binding-status="pending_semantic_verification">
<summary>（7）算法｜快排。</summary>
<p>关联知识点待核实。</p>
</details>

选择枢轴分区、递归子区间，平均O(n log n)、最坏O(n²)；随机枢轴和三向分区处理等值，检查终止条件与栈深。

<details data-binding-status="pending_semantic_verification">
<summary>（8）算法｜冒泡。</summary>
<p>关联知识点待核实。</p>
</details>

相邻元素按需交换，每轮将极值送边界，若一轮无交换早停；最坏O(n²)、最好O(n)，严格不交换等值时稳定，O(1)额外空间。

<details data-knowledge-key="algorithm-sorting">
<summary>（9）算法｜插入排序。</summary>
</details>

从第二项起保存当前值，把左侧有序前缀中大于它的元素逐个右移，再放回空位。只移动严格大于的元素可保留相等元素的相对次序。常见原地实现最坏时间O(n²)、额外空间O(1)；先复制输入的教学版本另占O(n)空间。用空数组、单元素、逆序和重复值检查边界。原帖还列有快速、冒泡、归并、选择和桶排序，其余实现本组未覆盖。

<details data-binding-status="pending_semantic_verification">
<summary>（10）算法｜归并排序。</summary>
<p>关联知识点待核实。</p>
</details>

递归或迭代分组后按序归并，O(n log n)，数组常用O(n)辅助内存，等值优先左侧可稳定。

<details data-binding-status="pending_semantic_verification">
<summary>（11）算法｜选择排序。</summary>
<p>关联知识点待核实。</p>
</details>

在未排序区找最小并放到当前位置，通常O(n²)比较、O(1)额外空间，直接交换一般不稳定；原作者自述这项忘记。

<details data-binding-status="pending_semantic_verification">
<summary>（12）算法｜桶排序。</summary>
<p>关联知识点待核实。</p>
</details>

按数据范围映射桶，每桶排序或计数后顺序输出；性能依分布、桶数与内部算法，均匀假设可近线性，极端单桶退化，不给无条件O(n)。

<details data-binding-status="pending_semantic_verification">
<summary>（13）数据结构。</summary>
<p>关联知识点待核实。</p>
</details>

原文未公开具体题目，不能展开假定现场问法。

<details data-binding-status="pending_semantic_verification">
<summary>（14）接口模型原帖写“借口模型”，Controller/Service层？</summary>
<p>关联知识点待核实。</p>
</details>

原词可能指接口分层，先澄清。Controller处理请求绑定/响应/入口校验，Service组织业务规则及事务，数据访问层隔离存储；实际架构依据项目规范，勿推测特定框架。

<details data-binding-status="pending_semantic_verification">
<summary>（15）Redis缓存、高并发。</summary>
<p>关联知识点待核实。</p>
</details>

明确权威DB及缓存时效，热点合并回源、限流、容量与失效治理，防止晚回填和重复执行；并发性能与一致性分别验证。

<details data-binding-status="pending_semantic_verification">
<summary>（16）重新选项目详细介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按真实功能、核心链路、本人职责及实际验证精炼表达。

<details data-binding-status="pending_semantic_verification">
<summary>（17）项目难点及数据库读写性能优化多少？</summary>
<p>关联知识点待核实。</p>
</details>

表结构、存储和索引是否改善必须固定负载/数据量与同口径基线比查询/写入时延、吞吐、资源和正确性；未申请/无DB基线则只能说明设计与待测目标，不报假数字。

<details data-knowledge-key="rag-pipeline">
<summary>（18）AI｜介绍RAG。</summary>
</details>

离线解析和索引、在线召回与重排、上下文组装、生成及引用核验要形成可观测链路。分别检查召回是否包含答案证据、生成是否忠实、引用是否支持结论，并测量失败、延迟与成本。RAG并不保证无幻觉。

<details data-knowledge-key="rag-routing">
<summary>（19）追问Agentic RAG。</summary>
</details>

让受约束的策略根据查询和已有证据决定是否检索、改写、补充检索或结束，而不只是每次固定检索一次。动态路径仍需预算、权限、证据校验和终止条件。原文c-rag只给缩写，未明确全称，不猜成特定论文或框架；对应子问待核、不绑定。

<details data-knowledge-key="rag-hybrid-search">
<summary>（20）追问Hybrid RAG。</summary>
</details>

稀疏检索擅长精确词、编号或专有名词，稠密向量擅长语义近似；将多路候选融合再重排，以代表性问题评估覆盖和噪声。不同实现的分数不可不经处理直接比较，增加召回路数也不必然提高最终回答质量。

<details data-binding-status="pending_semantic_verification">
<summary>（21）追问C-RAG。</summary>
<p>关联知识点待核实。</p>
</details>

原帖拼写C-RAG及版本未明，可能指Corrective RAG，应先核具体论文/方案。常见思想为评价召回质量后采取纠正/补查并验证证据，不断言所有同名方法统一。

<details data-binding-status="pending_semantic_verification">
<summary>（22）SDD怎样用？</summary>
<p>关联知识点待核实。</p>
</details>

先定义可查证需求/spec及验收，按设计拆分实现、真实测试和review；变更更新规范与回归，不把写spec等同用过。原作者自述面试官质疑，不能补实战。

<details data-knowledge-key="agent-skill-design">
<summary>（23）写过Skill吗？</summary>
</details>

逐个说明真实任务、触发范围、输入输出、流程、需要的工具与权限，以及验证成功和处理失败的方法。区分团队已有内容与本人贡献；未写过的Skill不当作经历，也不把一段通用提示直接称为已验证的可复用流程。

## 其他环节

原帖候选人反问，建议内容未披露；主观面试体验不作技术事实。

