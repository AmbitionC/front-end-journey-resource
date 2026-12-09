滴滴 AI 应用 / Java 后端方向秋招二面，线上进行。作者自述团队业务与一面相同、面试在发帖前十天内，原帖未写具体日期和结果；这一轮从京东实习的工作流项目延伸到 AI 辅助软件开发，最后考 Java 与分布式并发基础。原帖只记录了问题，没有现场回答；下面的短答是编辑整理的备考思路，不代表作者的实际回答或项目实现。

## 自我介绍与实习项目

<details data-binding-status="pending_semantic_verification"><summary>（1）自我介绍与学校经历：课程是否涉及 AI？有没有实验室或导师项目经历？</summary><p>关联知识点待核实。</p></details>
<p>原文没有记录作者的课程和科研情况。准备时只讲真实修过的课程、参与过的课题和本人产出，没有实验室经历就直说，再把话题引到能核验的实习工作上，不临时包装课题。</p>

<details data-knowledge-key="agent-project-portfolio"><summary>（2）选一个印象深、对你帮助大的实习项目介绍一下。</summary></details>
<p>先用一两句话交代业务问题和使用者，再说清自己负责的环节、关键取舍和上线后的可核验结果。“帮助大”要落到具体收获，比如学会把模型输出和确定性规则分层，而不是罗列用过的工具。原文未公开项目细节，不能据此还原作者的系统。</p>

<details data-knowledge-key="llm-model-selection"><summary>（3）项目里用的是公司自研模型，还是外部模型？</summary></details>
<p>先如实回答用的是哪类模型，再说明选择依据：数据能否出域、合规要求、在固定任务集上的质量、时延和成本。选型应有可复现的对比基线，不能只凭排行榜或单次体感；如果是公司指定的，就讲自己在指定模型下做了哪些适配。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（4）模型能力已经较强，为什么还需要硬编码？数据清洗、结构化和规则不能都让 AI 做吗？</summary></details>
<p>规则明确、需要每次结果一致或可审计的步骤（字段清洗、格式校验、权限和金额类判断）用代码实现更稳定、更便宜，也方便测试；模型适合处理语义理解、归纳这类难以穷举的部分。常见做法是代码负责确定性步骤和校验，模型节点的输出再经过规则检查，失败时有明确出口。</p>

<details data-knowledge-key="llm-capability-boundaries"><summary>（5）如果规则、规范或 Prompt 足够明确，还会有幻觉吗？</summary></details>
<p>仍然会。模型按概率生成内容，Prompt 写得再清楚也只能降低出错概率，不能保证输出与事实一致。可靠性要靠系统兜底：提供检索证据、让工具做计算、对输出做格式与引用校验，高风险结果加人工确认，并用失败样本持续评测。</p>

<details data-knowledge-key="agent-queue-worker"><summary>（6）面试总结是预先生成，还是在面试过程中不断更新？是定时生成，还是点击后才生成？最终结果落在哪里？</summary></details>
<p>先如实说明项目里的触发方式，再讲取舍：预先或定时生成响应快，但可能用到过期输入；点击后生成结果新，但用户要等。耗时较长的生成通常放到后台任务里执行，结果带版本写入数据库或存储，前端按任务状态读取，重复触发靠幂等键避免重复生成。</p>

<details data-knowledge-key="agent-concurrency"><summary>（7）工作流整体耗时是多少？你怎么管控耗时、并发和任务处理？</summary></details>
<p>耗时要按节点拆开报：排队、模型调用、工具和写库各占多少，并区分平均值和长尾。管控上，先限制同时运行的任务数和每个用户的配额，队列满时背压或拒绝；单个节点设置超时与有限重试，互不依赖的节点并行执行。具体数字以项目真实监控为准，不能临场估。</p>

