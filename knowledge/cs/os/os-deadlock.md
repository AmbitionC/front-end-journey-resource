两个线程都在等锁，能断定死锁吗？先查它们**各自在等谁**。如果两个线程都在等同一个忙碌的持锁者，持锁者做完就能让路。如果它们各拿着对方必需的锁，又都要等到拿齐才能释放，事情就不同了。

## 死锁是如何产生的?如何预防和避免?

两份文件都要先打印再装订。办公室只有一台打印机和一台装订机，规定开工前要占齐两台设备。你占了打印机，同事占了装订机。谁也不先归还手上的设备，谁也开不了工。这就是资源死锁。进程可以还活着，陷入这个环的任务却无法自行推进。

把你和同事换成线程 T1、T2，把两台设备换成独占锁 L1、L2。先从 T1 出发，沿着“想拿哪把锁、这把锁在谁手里”走一圈。

![死锁的等待环与应对。两个线程两把锁：T1 持有 L1、等待 L2；T2 持有 L2、等待 L1，形成一个等待环，谁也走不下去。死锁需要四个必要条件同时成立：互斥、持有并等待、不可剥夺、循环等待，破坏任意一个就不会死锁。三种应对思路：预防，比如规定全局加锁顺序（都先拿编号小的锁），破坏循环等待；避免，分配前检查系统是否仍处于安全状态，如银行家算法；检测与恢复，找出等待环后回滚或终止其中一个，数据库就是检测到死锁后回滚一个事务。工程上最常用的是固定加锁顺序、tryLock 加超时失败后释放已持有的锁、缩小锁的范围](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/deadlock-wait-for-cycle-prevention-v2.dark.png)
*图：T1 等 L2，持有 L2 的 T2 又在等 T1 手中的 L1。若 T2 只需 L2 就能做完并释放，等待链就停在 T2，T1 只是暂时被挡住。*

## 一、死锁产生的四个必要条件

1971 年 Coffman 等人总结出:死锁的发生**必须同时满足**以下四个条件,缺一不可。这一点至关重要——它直接告诉我们:**只要破坏其中任意一个,死锁就不可能发生**。

| 条件 | 含义 | 上面例子中的体现 |
|------|------|------------------|
| **互斥(Mutual Exclusion)** | 资源在同一时刻只能被一个进程占用 | 打印机不能两人同时用 |
| **持有并等待(Hold and Wait)** | 进程已持有至少一个资源,又在等待新资源,且不释放手中已有资源 | 你抓着打印机,又去等装订机 |
| **不可剥夺(No Preemption)** | 资源只能由持有者主动释放,不能被强行抢走 | 不能强行从同事手里夺走装订机 |
| **循环等待(Circular Wait)** | 存在一个进程等待环:P1 等 P2 的资源,P2 等 P1 的资源,首尾相接 | 你等他、他等你,形成闭环 |

两个人都想用两台设备，真正决定结果的是他们此刻已经占了什么、下一步还必须等什么。只看到“打印机忙”时，还缺少持有者下一步要做什么这条信息。

回到两台设备。下图按**方向和标签**读，进程指向设备表示“请求”，设备指向进程表示“已分配”。

```mermaid
graph LR
  P1((进程 P1)) -->|请求| R2[装订机 R2]
  R2 -->|已分配| P2((进程 P2))
  P2 -->|请求| R1[打印机 R1]
  R1 -->|已分配| P1
```

