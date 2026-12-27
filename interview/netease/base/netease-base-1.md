## 后端项目与缓存

网易后端开发秋招一面从自我介绍聊到项目难点。面试官让候选人先讲后端，随后围绕缓存和锁连续追问。下面的回答供口述练习，最后一节标明了提问方向。

<details data-knowledge-key="agent-resume-interview">
<summary>（1）请做个自我介绍。</summary>
</details>
<p>先交代自己主要做哪类后端工作，再挑一段能讲清楚的实习。用一条请求说明你负责哪个环节，做过什么改动，怎么判断改动是否有效。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（2）先讲后端，你觉得最难的地方是什么？</summary>
</details>
<p>挑一个自己真正遇到过的故障或取舍。比如难点是偶尔读到旧值，就沿一次写入和随后那次读取的时间线，说明哪条日志帮你锁定了问题，改完又怎样复现和验证。</p>

<details data-knowledge-key="redis-cache">
<summary>（3）讲讲你提到的微信三级缓存。本地缓存、Redis 和 MySQL 之间怎么保持一致？</summary>
</details>
<p>先说清谁保存最终有效的数据。假设以 MySQL 为准，读的时候先查本地，再查 Redis，都没命中才查库。写入提交后要让 Redis 和进程内的旧副本都失效，只删 Redis 的话，本地一命中就可能继续读到旧值。先定义各层允许的旧值窗口，通知或延迟双删不等于跨层强一致。</p>

<details data-knowledge-key="redis-cache">
<summary>（4）换成分布式部署，不同场景下怎么保证一致性？</summary>
</details>
<p>多台机器各自缓存数据，写完要把失效通知送到每个持有副本的实例。实例断线时可能漏消息，可以暂停读本地缓存，重连后清掉可疑副本再恢复。展示数据能容忍短暂延迟时可以配合过期时间，扣款这类关键判断要回到数据库事务里。</p>

<details data-knowledge-key="redis-cache">
<summary>（5）Redis 缓存击穿怎么解决？</summary>
</details>
<p>热点键刚过期时，别让同一批请求一起打到数据库。可以让一个请求拿到重建资格，先再查一次缓存，确实还缺才回源。其他请求只等一小段时间，超时后按业务要求降级，不能无限等。击穿不同于不存在数据的穿透；允许时可有界返回旧值。租约过期的旧重建者不能无条件覆盖已更新的值。</p>

<details data-knowledge-key="redis-cache">
<summary>（6）再追问一句，Redis 和 MySQL 的数据怎么保持一致？</summary>
</details>
<p>数据库提交后删缓存，删除失败要能补做。还有一种情况是读请求先查到旧值，等写请求删完缓存才把旧值填回来。可以保留已知的新版本号，回填时原子比较并拒绝低版本，没收到新版本前仍有读旧值的窗口。</p>

## 死锁、过滤器与分布式锁

<details data-knowledge-key="os-deadlock">
<summary>（7）哪些情况会形成死锁？</summary>
</details>
<p>比如两个线程各拿着一把互斥锁，都不释放手里的锁，又都在等对方那把。如果锁不能被强行收回，双方就走不下去。这里同时有互斥、持有并等待、不可剥夺和循环等待，统一拿锁顺序能打破这组锁的等待环。还应区分普通等待、死锁和活锁；超时不是无死锁证明，获取失败后释放已持资源并有界退避。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（8）MySQL 里怎么发生死锁？怎么解决？</summary>
</details>
<p>比如两个 InnoDB 事务按相反顺序更新两行，各锁了一行再等另一行，就可能死锁。我会查最近的死锁记录，把两边的 SQL、索引和加锁顺序对上，尽量统一顺序、缩短事务。确认事务因死锁被整体回滚后，业务允许才限次重试整个事务。单行更新也可能涉及多个索引记录。锁等待超时的回滚范围和死锁回滚不能混为一谈。</p>

<details data-knowledge-key="redis-cache">
<summary>（9）布隆过滤器是什么原理？怎么实现？</summary>
</details>
<p>准备一个初始全零的位数组，加入元素时用多个哈希函数算出位置，把对应位设成一。查询时只要有一位为零就说明没加入，全是一也只是可能存在。多个元素会共享位置，标准实现不能直接清位。新增数据还没同步完时，也不能靠它直接拒绝请求。容量、哈希函数数量和目标假阳性率共同影响空间和计算开销。</p>

<details data-knowledge-key="redis-distributed-lock">
<summary>（10）详细讲讲分布式锁怎么做，有哪些容易出错的地方？</summary>
</details>
<p>以单个 Redis 实例为例，按资源选键，用一条带 NX、PX 的 SET 写入本次持有者的唯一标识和租期。续期和释放都要把核对标识与操作放在一起原子执行，抢不到就限时等。租期过了旧进程可能还在写，主从切换也可能丢锁。重要写入需资源端用版本或递增 fencing token 拒绝过期写入，单凭加锁不能承诺业务恰好执行一次。先判断唯一约束、条件更新或单消费者能否解决。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）算法题（题面未记录）</summary>
<p>关联知识点待核实。</p>
</details>
<p>记录只提到做了算法题。要选解法，得先知道输入、预期输出、数据规模和边界条件，这里没法确定具体算法或复杂度。</p>

## 候选人反问与面试官追问

<details data-binding-status="pending_semantic_verification">
<summary>（12）候选人反问，从刚才的交流看，我在技术上还有哪些地方需要改进？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以把反馈范围缩到刚才谈得最久的部分。比如请对方指出，在讲缓存一致性时，哪一步还需要解释得更清楚。对方一时没有具体建议，礼貌致谢就可以。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（13）面试官问，你有这么多段实习，现在拿到 offer 了吗？</summary>
</details>
<p>按真实进度说，口头沟通、意向和正式录用要分开。已经有明确答复期限就如实讲，再说明自己还想了解这个团队的哪些情况。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）面试官继续追问，具体是哪几家？</summary>
<p>关联知识点待核实。</p>
</details>
<p>愿意透露的机会可以按实际情况说明公司和岗位，涉及保密内容就说清能谈的范围。也可以补充自己选择团队时最在意什么，以及这会怎样影响决定。</p>