<details data-knowledge-key="agent-intent-clarification"><summary>（8）做了哪些细分场景优化？怎么识别岗位，再路由到不同场景？</summary></details>
<p>可以先用明确字段或关键词规则处理边界清楚的岗位，再让模型对剩余情况分类，低置信时回退到通用流程或请用户确认。每个场景配独立的 Prompt、模板和评测样本，分别统计路由准确率和场景效果，不能只用覆盖率证明路由做得好。</p>

## AI 辅助完整软件开发

<details data-knowledge-key="agent-coding"><summary>（9）拿到一批历史系统和代码仓库，怎样借助 AI 快速上手？</summary></details>
<p>先让 AI 读 README、目录结构、入口和配置，梳理模块关系和一条核心请求的调用链，再沿这条链路对照代码和日志核实它的说法。把结论记成文档并跑通本地启动和关键测试；AI 的总结只是导读，判断以实际代码和运行结果为准。</p>

<details data-binding-status="pending_semantic_verification"><summary>（10）实习主要是工作流和脚本，有没有更完整的 Java 或 AI Coding 项目？</summary><p>关联知识点待核实。</p></details>
<p>原文没有记录作者的项目经历。有完整项目就按需求、架构、本人实现和验证结果讲；没有就如实说明，并讲清楚在现有工作里承担过哪些完整交付环节，不临场编造项目。</p>

<details data-knowledge-key="agent-coding"><summary>（11）怎么避免 AI 写出有问题的功能，而自己还不知道？</summary></details>
<p>动手前先写清需求和验收标准，限定 AI 能改的范围；生成后逐段审 Diff，重点看边界条件、异常处理和权限，用单测和接口测试覆盖关键路径。改动小步合入，上线后看日志和指标，出了问题能快速定位到是哪次修改引入的。</p>

<details data-knowledge-key="mysql-index"><summary>（12）如果由 AI 设计表字段和索引，你会怎样审核？</summary></details>
<p>字段看类型、长度、可空和默认值是否符合业务，金额、时间等是否用对类型，有没有冗余或缺少约束。索引从真实查询出发，检查联合索引顺序是否匹配查询条件、能否覆盖高频查询，再用 EXPLAIN 看执行计划，同时评估写入开销和重复索引。</p>

<details data-knowledge-key="agent-coding"><summary>（13）用户反馈某个历史前端系统功能异常，你会怎样借助 AI 解决？</summary></details>
<p>先拿到复现步骤、浏览器控制台报错和网络请求，确认问题出在前端还是接口。把相关代码和报错交给 AI 缩小可疑范围，但要自己复现并验证根因；修复后补一个回归用例，并确认没有影响其他调用方。</p>

## Java 与分布式并发基础

<details data-knowledge-key="os-thread-sync"><summary>（14）Java 怎么做到线程安全？</summary></details>
<p>线程安全要同时解决原子性、可见性和有序性。常见做法有：synchronized 或 ReentrantLock 互斥，volatile 保证可见性，Atomic 类做无锁更新，使用 ConcurrentHashMap 等并发容器，或者干脆用不可变对象和线程封闭避免共享。选哪种取决于临界区大小和竞争程度。</p>

<details data-knowledge-key="redis-distributed-lock"><summary>（15）分布式系统的并发安全怎么解决？</summary></details>
<p>单机锁管不到多实例，常用办法是数据库唯一约束或乐观锁（版本号）、Redis 分布式锁，以及把同一资源的请求路由到同一队列串行处理。Redis 锁要用原子 NX 加过期时间、带持有者标识释放；锁可能因过期而失效，关键写入最好再用版本号或 fencing token 兜底。</p>

<details data-knowledge-key="java-thread-pool"><summary>（16）什么场景使用线程池？</summary></details>
<p>任务数量多、单个任务较短、需要复用线程并限制并发时用线程池，比如批量调用下游接口、异步发送通知、并行处理互不依赖的子任务。要根据任务是 CPU 密集还是 IO 密集设置线程数，使用有界队列和明确的拒绝策略，并检查 Future 里的异常。</p>