沿着 `P1 → R2 → P2 → R1 → P1` 走，最后又回到了 P1。在这里，每类设备仅一台，请求必须满足，持有者不会超时退出，也没有外力回收资源，环足以判定死锁。**若增加一台空闲、能替代原机的装订机呢？** P1 就能取得它，做完后归还打印机，P2 也能继续。多实例时，要再查可用数量和剩余需求。[资源分配图中的环与实例数](https://www.cs.uic.edu/~jbell/CourseNotes/OperatingSystems/7_Deadlocks.html)

## 二、应对死锁的三种思路

针对死锁，操作系统理论给出了三大方向：**预防、避免、检测与恢复**。它们分别约束资源获取、分配前检查安全性，或发现问题后恢复；开销取决于负载、检查算法和回滚代价，没有固定的成本递减关系。

### 1. 预防(Prevention):破坏四个必要条件之一

预防的思路很直接:既然四个条件缺一不可,那我从设计上保证其中一个永远不成立即可。

- **破坏互斥**:让资源可共享。但很多资源(如打印机、写锁)本质上无法共享,适用面窄。
- **破坏持有并等待**:要求进程在开始执行前**一次性申请**它需要的全部资源,要么全拿到、要么一个都不拿。缺点是资源利用率低(早早占着用不上的资源),且可能「饥饿」(永远凑不齐全部资源)。
- **破坏不可剥夺**:当进程请求新资源失败时,强制它释放已持有的全部资源,之后再重新申请。适合状态易于保存和恢复的资源(如 CPU、内存),但对打印机这类资源不现实。
- **破坏循环等待**:给所有资源**统一编号**,规定进程只能按编号递增的顺序申请资源。这样就不可能形成环(因为环必然要求「先申请高号、再申请低号」,与规则矛盾)。

最后这条——**统一加锁顺序**,是工程中最实用、最常用的预防手段,后文会重点展开。

### 2. 避免(Avoidance):银行家算法的思想

预防可以事先规定锁序。避免则在每次分配前做**安全性检查**，试算分配后是否还有一条让所有进程都能完成的路径。存在这样的路径才放行，否则让请求方等待。

这就是 Dijkstra 提出的**银行家算法(Banker's Algorithm)**。把操作系统想象成银行家,进程是要贷款的客户:

- 银行家知道每个客户**最大可能需求**(Max);
- 每次客户申请放款前,银行家假设放款后,检查是否还存在一种放款次序,能让**所有客户**最终都拿到所需资金并归还(即系统是否「安全」);
- 只要存在这样一个「安全序列」,就放款;否则拒绝,让客户等待。

**安全状态**的定义是:存在一个进程执行序列 `P1, P2, ..., Pn`,使得每个 `Pi` 所需的剩余资源都能由「系统当前可用资源 + 排在它前面的进程释放的资源」满足。只要最大需求可信、进程完成后归还资源，并持续按安全性检查分配，系统就能避开死锁。不安全状态表示无法保证所有进程都能完成，**不代表已经死锁**。

银行家算法要求预先知道各进程的最大资源需求，真实系统中未必能够准确给出；安全性检查开销还随进程数、资源种类及实现变化。可以借鉴分配前检查可完成性的思路，但普通限流或配额控制不因此自动等于银行家算法，也不能据此证明无死锁。

### 3. 检测与恢复(Detection & Recovery)

如果既不预防也不避免,就只能允许死锁发生,然后**定期检测**、发现后**恢复**。

- **检测**：单实例资源可用等待图寻找环；多实例资源需要结合可用量、持有量和请求量做相应检测。不能把任意等待环或未完成化简的进程一律解释成相同的死锁集合，算法假设必须写清。
- **恢复**:
  - **终止进程**:杀掉死锁环中的一个或多个进程,释放其资源。可以「一次全杀」,也可以「逐个杀、每杀一个就重新检测」直到环消失。
  - **资源剥夺**:从某些进程强行抢回资源给别人,被抢的进程回滚到某个安全检查点(checkpoint)后重做。
  - 选择「牺牲品」时通常挑代价最小的:优先级低、已运行时间短、回滚代价小的进程。

## 三、工程实战:写并发代码时如何避开死锁

先看两次线程观测。同样是 T2 在等 L1，差别在 T1。以下是用 Java 17 的两把 `ReentrantLock` 做的本机实验，表里只列两把业务锁。

| 锁序 | T1 | T2 | 谁等谁 |
|---|---|---|---|
| 反向 | 持 L1，等 L2 | 持 L2，等 L1 | T1 → T2 → T1 |
| 都先拿 L1 | 持 L1，L2 空闲 | 未持锁，等 L1 | T2 → T1 |

第一轮用 `CountDownLatch` 等双方各拿到第一把锁，再让它们用 `lockInterruptibly()` 申请第二把。[`ThreadMXBean.findDeadlockedThreads()`](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/java/lang/management/ThreadMXBean.html#findDeadlockedThreads()) 查到了两个线程，线程信息也显示对方正是锁的持有者。这个方法能检查对象监视器和可记录持有者的同步器形成的死锁，不会自动解锁。

实验最后从外部中断 T2。它正在可中断地等 L1，收到中断后退出等待，在 `finally` 中释放 L2，让 T1 完成。若把等锁改成 `ReentrantLock.lock()` 或进入 `synchronized`，单靠 `interrupt()` 就不能这样解环。

第二轮让 T1 拿到 L1 后暂停，T2 也申请 L1。此时工具没有报告环。放行 T1 后，它拿到空闲的 L2，完成并释放两把锁，T2 随后也完成了。**这里不能再等两个线程各拿到第一把锁**，因为第一把已经是同一把。排查时要对照锁对象和持有者，不能只数有几个线程在等待。

### 1. 统一加锁顺序(破坏循环等待)

例如两笔转账方向相反，一笔从账户 7 到 12，另一笔从 12 到 7。按转出方优先加锁，只有在各自拿到第一把、又相互等待时才形成上面的环。若其中一笔先做完，反向加锁的缺陷就可能躲过测试。

约定每个账户只有一个共享对象，不同账户的 ID 唯一且不变。两笔都先锁 7，再锁 12。**排序只改变拿锁顺序，扣款和入账仍按原方向。** 下面两个 Java 方法对照锁序，省略账户类和业务校验。

```java
void transferByArgument(Account from, Account to, int amount) {
    synchronized (from) {
        synchronized (to) {
            from.debit(amount);
            to.credit(amount);
        }
    }
}

void transferInOrder(Account from, Account to, int amount) {
    Account first  = from.id < to.id ? from : to;
    Account second = from.id < to.id ? to   : from;
    synchronized (first) {
        synchronized (second) {
            from.debit(amount);
            to.credit(amount);
        }
    }
}
```

若两个不同对象的排序值相同，交换实参后 `<` 都会走右支，拿锁顺序就可能重新颠倒。要用能稳定区分锁的全序，所有接触这组锁的路径都要遵守。这样每次嵌套申请都只能走向更大的编号，无法再绕回起点。其他锁、线程池和任务依赖仍需另查。

### 2. tryLock / 超时:失败后释放已持资源

再看同一次失败能说明什么。在线程 T2 持有普通互斥锁 L2 时，T1 持着 L1 调用 [`pthread_mutex_trylock`](https://developer.apple.com/library/archive/documentation/System/Conceptual/ManPages_iPhoneOS/man3/pthread_mutex_trylock.3.html) 尝试获取 L2。本机返回 `EBUSY`，只说明这次没拿到。T1 没有阻塞在 L2 上，也没有资格解开 L2。它释放 L1 后，另一线程就可以拿到 L1。[POSIX 互斥锁规则](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pthread_mutex_lock.html)还区分锁类型和错误码，不能指望 `EDEADLK` 检出所有环。

[Java 21 ReentrantLock](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html) 的 `tryLock()` 立即返回，带等待时间的重载可以超时或被中断。下面是另一套加锁方案，所有路径都用同一个账户的 `lock` 字段。它与上文的对象监视器是不同的锁，不能混用来保护同一份余额。

```java
boolean transfer(Account from, Account to, int amount) throws InterruptedException {
    for (int attempt = 1; attempt <= 3; attempt++) {
        if (from.lock.tryLock(50, TimeUnit.MILLISECONDS)) {
            try {
                if (to.lock.tryLock(50, TimeUnit.MILLISECONDS)) {
                    try {
                        from.debit(amount);
                        to.credit(amount);
                        return true;
                    } finally { to.lock.unlock(); }
                }
            } finally { from.lock.unlock(); }
        }
        if (attempt < 3) Thread.sleep(ThreadLocalRandom.current().nextInt(1, 11));
    }
    return false;
}
```

**拿到第一把，第二把超时，会执行哪一次释放？** 这一轮只执行外层的 `from.lock.unlock()`。代码里每个 `try` 都在对应的 `if` 里面，拿到锁才会进入。第一把就没拿到时，两处 `unlock` 都不执行。等待第二把时被中断，外层 `finally` 仍会释放第一把，再把异常交给调用者。锁由持有者自己释放。

50 毫秒是单次申请一把锁的等待参数，整笔转账可能花更久。三轮都没拿齐就返回 `false`，由调用者处理失败。两个线程若总是同时让步、同时重试，就可能忙个不停却谁也做不完，这叫活锁。释放之后再随机退避可以减少这种碰撞，无法保证某一方必然成功。示例只讨论锁，扣款后入账抛错还需另做事务回滚，解锁不会撤销扣款。

### 3. 减小锁粒度、缩短持锁时间

持锁时间越长，其他线程通常要等得越久。把一把大锁拆成多把小锁能减少不相关的等待，却也可能引入新的拿锁顺序。拆锁前先检查哪些操作必须一起完成。

- **缩小临界区**:只把真正需要互斥的代码放进锁内,I/O、网络调用、日志等耗时操作移到锁外。
- **细分锁**:用分段锁 / 分桶锁(如 `ConcurrentHashMap` 的思想)替代一把全局大锁,让不相关的操作并行。
- **减少共享写入**：可评估不可变数据、消息传递或具有明确进展保证的并发结构；使用CAS或消息队列并不自动证明整个算法无锁、无等待或没有死锁。
- **检查所有等待依赖**：减少嵌套加锁有帮助，但任务互相等待结果、线程池耗尽后等待同池任务、事务锁等也可能形成等待环，不能只搜索嵌套锁语句。

> 两个 Agent 若互等对方先产出结果，也可能卡住。画出任务依赖，检查谁能先完成、超时后谁负责取消和清理。外部调用可能已经生效，重试前要核对结果或确保操作可安全重放。

## 四、与数据库死锁的联系

数据库中也能画出等待环，等待者变成了事务，它们争用的资源可能是行锁、表锁或特定引擎的间隙锁。下面假设两个独立事务都已开始，分别先执行自己的第一条更新且保持未提交，再执行各自的第二条。两行都存在，按主键定位，忽略其他锁。

```sql
-- 事务 T1
UPDATE account SET balance = balance - 100 WHERE id = 1;  -- 持有 id=1 的行锁
UPDATE account SET balance = balance + 100 WHERE id = 2;  -- 等待 id=2 的行锁

-- 事务 T2(并发执行)
UPDATE account SET balance = balance - 50 WHERE id = 2;   -- 持有 id=2 的行锁
UPDATE account SET balance = balance + 50 WHERE id = 1;   -- 等待 id=1 的行锁  -> 死锁
```

两个事务以相反顺序更新同两行，就可能构成循环等待。PostgreSQL 会自动检测死锁并中止其中一个事务，让另一个继续；应用若要重试，应重新执行完整事务并保留幂等边界。不同数据库的检测时机和 victim 选择策略并不相同，不能把某一实现规则泛化。（参见 [PostgreSQL explicit locking: Deadlocks](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS)）

降低数据库死锁概率的手段,和应用层一脉相承:

- **固定更新顺序**:多行更新时按主键升序操作(等价于统一加锁顺序);
- **缩短事务**:事务越短,持锁时间越短,冲突窗口越小;
- **按数据库与隔离级别分析锁范围**：索引、执行计划和范围条件会影响加锁；改变隔离级别也改变一致性语义，不能笼统称为“把表锁退化为行锁”；
- **提前锁定**。必要时在事务中用 `SELECT ... FOR UPDATE` 按一致的顺序锁定目标行，结合具体引擎与执行计划核实实际加锁顺序。遇到死锁回滚后，按业务边界重试整个事务。

## 小结

排查死锁时，从一个等待者出发，沿着“等哪把锁、谁持有、持有者又在等谁”追下去。独占、不可剥夺、持有并等待且形成无法自行解除的环，才是这里的死锁。

统一锁序用于预防，分配前检查安全性用于避免，发生后还可以检测并恢复。缩小锁范围能减少冲突。采用超时方案时，还得说清谁释放、何时停止重试、失败由谁处理。

## 练一练

### 高频考点题 1：四个必要条件

下面哪项不是死锁的必要条件？

- A. 互斥
- B. 占有资源的同时等待其他资源
- C. 资源可抢占
- D. 循环等待

**答案：C。** 四个条件是互斥、占有并等待、不可抢占、循环等待，必须同时满足。

### 高频考点题 2：固定加锁顺序

所有线程按固定顺序获取锁 A、B，破坏的是哪个条件？

- A. 互斥
- B. 占有并等待
- C. 不可抢占
- D. 循环等待

**答案：D。** 统一顺序后就不可能形成环。

### 高频考点题 3：避免和预防

银行家算法属于哪种应对死锁的思路？

- A. 预防：破坏必要条件
- B. 忽略：假装不会发生
- C. 检测与恢复：出现死锁后再发现并处理
- D. 避免：分配前检查安全状态

**答案：D。** 它需要事先知道各进程的最大资源需求。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../../interview/bytedance/base/bytedance-base-50.md)
- [字节全栈与测试：JVM、并发与 SQL 排查](../../../interview/bytedance/base/bytedance-base-56.md)
- [腾讯 AI Agent 应用开发一面：上下文、强化学习与系统基础](../../../interview/tencent/ai/tencent-ai-11.md)
- [网易后端开发秋招一面：缓存一致性、死锁与分布式锁](../../../interview/netease/base/netease-base-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [PostgreSQL explicit locking: Deadlocks](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS)
- [Java 21 ReentrantLock](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html)
- [POSIX pthread_mutex_lock](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pthread_mutex_lock.html)
- [Java 17：ThreadMXBean 的死锁检测范围](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/java/lang/management/ThreadMXBean.html#findDeadlockedThreads())
- [Apple：pthread_mutex_trylock 的返回值](https://developer.apple.com/library/archive/documentation/System/Conceptual/ManPages_iPhoneOS/man3/pthread_mutex_trylock.3.html)
- [Oracle：统一锁序与条件加锁](https://docs.oracle.com/cd/E19455-01/806-5257/sync-ex-3/index.html)
- [UIC 操作系统课程：资源分配图、安全状态与死锁](https://www.cs.uic.edu/~jbell/CourseNotes/OperatingSystems/7_Deadlocks.html)
