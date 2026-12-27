## 自我介绍与算法

美团 AI 全栈一面，原文记为 9 月 18 日，面试约 50 分钟，没有注明年份。此前另一组约过面试，后来取消了。下面只整理这次实际交流，短答是编辑练习。

<details data-binding-status="pending_semantic_verification">
<summary>（1）请做个自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先简短介绍自己的方向，再挑一段和岗位有关的实习或项目。把重点放在亲自负责的功能、碰到的难点和能验证的结果上。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）你之前在美团实习，有转正吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际进度直接回答。拿到正式通知、还在等结果、没有参加转正流程，这几种情况要分清，面试评价不能代替正式通知。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）合并区间（只记录了题名）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认端点开闭、相接要不要合并。假设输入是闭区间，有交点就合并，先按左端点排序。后一个区间的起点不超过当前终点，就把终点更新成两者更大的那个。否则输出当前区间，换下一段继续，最后别漏掉末段。</p>

## 实习内容与性能优化

记录里说这道算法边做边讲，接着聊到之前的实习。

<details data-binding-status="pending_semantic_verification">
<summary>（4）这段实习主要做了哪些工作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先用一句话讲团队在解决什么问题，再说自己接手了哪一段。挑一次实际交付，交代输入是什么、自己改了什么、最后谁用什么标准验收。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）实习期间做过哪些性能优化？</summary>
<p>关联知识点待核实。</p>
</details>
<p>选一次有记录的优化，先说慢在什么场景、怎么定位到那一步。比如接口慢，就把等待和实际处理时间拆开看，改完在同样负载下复测，还要看错误率有没有升高。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）能详细讲讲实习期间做的 AI 工作吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以沿一条真实任务讲，原来人要做什么，后来哪一步交给了模型。再说输入怎么准备、输出由谁核对、模型答错时怎么处理。把自己实际负责的部分点出来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）之前那段实习的大数据量导出是怎么优化的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先把查库、生成文件和传输分开计时。假如问题是一次加载太多数据，可以按稳定的唯一排序键分批读、边读边写，控制内存峰值。数据会变时还得定好导出快照或截止范围，核对有没有漏行或重复。</p>

## MySQL 索引

<details data-knowledge-key="mysql-index">
<summary>（8）MySQL 的索引是什么结构？</summary>
</details>
<p>以 InnoDB 常用的有序索引为例，可以按 B+ 树理解。内部页用键和子页指针缩小范围，叶页按键有序，定位到起点后就能顺着叶页扫一个区间。具体结构还要看存储引擎和索引类型。树高及读取成本还取决于页大小、键宽、缓存和扫描范围，不能固定说所有查询只需要若干次磁盘访问。</p>

