字节 TikTok 后端开发一面。原文提到 9 月面试，但未给面试年份、现场答复或明确结果；以下短答均为编辑备考思路，不代替原作者经历。原 6 组问题完整保留，其中 MySQL 锁与互斥锁两个并列问句分开展示，共 7 条。项目事实与密码解码边界不足处保留待核实，不计对应知识热度。

<details data-binding-status="pending_semantic_verification"><summary>（1）为什么把项目设计为双 Agent，怎样优化？</summary><p>关联知识点待核实。</p></details>
<p>原文没有给出项目目标、两个 Agent 的职责和实际问题。先补本人设计决策、协作边界与可核验的优化证据，不能代填角色分工、模型选择或收益。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）平时会学习哪些新知识，学到了什么？</summary><p>关联知识点待核实。</p></details>
<p>原文未记录作者学习过的具体内容或现场回答。应按真实学习材料、动手产物、验证结果和局限说明，不能把通用学习路线写成候选人的经历。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）实习中怎样使用 AI 开发？</summary><p>关联知识点待核实。</p></details>
<p>原文没有实习任务、使用工具和交付细节。先补本人负责的工作、AI 参与的环节、代码或结果怎样核验，再说明限制；不代造使用过的产品或上线成果。</p>

<details data-knowledge-key="db-transaction-lock"><summary>（4）MySQL 的锁机制了解吗？</summary></details>
<p>先确认存储引擎、隔离级别和语句；以 MySQL 8.4 InnoDB 为教学例，记录锁作用于索引记录，S/S 兼容，涉及 X 时冲突；表级 IS/IX 协调行锁与表锁，纯间隙锁抑制插入且彼此可共存，Next-Key 是记录锁加前方间隙。普通一致性读通过 MVCC 选版本，不能说任何 SELECT 都加 Next-Key。具体范围要看索引、已有数据与执行计划。</p>

<details data-knowledge-key="os-thread-sync"><summary>（5）互斥锁的底层实现原理是什么？</summary></details>
<p>先澄清是操作系统 mutex 还是某语言运行时的锁。通用思路是用原子操作竞争锁状态，成功者进入临界区；失败者按实现自旋、排队或阻塞，释放时更新状态并按协议唤醒，醒来仍要成功取得锁才可进入。锁还需提供相应内存可见性，普通布尔赋值不够。自旋次数、公平性、重入和是否进入内核都依实现，不能承诺每次竞争必定切换线程。</p>

<details data-knowledge-key="redis-cache"><summary>（6）MySQL 和 Redis 有什么区别？</summary></details>
<p>可从模型、查询、事务和恢复比较：MySQL 是关系数据库，用 SQL、约束、连接和聚合表达业务关系；以 InnoDB 为例可定义提交/回滚和隔离边界。Redis 以 key 和数据类型命令组织访问，适合缓存、计数和排行榜等，但容量、过期和恢复要另定。Redis 有 MULTI/EXEC，运行期命令错误不触发整组回滚；它也能通过 RDB/AOF 持久化，MySQL 同样使用内存缓冲。不能只说谁更快或把 Redis 等同于无持久化；订单事实与缓存协作时仍需解决跨系统失效窗口。</p>

<details data-binding-status="pending_semantic_verification"><summary>（7）手撕密码解码：0–25 代表英文字母，给一串数字，能解出多少种字母组合？</summary><p>关联知识点待核实。</p></details>
<p>原文明确是 0–25 映射，但没有给前导零、输入合法性、空串等完整约定和样例。先补齐这些边界再确定可接受的拆分和状态转移，不能直接套用 1–26 编码并把 0 判为无效；当前保留待补。</p>
