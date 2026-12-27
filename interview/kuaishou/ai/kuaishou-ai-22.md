## 项目、上下文和工具

快手 Agent 开发二面关联题单。题单没有记录具体面试日期和现场回答，转载关系也未核实。以下短答为编辑练习。

<details data-knowledge-key="agent-resume-interview">
<summary>（1）你的 AI 项目有什么亮点？</summary>
</details>
<p>可以从一次原方案处理不好的请求讲起，说明自己定位到了什么问题，为什么选这个改法。再用同一批样本对比改动前后，讲清哪些问题解决了，还有哪些会失败。</p>

延伸阅读：[关联知识：agent-resume-interview](https://www.agent-journey.cn/knowledge?activeKey=agent-resume-interview)

<details data-knowledge-key="prompt-context-compression">
<summary>（2）上下文压缩算法在什么条件下触发？</summary>
</details>
<p>先按模型的窗口规则给指令、这轮输入和输出留好空间，再估算还放得下多少历史。历史和工具结果快超出预算时，可以先删重复内容，再压缩较早的对话。压缩后要核对用户刚改过的要求、关键数字和限制条件。也要留安全余量，并允许在任务阶段边界整理状态；触发阈值应由真实任务的保真评测决定，而不是固定套某个百分比。</p>

延伸阅读：[关联知识：prompt-context-compression](https://www.agent-journey.cn/knowledge?activeKey=prompt-context-compression)

<details data-knowledge-key="agent-state-storage">
<summary>（3）你的项目怎么处理要跑几天、步骤很多的长任务？</summary>
</details>
<p>一种做法是按步骤保存进度，把下一步要做的事和已生成的文件位置一起写到持久存储。进程重启后，先核对任务版本，再从最近的有效检查点继续。如果上次提交请求后没收到回执，要先查它是否成功，避免重做已经生效的操作。恢复前要区分继续、重放、取消和结果未知的动作，失败重试应有总预算。</p>

延伸阅读：[关联知识：agent-state-storage](https://www.agent-journey.cn/knowledge?activeKey=agent-state-storage)

<details data-knowledge-key="agent-coding">
<summary>（4）了解 Claude Code 的 Hooks 吗？解释一下它的功能。</summary>
</details>
<p>Hooks 让我们在指定事件发生时调用配置好的处理程序。比如用 PreToolUse 在工具执行前检查目标路径，按规则拦下不允许的修改。PostToolUse 可以在工具成功后跑检查、反馈结果，但撤不回已经生效的修改，执行端还得自己校验权限。具体事件类型、匹配条件和处理器失败后的行为以实际版本及配置为准。</p>

延伸阅读：[关联知识：agent-coding](https://www.agent-journey.cn/knowledge?activeKey=agent-coding)

## 设计模式与 Spring

<details data-knowledge-key="decorator-pattern">
<summary>（5）讲讲装饰器设计模式。</summary>
</details>
<p>让包装对象和被包装对象提供同一套接口，调用时把原来的工作交给内部对象，自己在前后加功能。比如给写文件的操作套上压缩和加密两层，谁在外面会影响先做哪一步，读取时也得按相反顺序处理。</p>

延伸阅读：[关联知识：decorator-pattern](https://www.agent-journey.cn/knowledge?activeKey=decorator-pattern)

<details data-binding-status="pending_semantic_verification">
<summary>（6）“代码设计模式”（原文用语，指代不明）</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先请对方确认模式的原名，或者举一个想解决的设计问题。现在只有这几个字，还没法确定该讲哪一种模式。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）看过 Spring Boot 或 Spring 的源码吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选一段自己确实跟过的调用，说明从哪个入口进去，最后在哪里找到了要验证的逻辑。如果只看过文档或调过接口，就说清楚看到哪一步。</p>

<details data-knowledge-key="spring-container">
<summary>（8）里面用到了哪些设计模式？</summary>
</details>
<p>拿 Spring 来说，调用方可以通过 BeanFactory 获取对象，具体怎么创建和装配由容器处理，这是工厂模式的思路。ApplicationContext 发布事件后，匹配的监听器各自处理，可以从观察者模式来解释发布方和监听方怎么解耦。还要区分容器中的 singleton 和 prototype 作用域；容器单例不等于整个进程里这个类绝对只有一个实例。</p>

延伸阅读：[关联知识：spring-container](https://www.agent-journey.cn/knowledge?activeKey=spring-container)

## MySQL 与并发控制

<details data-knowledge-key="db-transaction-lock">
<summary>（9）MySQL 的锁有哪些？</summary>
</details>
<p>以 InnoDB 为例，按读写冲突看有共享锁和排他锁，表上还会加意向锁来协调表锁和行锁。按锁住的索引范围看，有记录锁、间隙锁，以及把记录和它前面的间隙一起锁住的 Next-Key 锁。具体锁到哪里，还要看隔离级别、索引和查询条件。还可能遇到插入意向锁等类型，应结合实际执行路径理解，而不是把所有 INSERT 或 SELECT 的锁行为说成相同。</p>

延伸阅读：[关联知识：db-transaction-lock](https://www.agent-journey.cn/knowledge?activeKey=db-transaction-lock)

<details data-knowledge-key="db-transaction-lock">
<summary>（10）讲一下乐观锁和悲观锁。</summary>
</details>
<p>乐观的做法是先读版本，更新时带上旧版本条件并递增版本，没更新到就重新读，判断要不要重试。悲观的做法是在同一事务里先用 SELECT … FOR UPDATE 锁住要改的记录，再检查和修改。冲突多时要考虑重试成本，持锁久时要注意等待和死锁。乐观并发控制是按版本或业务条件发现冲突，不表示数据库执行 UPDATE 时完全不使用锁。</p>

## 手写题

<details data-binding-status="pending_semantic_verification">
<summary>（11）给定链表和二叉树，树里有没有一条路径与链表完全一致？</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录里的链表是 4、2、8，树的示例不确定，要先问清起点和方向。假设链表非空，可以从树上任意节点出发，只能沿父子边连续向下走，就依次试每个起点。当前值对得上才拿链表的下一项去试左右孩子，任一分支把整个链表匹配完就成功。</p>