延伸阅读：[MySQL 8.4：InnoDB 索引的页结构](https://dev.mysql.com/doc/refman/8.4/en/innodb-physical-structure.html)

<details data-knowledge-key="mysql-index">
<summary>（9）刚才说的聚簇索引和非聚簇索引有什么区别？</summary>
</details>
<p>在有主键的 InnoDB 表里，主键索引的叶子存整行数据，二级索引的叶子存索引列和对应的主键值。查的列不全在二级索引里，就要用主键再去找整行。覆盖索引能少做这一步，但还可能需要核对版本可见性。</p>

延伸阅读：[MySQL 8.4：聚簇与二级索引](https://dev.mysql.com/doc/refman/8.4/en/innodb-index-types.html)

<details data-knowledge-key="mysql-index">
<summary>（10）发现索引失效了怎么办？</summary>
</details>
<p>先拿实际参数看执行计划，区分根本没用索引、只用到一部分，还是用了也要扫很多行。检查列上有没有函数或隐式转换，联合索引的顺序合不合适。要读大半张表时全表扫描也可能更省，改写后要对比结果和耗时。也要核对统计信息及实际扫描量是否匹配估计，选择性变化时优化器可能选择另一条合理计划，不宜简单强制索引。</p>

延伸阅读：[MySQL 8.4：查询优化与执行计划排查](https://dev.mysql.com/doc/refman/8.4/en/optimizer-issues.html)

## RAG 与仿 12306 项目

<details data-binding-status="pending_semantic_verification">
<summary>（11）你的 RAG 项目整个流程是什么样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以先讲一份文档怎么被解析、切块、带着来源和权限建索引。再跟着一次查询，说明怎样在允许的范围内找回证据、选片段送进模型、检查回答和引用。证据不足时要能指出缺什么。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）树形意图识别是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以把意图按业务从粗到细分层。比如先判断和订单有关，再区分查进度还是改地址。上层分错会把正确选项排除，所以拿不准时要允许澄清或回到上一层。</p>

<details data-knowledge-key="db-sharding">
<summary>（13）在仿 12306 的项目里，分库分表具体是什么？</summary>
</details>
<p>可以按业务把不同表放进不同的库，也可以按某个键把同一类记录分到多张表或多个库。比如订单按用户分片，按用户查就容易定位，只带订单号时就得另想办法找到分片。实际采用的键要根据项目里的查询来讲。</p>

<details data-knowledge-key="ai-rate-limiting">
<summary>（14）令牌桶限流是怎么实现的？</summary>
</details>
<p>设定桶的容量和每秒补充量。请求来时按经过的时间补令牌，最多补到容量，再判断够不够扣，不够就拒绝或限时等待。补充、检查、扣减和更新时间要一起完成，多台机器共享额度时也得协调，避免把同一份余额用两次。单机可用单调时钟配合锁计算补充量，桶容量允许受控突发；限请求速率不等于限制服务中并发任务数。</p>

延伸阅读：[RFC 3290 附录 A：令牌桶与受控突发](https://www.rfc-editor.org/rfc/rfc3290.html#appendix-A)

<details data-knowledge-key="db-sharding">
<summary>（15）数据量到多少才需要分库分表？</summary>
</details>
<p>没有一条通用的行数线。先看行宽、索引大小、读写压力和增长速度，再估算单机还能撑多久、故障恢复要多久。如果优化查询、归档或扩容仍然达不到目标，再比较分片收益和迁移、跨片查询的代价。</p>

延伸阅读：[Microsoft：分片模式的适用条件与代价](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)

<details data-binding-status="pending_semantic_verification">
<summary>（16）聚合查询你是怎么解决的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认分组规则和数据会不会跨片。比如跨片算平均值，先把同组的数值总和、非空值个数分别加起来，个数不为零时再相除，不能直接平均各片的均值。做全局去重还得考虑同一对象跨片出现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（17）你的压测数据真有这么多吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先回到原始记录，说明测的是数据量还是请求量、机器配置和并发是多少。没有测到那个规模就直接更正，给出能复现的范围，别把估算写成实测。</p>

## 日常怎么了解和使用 AI

作者说这组压测数字不准，自己的电脑测不出那么大的量。面试官肯定了基础和表达，接下来转到日常话题。

<details data-binding-status="pending_semantic_verification">
<summary>（18）平时怎么关注 AI 的前沿发展？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从自己常用的信息源说起，拿一次实际跟进的更新举例。看到别人介绍后回到原始说明，找一个熟悉的任务试用，看看效果和限制跟介绍是否一致。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）主要关注哪些内容？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以选和自己工作最相关的一项讲深。比如关心工具调用，就看参数是否更稳定、失败时能不能恢复，再看多花了多少时间和费用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）日常生活中怎么使用 AI？</summary>
<p>关联知识点待核实。</p>
</details>
<p>讲一件真用过的小事。比如做出行计划，可以先让它按时间和预算列选项，再自己确认营业时间和票价，避免把过期信息当作当天安排。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）在工作和学习当中呢？</summary>
<p>关联知识点待核实。</p>
</details>
<p>工作里可以让它根据脱敏的接口说明列测试边界，再自己核对需求。学习时先自己解释一遍，再让它找反例，最后离开提示独立解一次题，检查哪里还没掌握。</p>

## 反问与反馈

<details data-binding-status="pending_semantic_verification">
<summary>（22）请面试官评价这次表现，给些建议。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“今天的交流里，哪一点说明我准备得还不够？如果想补上这部分，您建议先做什么练习？”这样能把笼统评价落到具体改进上。</p>

## 部门业务

按记录，面试官认可技术的广度和深度，建议多了解真实生产环境中的问题，可以读相关经验或向 AI 提问。

<details data-binding-status="pending_semantic_verification">
<summary>（23）反问部门主要做什么业务。</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以问“部门主要服务哪些用户，团队目前最想解决什么业务问题？”听到回答后，再判断这份工作和自己的兴趣在哪些地方重合。</p>
