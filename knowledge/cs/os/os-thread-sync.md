![三种同步原语的示意：互斥锁释放后再成功获取同一把锁建立可见性；条件变量等待时原子释放对应锁，唤醒后重新持锁重查谓词；POSIX信号量无许可且未被中断时等待，其他线程可归还许可。普通Java共享int无同步自增可能丢更新。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/thread-sync-mutex-condvar-semaphore-anim-v2.dark.png)
*图：左栏虚线从 `unlock(m)` 指向随后成功获取同一把锁的 `lock(m)`，前者释放前的写对后者可见。中栏按 POSIX 条件变量示意，醒来要重新拿锁、检查条件。Java 的 `notify` 必须持有同一对象的 monitor，通知本身不会释放锁。右栏用许可控制并发。底部的丢更新按下文 Java 计数例子理解。*

---

## 线程同步与互斥:锁、信号量与条件变量

网站用一个共享的 Java `int count` 统计访问量。初值 100，只有两个线程各执行一次普通的 `count++`，两次更新之间没有同步，也不涉及溢出。等两个线程都结束，结果一定是 102 吗？

可以把一次自增按读、加、写三步来推演。这里描述的是操作的含义，实际生成几条机器指令取决于实现。

```
1. 读取 count 到寄存器     (load)
2. 寄存器值 +1             (add)
3. 写回 count             (store)
```

A 读到 100 还没写回，B 也读到 100。两边各算出 101 并写回，最终只加了一次。若 A 写完 101 后 B 才读到它，最终就能得到 102。正确性依赖执行次序或交错方式，这里发生了**竞态条件（race condition）**。

**数据竞争（data race）要按语言的内存模型判断。** 在 Java 中，两个线程访问同一变量，至少一次是写，两次访问又没有 happens-before 关系，就构成数据竞争。它不要求两颗 CPU 在同一瞬间读写。也不要把上面的数字直接套到 C，普通非原子对象发生数据竞争时，行为未定义。

## 临界区与互斥

我们把"访问共享资源、必须串行执行的那段代码"称为**临界区(Critical Section)**。上例中 `count++` 就是临界区。

保证临界区**任意时刻最多只有一个线程进入**，这个安全性质叫**互斥(Mutual Exclusion)**；进展与公平还需单独分析。（参见 [POSIX pthread_mutex_lock](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pthread_mutex_lock.html)）

- **互斥性**：同一时刻最多一个线程进入对应临界区；
- **无死锁与无饥饿**：是需要协议与调度条件支持的不同进展目标，不由“使用一把锁”自动保证；
- **调度假设**：具体 API、锁顺序、等待谓词与线程调度都影响进展，不能将互斥本身当成公平承诺。

把访问量换成 Agent 的最后一次工具调用配额。即使只在一个 JavaScript 事件循环里执行，也可能放行两个请求。下面的例子可以直接在 Node.js 里运行。先猜猜两个请求分别会拿到 `true` 还是 `false`。

```javascript
let left = 1;

async function reserve() {
  if (left <= 0) return false;
  await Promise.resolve(); // 让出执行机会，第二个请求也能通过检查
  left--;
  return true;
}

Promise.all([reserve(), reserve()]).then(ok => console.log(ok, left));
```

两个请求都在 `left` 还是 1 时通过了检查，恢复后各减一次，输出 `[true, true]` 和 `-1`。这里没有 [ECMAScript 所定义的共享内存数据竞争](https://tc39.es/ecma262/multipage/memory-model.html#sec-data-races)，业务上仍然超发。把检查移到 `await` 后面，紧挨着扣减，就只会放行一个。这个改法依赖同一个事件循环里两步之间不会让出执行权，跨进程共享配额要靠共同的写入点。

## 互斥锁、读写锁、自旋锁

### 互斥锁 mutex

最常用的互斥工具。线程进入临界区前 `lock()`，离开时 `unlock()`。具体实现可能先尝试用户态原子快路径，竞争时短暂自旋或排队等待；是否挂起、怎样唤醒以及是否进入内核，取决于 API、运行时和锁实现，不能把一次竞争等同于一次线程切换。

```c
pthread_mutex_lock(&m);
count++;            // 临界区
pthread_mutex_unlock(&m);
```

适用：可能等待较久、希望避免持续忙等的场景。若进入阻塞路径，会产生等待管理、唤醒与调度成本；数值受机器、负载和实现影响，应测量真实竞争下的延迟与吞吐，不把“微秒级”当作固定合同。

### 自旋锁 spinlock

拿不到锁时，纯自旋会反复尝试。下面是获取阶段的伪代码，`test_and_set` 表示原子地置位并返回旧值。实际还需要配套的释放操作和正确的内存顺序。

```c
while (test_and_set(&lock)) { /* busy wait */ }
```

纯自旋不会因为等锁而主动睡眠，短暂等待可能减少阻塞与唤醒，但线程仍可能被系统抢占。持锁者若被抢占或临界区变长，忙等会持续占用 CPU。

| 维度 | 互斥锁 | 自旋锁 |
|------|--------|--------|
| 等待方式 | 可能先自旋，再排队或阻塞，按实现决定 | 纯自旋为忙等；仍可能被系统抢占 |
| 切换开销 | 进入阻塞路径时有唤醒与调度成本 | 不主动睡眠，不代表绝无抢占或切换 |
| 适合临界区 | 长 | 极短 |
| 适合场景 | 用户态、可能长等待 | 内核态、多核、持锁时间确定且很短 |

短临界区与较低竞争可让自旋成为候选，但是否更快要结合持锁时长、抢占、CPU 配额与实测结果，不能只比一个固定“线程切换耗时”。单核上的忙等会消耗本可供持锁者使用的时间片；抢占式调度仍可能让持锁者继续，并非它必然得不到 CPU。若关闭抢占或高优先级等待者压住低优先级持锁者，进展还可能受到严重影响，应按调度条件分析。

### 读写锁 rwlock

很多数据"读多写少"。读操作之间并不冲突(都不修改),只有写需要独占。读写锁据此放宽:

- **读锁**可被多个线程同时持有(共享);
- **写锁**独占,与任何读/写互斥。

```
多个读者并行   ✓
读者 + 写者     ✗
多个写者        ✗
```

适用:配置缓存、路由表这类读远多于写的结构。注意写者饥饿问题——读者源源不断时写者可能永远拿不到锁,实现上常用"写优先"策略缓解。

## 信号量 semaphore

[Dijkstra 在原文中](https://www.cs.utexas.edu/~EWD/transcriptions/EWD01xx/EWD123.html)用 P 和 V 描述信号量的原子操作。以初值非负的 POSIX 信号量为例，可以把计数理解为还剩多少个许可。

- `P` 对应 `sem_wait`。可用许可大于 0 时取走一个。没有许可就等待，调用也可能被信号中断，只有成功返回才算拿到。
- `V` 对应 `sem_post`。交回一个许可，可能让一个等待者成功取得它。

它与互斥锁在使用上有两个重要区别。

- **二元信号量**：在协议将可用许可限制为0或1时，可用于互斥；通常没有所有者，不能把它与要求持有者释放的 mutex 契约等同。
- **计数信号量**用于资源池时，初值为 N，每次使用前成功取得一个，用完恰好归还一个，才能限制同时占用的数量。

例如数据库连接池有 10 个名额。下列 C 片段把初始化与一次使用放在一起展示，初始化只做一次。信号量负责名额，具体借哪条连接还要由连接池管理。

```c
sem_t sem;
sem_init(&sem, 0, 10);   // 共享前初始化一次，假设初始化成功
// 每次借用时
if (sem_wait(&sem) == 0) {
    // ... 借用并归还连接，异常或取消也要安排清理 ...
    sem_post(&sem);       // 每次成功获取只配对一次归还
}
```

POSIX mutex 与 Java ReentrantLock 等锁有持有者约束（具体错误行为按 API），信号量则没有这类所有权概念——一个线程 `wait`、另一个线程 `post` 完全合法,因此它也常用来做线程间的**事件通知**。（参见 [POSIX sem_wait](https://pubs.opengroup.org/onlinepubs/9799919799/functions/sem_wait.html)）

**并发上限不等于速率上限。** 10 个请求同时开始，100 毫秒后全部归还许可，接着又进来 10 个。这一秒已经启动 20 次，同时占用仍没超过 10。要限制单位时间内的调用次数，还要定义时间窗口或令牌补充速率、允许的突发量。

[Java 25 Semaphore](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Semaphore.html)也明确区分这一点：初始化为1且使用中始终至多保留一个许可，才是这里的二元用法；其他线程可以释放许可。普通计数信号量仅设初值1不会自动阻止重复释放导致许可增加，所以应用仍须管理获取、归还与取消路径。不能从“同时只准一个进入”推导出所有权、公平性或与某种 mutex 完全相同的错误处理。

## 并发搜索怎样确认所有任务结束

互斥解决“谁能改共享数据”，汇合解决“哪些任务已经结束”。主任务并发启动多个搜索后，应给每项任务登记稳定 ID，并约定结果、失败和取消的报告方式；不能看到线程启动成功，就把它算作搜索完成。题目未指定语言时，先说这个协议，再给所用语言的实现。

一种可移植的做法是保留每个任务的 Future 或等价句柄，在总截止时间内等待这组任务进入终态，再逐项收集结果。Python 的 [`wait(..., return_when=ALL_COMPLETED)`](https://docs.python.org/3/library/concurrent.futures.html#concurrent.futures.wait)会等到全部 Future 完成或取消；有超时时还会返回未完成集合。因此“全部结束”包括失败与取消，仍须读取结果或异常，才能判断是不是全部成功。Go 的 [WaitGroup](https://pkg.go.dev/sync#WaitGroup)则负责等待一组任务完成，业务结果和错误需要另行汇集；这些是实现举例，不表示来源项目使用了 Python 或 Go。

```text
登记预期任务集合 → 有界并发启动 → 每项记录结果/失败/取消
主任务按同一总截止时间等待 → 对账预期任务与终态集合 → 汇总
```

若用计数器加条件变量实现，登记必须先于任务可能完成的时刻，递减与通知必须覆盖失败路径，等待方在锁内循环重检完成条件，避免漏通知与伪唤醒。超时后保留未完成 ID，按业务决定返回部分结果、继续查询或取消；取消请求不证明正在执行的网络请求已停止。等待者也不能占满一个有限线程池，再等待只能由同一池执行的子任务。这些是由等待关系推导的设计检查，不是“加一把锁”就自动获得的保证。

## Go 的锁：把同步原语落到 sync API

前面 POSIX mutex 与 Java monitor 的持有者规则不能直接套到 Go。Go 标准库常用 `sync.Mutex` 做互斥，`sync.RWMutex` 做多读者或单写者的互斥；两者零值都是未锁定状态，可直接使用，但**首次使用后不能复制**。结构体包含这些锁时通常通过指针共享，用指针接收器操作，避免按值传参或返回造成锁副本。以下合同按 [Go sync 官方文档](https://pkg.go.dev/sync)核验。

| 类型 | 常用方法 | 调用要点 |
|---|---|---|
| `sync.Mutex` | `Lock()`、`Unlock()` | 获取互斥权限，使用后配对释放；不是可重入锁 |
| `sync.RWMutex` | `RLock()`、`RUnlock()`；`Lock()`、`Unlock()` | 读锁允许多个读者，写锁排除读者与其他写者；读锁内不能修改受保护数据 |
| 两种锁的尝试获取 | `TryLock() bool`；RWMutex 另有 `TryRLock() bool` | Go 1.18 起提供；成功才取得锁，失败不能被当作同步或无锁读的依据 |

下面是 API 用法示意，不是原帖现场代码，也未在本环境编译运行：

```go
import "sync"

type Counter struct {
    mu sync.RWMutex
    n  int
}

func (c *Counter) Add(delta int) {
    c.mu.Lock()
    defer c.mu.Unlock()
    c.n += delta
}

func (c *Counter) Value() int {
    c.mu.RLock()
    defer c.mu.RUnlock()
    return c.n
}
```

所有对 n 的并发访问遵守同一把锁；`defer` 把本次成功获取与函数退出时释放配对，但不会解决锁顺序或长时间持锁。锁保护的是对象不变量，不是某一行代码的外观。[Mutex 合同](https://pkg.go.dev/sync#Mutex)给出 Unlock 与后续 Lock 的同步关系；失败的 TryLock 不建立这种关系。

Go 的 Mutex、RWMutex **不绑定特定 goroutine，更不绑定某条 OS 线程**；合同允许一个 goroutine 获取后安排另一个释放。这不等于可以随意解锁：锁未处于相应读/写锁定状态却调用释放是运行时错误，仍需清楚定义交接与释放责任。同一 goroutine 再次 Lock 已锁定的 Mutex 会等待，不能套用 Java ReentrantLock 的重入规则。[Mutex.Unlock](https://pkg.go.dev/sync#Mutex.Unlock)、[RWMutex.Unlock](https://pkg.go.dev/sync#RWMutex.Unlock)

RWMutex 不支持持有读锁直接升级为写锁，也不支持原子地把写锁降为读锁。若先 RUnlock 再 Lock，中间已有其他写者进入的可能，必须在写锁内重新检查先前读取的条件。有写者等待时，新 RLock 会被挡住，因此也不能依赖递归获取读锁；持着旧读锁再等新读锁可能阻碍等待写者取得权限。[RWMutex 合同](https://pkg.go.dev/sync#RWMutex)没有承诺严格 FIFO，也不能仅凭“读多”判断它比 Mutex 更快。

`WaitGroup` 用来等待一组任务完成，`Once` 用于一次性初始化，channel 可表达通信与协调；它们不是与 Mutex 完全可互换的“锁类型”。回答锁的 API 时先讲获取、释放、保护对象与生命周期，再按实际需求解释是否要其他同步原语。

## Java synchronized 与 volatile：可见性不等于互斥

`synchronized` 让使用**同一对象 monitor** 的临界区互斥，且允许持有线程重入；退出代码块时，无论正常结束还是抛出异常，都会释放对应的这次锁获取。实例同步方法锁 `this`，静态同步方法锁声明类的 `Class` 对象，两者不自动互斥。同一 monitor 的解锁与后续加锁建立 happens-before；所以它既协调访问顺序，也提供内存可见性，而不是仅仅“让代码一次执行一个线程”。这些是 [JLS 25 §17.1、§17.4](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.1)的语言合同，不依赖某代 HotSpot 的锁优化。

`volatile` 针对字段读写建立可见性与有序性约束，不让某段任意代码独占执行。共享的 `count++` 若要用 synchronized 保护，所有相关读改写必须遵守同一锁协议；只给写入路径加锁、其他路径仍无同步地读写，并不能保护完整不变量。volatile 引用也不会把它指向对象中的全部可变字段自动变成线程安全。二者都不承诺线程获取执行机会的 FIFO 公平性。

[JLS 21 §17.4.4–17.4.5](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.4)规定，volatile 写与同步顺序中后续对同一变量的读建立同步关系，并形成 happens-before 的可见性与有序性约束；这不是给任意多步代码加一把锁。[§17.7](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.7)还明确 volatile long/double 的单次读写是原子的，但单次访问原子不等于复合操作原子。

即便 `count` 声明为 `volatile int`，`count++` 仍需取值、加1并存回；[JLS 21 §15.14.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.14.2)没有把整个表达式变成一个跨线程原子事务。两个线程都读到0，再各自写回1，仍会丢一次更新。单变量计数可按合同选原子 read-modify-write API 或 CAS 循环；涉及多个字段不变量时，要在统一锁或其他一致性协议下处理，不能只给每个字段加 volatile。

信号量还需正确实现“检查并消耗许可”、归还许可、等待与唤醒、取消等状态转换。仅让许可计数可见，不能防止两个线程同时消费同一个许可。以 [Java 25 AbstractQueuedSynchronizer](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html)这一同步框架为例，`getState/setState` 有 volatile 读写语义，而 `compareAndSetState` 提供原子条件更新，框架另负责排队与阻塞机制。这里用它说明原子状态更新与等待协议的分工，不把特定 Semaphore 内部算法当作所有版本的公共 API 保证；公平性、释放数量和中断仍按所用 Semaphore 合同核对。

### Class 锁也是对象，但不是业务类的普通实例

假设 `Account` 声明实例同步方法 `change` 和静态同步方法 `reset`：`a.change()` 获取 a 的 monitor，`b.change()` 获取 b 的 monitor；只有 a、b 是同一对象时，这两次调用才因同一把锁互斥。`Account.reset()` 获取表示声明类的 `Account.class` 对象的 monitor。这个对象是 `java.lang.Class` 的实例，不需要先执行 `new Account()`；它也不是任意一个 Account 对象。静态同步方法与 `synchronized(Account.class)` 可以使用同一 monitor，而 `synchronized(a)` 属于另一锁身份。[JLS 21 §17.1](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.1)

因此，“类锁”和“对象锁”只是便于口述的简称，类锁并非没有对象的全局魔法锁。[Class 官方 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html)明确 Class 实例表示运行中的类或接口，其创建由 VM 管理。不同类身份还要区分类加载器；不能仅凭同名字符串推断锁相同。互斥的单位是 monitor 身份，既不是方法名，也不是该方法访问的某个字段。

### 锁标记放哪里：状态、所有者与等待者分开看

语言规范只要求每个对象关联 monitor、同一时刻至多一个线程持有它并允许重入；**不规定对象头位数，也不要求线程 ID 永远存进对象头**。回答“实例已被当前线程持有的标记在哪里”时，应先交代使用的 VM、JDK 和锁模式，再解释状态位如何与持有者记录配合。

以 **OpenJDK 25 GA HotSpot 的 `LM_LIGHTWEIGHT` 路径**为例，`markWord` 的锁位可表示未锁定、快锁定和 monitor 等状态；快锁路径用 CAS 尝试把对象头改成快锁定状态，成功后把对象记入当前线程的 `LockStack`。这时对象头中的“已锁定”状态与线程侧的对象记录是两件事，不能读到锁位就直接推导出一个固定线程指针。[markWord.hpp](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/oops/markWord.hpp)、[LightweightSynchronizer::fast_lock_try_enter](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/runtime/lightweightSynchronizer.cpp)与[LockStack](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/runtime/lockStack.hpp)共同支持这条实现路径。

| 同一版本中的实现路径 | 应分别查找的信息 |
|---|---|
| `LM_LEGACY` 栈锁 | 对象头可编码指向栈上锁记录的指针，不能与新快锁布局等同 |
| `LM_LIGHTWEIGHT` 快锁 | 对象头锁状态，加上当前线程的 LockStack 记录 |
| 膨胀后的 ObjectMonitor | monitor 维护所有者、重入和竞争/等待协议；对象与 monitor 的关联方式还受 UseObjectMonitorTable 影响 |

`UseObjectMonitorTable=false` 时，对象头可编码 monitor 指针；为 true 时，源码把相应关联放到表中，不能一概说“膨胀后对象头一定保存 ObjectMonitor 地址”。紧凑对象头也有单独布局。这些都是上述 **25 GA** 源码中的条件，不是所有 JVM 或所有 JDK 的通用物理布局。

互斥来自原子的所有权竞争与完整释放/等待协议，而非单独一个布尔标记。快锁路径只有成功 CAS 的竞争者取得本次权限；已有持有者重入与其他线程竞争走各自分支。膨胀路径中，ObjectMonitor 用原子操作竞争所有者，并处理重入、排队、唤醒等；被唤醒的线程仍须取得所有权才可进入。可核对 [ObjectMonitor 的所有者不变量和进入路径](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/runtime/objectMonitor.cpp)。普通 Java 字段写成 `locked=true` 无法替代这些步骤；锁本身也不承诺 FIFO 公平。

## HotSpot 的“锁升级”：版本和触发条件先于术语

偏向锁、栈锁、轻量锁和 `ObjectMonitor` 是虚拟机的实现策略，不是 JLS 为 synchronized 规定的四段固定流程。口述前先确认 JDK 版本、虚拟机和相关启动选项，再说明在该实现中如何从低竞争快路径进入需要更多协调的路径。

| 限定版本 | 可据此说明的行为 |
|---|---|
| OpenJDK 8u402-b06 HotSpot，启用偏向锁时 | 偏向处理可重偏向或撤销；栈锁路径尝试对象头 CAS，慢路径可膨胀为 ObjectMonitor，wait 也会走膨胀路径 |
| JDK 15 | 偏向锁默认禁用，相关选项被弃用，不能默认仍从偏向阶段开始 |
| JDK 23 | 默认 LockingMode 从 LM_LEGACY 改为 LM_LIGHTWEIGHT；这里的轻量实现不能与旧栈锁布局直接等同 |

第一行可直接核对 [8u402 的 synchronizer.cpp](https://github.com/openjdk/jdk8u/blob/jdk8u402-b06/hotspot/src/share/vm/runtime/synchronizer.cpp)；后两行分别由 [JDK 15 发布说明](https://www.oracle.com/java/technologies/javase/15all-relnotes.html)和 [JDK 23 发布说明](https://www.oracle.com/java/technologies/javase/23-relnote-issues.html)限定。作为更新版本的例子，[OpenJDK 25 GA 的 LightweightSynchronizer](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/runtime/lightweightSynchronizer.cpp)仍有快锁向 monitor 膨胀的具体分支，触发原因还包括锁栈空间等实现条件。因此不能断言“每次竞争都依次经过三个阶段”或“固定自旋若干次后一定升级”；也不能把实现名直接换算成固定延迟、每次都进入内核或线程调度公平性。

## 条件变量:生产者-消费者

光有互斥还不够。考虑一个有界缓冲队列:生产者往里放数据,消费者取走。消费者发现队列空了,该怎么办?

假设生产者也必须先拿到这把锁。消费者发现队列空了还一直持锁等，生产者就没法入队。条件变量让消费者在条件不满足时释放锁并进入等待，等条件可能变化时再回来检查。

以下按 POSIX 条件变量说明。两方用同一把互斥锁保护队列和判断条件。示例在更新状态并解锁后发信号。若需要可预测的调度行为，[POSIX 的通知规则](https://man7.org/linux/man-pages/man3/pthread_cond_broadcast.3p.html)要求通知方持有对应的锁。Java 的 `notify` 则始终要求持有对应的 monitor。

- `wait(cond, mutex)`:**原子地**释放锁并睡眠;被唤醒后重新拿锁返回;
- `signal(cond)`：有等待者时至少唤醒一个，不能据此认定正好一个线程能取到数据。
- `broadcast(cond)`:唤醒所有等待者。

```c
// 消费者
pthread_mutex_lock(&m);
while (queue_is_empty())          // 注意是 while,不是 if
    pthread_cond_wait(&not_empty, &m);
item = dequeue();
pthread_mutex_unlock(&m);
pthread_cond_signal(&not_full);

// 生产者
pthread_mutex_lock(&m);
while (queue_is_full())
    pthread_cond_wait(&not_full, &m);
enqueue(item);
pthread_mutex_unlock(&m);
pthread_cond_signal(&not_empty);
```

两个关键点常被新手忽略:

1. **必须用 `while` 而不是 `if` 重新检查条件**。因为存在"虚假唤醒(spurious wakeup)",也因为被唤醒到真正拿到锁之间,条件可能又被别的线程改变了。
2. `wait` 内部"释放锁 + 睡眠"是原子的,否则会出现"刚判断完条件、还没睡下,信号就来了"的丢失唤醒(lost wakeup)。

> 假设 Agent 的内存队列里只有一个工具任务，消费者 A 被唤醒，还没拿回锁，B 已经把任务取走。A 必须重新检查队列，发现为空就继续等。再换一个条件，B 取走任务后、执行前进程崩溃，重启时只剩一个新的空队列。即使每次加锁和等待都正确，任务也找不回来。
>
> 条件变量和内存队列解决线程间协作。要让任务在故障后还能继续处理，需要可恢复的任务记录、完成确认与重投策略。执行成功却来不及确认，还可能重复投递，副作用也要能去重。可以对照 [RabbitMQ 可靠性指南](https://www.rabbitmq.com/docs/reliability)里的确认与重投条件。

## 基于互斥锁实现读写锁：保护准入状态

先确认题目是否允许条件变量，以及是否要求可重入、超时、读写锁升级和公平。下面选择一个明确的教学合同：**一把 mutex 加一个 condition variable，非重入、写者优先，不支持读转写或取消**。mutex 只保护准入状态，不贯穿整个读操作，因此多个获得逻辑读锁的线程仍可同时读共享数据。

状态为活跃读者数 `readers`、是否有活跃写者 `writer`、等待写者数 `waitingWriters`，初始均为 0/false。每次检查和修改状态都持有同一 mutex；不变量是 `readers≥0`，并且 `writer=true` 时 `readers=0`。`wait(changed,mu)` 必须原子释放 mu 后阻塞，并在返回时重新持有 mu；被唤醒后仍用 while 检查条件。[Python Condition 的官方合同](https://docs.python.org/3.14/library/threading.html#condition-objects)展示了这种锁与等待谓词的配合，下面是语言无关协议伪代码。

```text
read_lock:
  lock(mu)
  while writer or waitingWriters > 0: wait(changed, mu)
  readers += 1
  unlock(mu)

read_unlock:
  lock(mu)
  readers -= 1
  if readers == 0: broadcast(changed)
  unlock(mu)

write_lock:
  lock(mu)
  waitingWriters += 1
  while writer or readers > 0: wait(changed, mu)
  waitingWriters -= 1
  writer = true
  unlock(mu)

write_unlock:
  lock(mu)
  writer = false
  broadcast(changed)
  unlock(mu)
```

读者进入前排除活跃写者，写者进入前排除所有活跃读者和写者；这些检查与登记在同一 mutex 下完成，所以不会同时批准冲突访问。有写者排队后，新读者也等待，避免持续到来的新读者反复抢在该写者之前；这仍不保证写者之间 FIFO，持续写流还可能让读者饥饿。广播只是让等待者重新竞争 mu，不是直接把锁交给某个线程。

不要直接套“第一个读者锁住资源 mutex，最后一个读者替它解锁”：两个读者可能是不同线程，而 [POSIX mutex 的所有者合同](https://man7.org/linux/man-pages/man3/pthread_mutex_lock.3p.html)不允许把跨线程解锁当作通用操作，其后果依类型可能是未定义行为或错误。上面的每次 mu 加解锁都由同一线程配对，逻辑读写权限通过受保护状态协调。

这份协议假定调用方正确配对释放、读操作不修改受保护数据，且 wait 不抛出取消异常。工程实现还需在异常路径释放逻辑锁；若增加中断、超时或取消，等待写者退出时须回滚 `waitingWriters`，并在准入谓词变化时通知等待者，否则新读者可能永久被挡住。若题目真的只准 mutex 而不准任何等待原语，应先说明忙等与阻塞方式的约束，不能暗中把循环重试说成无 CPU 成本的阻塞实现。

## 乐观锁 vs 悲观锁

前面的互斥与读写锁属于先取得访问权限再操作的悲观控制思路。它们不以冲突必然频繁为前提，代价可能包括等待、调度与死锁处理。

**乐观并发控制**不在整个“读取、计算、提交”期间预先持有一把悲观锁，而是在原子条件更新中核对旧版本；条件不满足时重新读取并按业务意图重新计算，或返回冲突。数据库 `UPDATE` 本身仍可能取得锁并等待，不能把乐观协议说成“没有锁”。[MySQL 8.4 的 UPDATE 锁合同](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-locks-set.html)明确区分了语句与访问范围的加锁行为。下面为条件写入的教学示意，未连接数据库执行：

```sql
UPDATE account SET balance = 90, version = version + 1
WHERE id = 1 AND version = 5;   -- 只在版本仍是 5 时才更新成功
-- 受影响行数为 0 → 旧版本条件不成立或目标缺失；重新读取再判断
```

| | 悲观锁 | 乐观锁 |
|---|--------|--------|
| 手段 | 先取得适当锁，再读取、判断和修改 | 原子条件更新核对版本/CAS |
| 主要成本 | 持锁、等待、调度与死锁处理 | 重新计算、冲突重试；底层条件更新仍可能等待 |
| 选择依据 | 临界区长度、冲突率、可重试性与业务不变量 | 同样按真实访问模式与负载测量 |

读多写少可以让读写锁、不可变快照或版本控制成为候选，但读写比例不能单独决定哪种最快。对只有一个计数器的更新与需要维护多个字段不变量的更新，也应分别选择协议。更完整的数据库边界见[事务与锁](../../backend/database/db-transaction-lock.md)。

## CAS、原子操作与 ABA 问题

**CAS（Compare-And-Swap）** 是一种原子条件更新，常由硬件比较交换能力支持；不同 API 和架构的实现可以不同。数据库版本号等乐观并发协议也不等于必须直接使用某条 CPU 指令。其抽象语义为：

```
CAS(addr, expected, new):
    if *addr == expected:
        *addr = new; return true
    else:
        return false
```

“比较并交换”作为一个不可分割的整体执行，是构建原子更新和某些无锁算法的基础之一；仅使用 CAS 不足以证明整个算法无锁、公平或没有重试饥饿。开头的计数器可采用下面的抽象循环，其中 `count` 必须是原子对象，读取也按原子操作处理。下列是伪代码，实际使用相应语言的原子 API，并处理数值范围。

```c
int old;
do {
    old = count;
} while (!CAS(&count, old, old + 1));   // 失败就重试
```

**ABA 问题**发生在算法需要知道中间是否变过，而 CAS 只比较当前值时。线程 1 读到 A，线程 2 把它从 A 改到 B 再改回 A。线程 1 仍可能比较成功。如果 A 是复用的栈顶地址，原先记下的后继关系可能已经失效。

一种办法是原子地比较“引用和版本戳”这一对值。若相关更新都改变版本戳，`(A,1) → (B,2) → (A,3)` 就能拒绝拿着 `(A,1)` 的旧操作。Java 的 `AtomicStampedReference` 支持这种比较，版本戳由调用方提供。戳值复用或绕回仍要考虑，手动管理内存时还须另外保证节点在使用期间有效。

## 死锁与加锁顺序

多把锁一起用时,容易出现**死锁**:线程 A 持有锁 1 等锁 2,线程 B 持有锁 2 等锁 1,互相死等。死锁需同时满足四个条件(Coffman 条件):

- **互斥**:资源不可共享;
- **持有并等待**:拿着一个还要另一个;
- **不可剥夺**:不能强抢别人的锁;
- **循环等待**:形成等待环。

```mermaid
graph LR
    A[线程 A<br/>持有锁1] -->|等待锁2| L2[锁2]
    B[线程 B<br/>持有锁2] -->|等待锁1| L1[锁1]
    L1 -.持有.-> A
    L2 -.持有.-> B
```

破坏任一条件即可避免。工程上最实用的是破坏"循环等待":**给所有锁规定一个全局顺序,所有线程都按同一顺序加锁。** 比如永远先锁编号小的账户再锁编号大的,转账双向都成立,环就不会形成。其他手段还有:用带超时的 `tryLock` 失败即回退、尽量减少持锁范围、用单把粗粒度锁替代多把细粒度锁。

## 何时用哪种:决策清单

| 需求 | 推荐 |
|------|------|
| 简单临界区互斥 | 互斥锁 |
| 临界区极短、多核、内核态 | 自旋锁 |
| 读多写少的共享结构 | 评估读写锁或不可变快照，比较同步开销和写者等待 |
| 限制并发数量 / 资源池 | 计数信号量 |
| 线程间等待某个条件成立 | 条件变量 + 互斥锁 |
| 单个计数器/标志位自增 | 原子操作(CAS) |
| 可重新读取并计算的数据更新 | 评估版本条件更新，限制重试并验证完整不变量 |
| 冲突较多或需锁定后多步判断 | 评估悲观控制或单写者方案，实测持锁与排队成本 |

一个递进的思路：先用线程本地存储、不可变数据或消息传递减少共享写；必须共享时，按单字段还是多字段不变量选择原子操作或一致性协议，再结合访问模式与实测选择锁，控制粒度与加锁顺序。仅把各字段改成原子变量，不会自动保护跨字段的不变量。

## Agent 并发写共享状态如何保证正确

回到 Agent 工程。一个典型场景:一次用户请求触发了多个并行的子 Agent 或工具调用,它们都要更新同一份会话状态——累加 token 消耗、扣减调用配额、向会话记忆追加内容。这正是多写者竞态。常见的正确做法:

- **计数与配额**：原子自减能保证每次减一，却不检查下限。初值 1，连减两次仍能到 −1。用 [Java 的 AtomicLong](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/atomic/AtomicLong.html) 做有下限的扣减时，先读取并判断余量大于 0，再用 `compareAndSet` 按旧值扣减，失败就重新读和判断。数据库里可以用 `UPDATE quota SET n = n - 1 WHERE id = ? AND n > 0`，按唯一 ID 命中，检查更新一行并成功提交后才算占到名额。
- **会话记忆追加**：追加到队列可用线程安全队列；更新结构化对象可评估版本条件写入，冲突后重新读取、计算并有界重试。对话更新是否冲突少要按真实并发观察，不能仅凭业务名称假定。
- **分布式多实例**：每个进程各有一把锁，仍会争用同一份外部状态。可以让各实例都走同一个条件更新，或把同一对象的更新交给同一分区的单个写入者。使用分布式锁时，还要处理租约失效后的迟到写入。
- **减少共享写**：各子 Agent 在独立上下文里计算，由一个步骤合并，能避免同时改这份内存。若合并过程还会重试或与其他请求一起写库，仍要防止结果重复或覆盖新版本。

同步的本质不是"加锁",而是**管理共享可变状态的访问顺序**。理解了竞态从何而来,你才能在锁、信号量、条件变量、原子操作之间做出恰当的取舍——无论是在操作系统内核里,还是在一个高并发的 Agent 服务里。

## Java 线程状态与操作系统状态分开

[Java 21 Thread.State](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.State.html)给出六种 JVM 状态：NEW 尚未启动；RUNNABLE 在 JVM 中可执行；BLOCKED 等待进入 monitor；WAITING 无限期等待某动作；TIMED_WAITING 有期限等待；TERMINATED 已结束。RUNNABLE 不能直接等同于操作系统此刻正在 CPU 上运行。

`Object.wait()` 在满足持锁条件后释放对应 monitor 并等待通知，返回前还须重新取得它；`sleep` 不因为睡眠而释放已持有 monitor。等 synchronized 锁通常表现为 BLOCKED，park 等机制可能是 WAITING，不能只凭“线程没往下走”猜锁类型。状态采样是一时快照，结合线程栈、持锁者、资源等待与时间序列判断。

排查时问线程在等哪项条件、谁负责满足、是否有期限与取消，再选择同步协议。业务状态与线程状态也不同：一个任务排队不意味着某个线程必然 WAITING。

## 三个线程按顺序打印，不变量先于唤醒

教学合同是三个线程分别打印 `1/4/7`、`2/5/8`、`3/6/9`，共享变量 `next` 从1开始。在同一 monitor 下维护不变量：只有编号等于 `(next-1) mod 3` 的线程可以打印当前值；打印和递增也在该临界区完成。不是靠 sleep 猜调度时机。

```text
每个线程 i，i 为0、1、2：
  持有同一 monitor
  while 未取消 且 next <= 9 且 (next-1) mod 3 != i:
      wait，并在重新取得 monitor 后重检条件
  若已取消或 next > 9：通知等待者并退出
  打印 next，next 加1，notifyAll，释放 monitor
  重复
```

这段是协议伪代码，不是已编译的 Java 实现。最终一次递增后仍须通知，防止其他线程永远等在旧条件上；中断时按合同设置共享取消状态并唤醒其他等待者，不能只让一个负责某个余数的线程退出、留下另两者等待永远不会产生的值。安全性来自受锁保护的不变量，进展还依赖可运行线程最终得到调度；`notifyAll` 不保证公平。


## Java 有界栈：monitor 与条件重检


下面是独立教学审查合同，不是原帖代码的还原。共享栈、容量与关闭标记由同一个 monitor 保护：push 在满且未关闭时用 `while` 等待，pop 在空且未关闭时等待；被唤醒并重新取得 monitor 后再次检查谓词。栈使用 LIFO，不能把它悄悄换成 FIFO 队列。

[Java SE 25 Object API](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html#wait(long,int))规定 `wait`、`notify` 与 `notifyAll` 必须持有相应对象的 monitor。`wait` 释放该对象上的锁，不释放仍持有的其他对象锁；`notify` 不解锁，也不保证选择哪个等待者。通知不代表条件已成立，虚假唤醒和其他线程先改变状态都要求重检谓词。

多生产者与消费者共用一个 wait set 时，`notify` 可能唤醒条件仍不满足的一类等待者。可先使用 `notifyAll` 配合条件循环保证所有等待者有机会重新检查；它不会保证调度公平，也不能补救漏发通知或错误谓词。

中断会在恢复 monitor 后抛出 `InterruptedException`，并清除中断状态。应明确向上传播，还是按上层取消合同恢复标记并退出，不能吞掉异常继续无限等待。关闭时在持锁下改变标记并通知等待者，再说明空且已关闭时的返回或异常、是否允许排空已有元素。这里只给审查机制，没有交付或运行 Java 栈实现。

口述时可说：“用同一 monitor 保护栈与状态，等待时释放对应锁，唤醒后重新持锁检查谓词。通知不解锁也不承诺公平；关闭和中断必须进入同一生命周期合同。”

以下是教学模拟追问：

- **把 while 换成 if，只有两个线程就安全吗？** 不能据线程数量排除虚假唤醒；重检谓词是等待协议的一部分。
- **notifyAll 后所有线程都会依次完成操作吗？** 不保证；它们仍竞争 monitor、重新判断条件，关闭、调度与取消还会影响进展。

## 可重入：同一线程再进入，不等于新的线程继承锁

可重入锁允许当前持有线程再次取得同一把锁。概念上需要记录持有者和重入次数：同一线程再进入时计数增加，每次解锁对应减少，归零后才允许其他线程取得锁。裸写一个计数器并不是线程安全实现，还需要原子状态变化、等待与唤醒机制。

[Java 21 ReentrantLock 合同](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html)明确了同线程重复获取、持有计数和归零释放的行为。每一层成功加锁都应在对应的异常安全路径中释放；非持有者不能替它解锁。委派给另一个线程的工作不会因为来自持锁者就自动变成“重入”。

可重入解决的是同一线程嵌套调用时的再次获取，不保证公平，也不能消除两把锁的相反顺序、长临界区或跨服务死锁。描述实现时要分别说明持有者身份、重入计数、等待策略和故障边界，不能把租约式分布式锁与进程内线程锁混为一谈。

## 练一练

### 高频考点题 1：count++ 的问题

Java 普通共享 int 初值为 100，两个线程各无同步执行一次 `count++`，两者结束后得到 101。可能的直接原因是？

- A. CPU 计算出错
- B. 整数溢出
- C. 读改写三步交错丢更新
- D. 编译器把这行代码优化掉了

**答案：C。** 需要用锁或原子操作保护。

### 高频考点题 2：临界区

临界区最基本的要求是？

- A. 同一时刻最多一个线程
- B. 代码越长越好
- C. 必须放在主线程里串行执行
- D. 不能访问任何变量

**答案：A。** 无死锁、无饥饿还需要协议和调度条件的配合。

### 高频考点题 3：条件变量

条件变量被唤醒后，为什么要在循环里重新检查条件？

- A. 为了消耗 CPU
- B. 没有必要，唤醒就说明条件成立
- C. 因为 wait 在等待期间不会释放持有的锁
- D. 虚假唤醒或条件已变

**答案：D。** 标准写法是 `while (!cond) wait(...)`。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [字节 AI 应用一、二面：MySQL、Redis 与编程基础](../../../interview/bytedance/base/bytedance-base-36.md)
- [美团小象超市后端一面：写时复制、并发与消息](../../../interview/meituan/base/meituan-base-1.md)
- [字节 Agent 开发一面：RAG、AI Coding 与高并发系统（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-14.md)
- [腾讯云智二面：Spring、Java 内存模型与 IO 多路复用](../../../interview/tencent/ai/tencent-ai-32.md)
- [腾讯混元后台一面：Java 并发、限流与 Agent 工程](../../../interview/tencent/ai/tencent-ai-28.md)
- [快手春招多轮面经：信号量、Top-K 与实验分流](../../../interview/kuaishou/ai/kuaishou-ai-13.md)
- [腾讯混元 AI 后台开发暑期实习一面：数据安全、OpenClaw 与并发手写](../../../interview/tencent/ai/tencent-ai-27.md)
- [滴滴 AI 应用与 Java 后端二面：硬编码规则、AI Coding 把关与并发安全](../../../interview/didi/ai/didi-ai-2.md)
- [字节音视频一面：一致性哈希、并发与 MySQL](../../../interview/bytedance/base/bytedance-base-89.md)
- [字节全栈与测试：JVM、并发与 SQL 排查](../../../interview/bytedance/base/bytedance-base-56.md)
- [阿里云 AI 应用一面：并发审查、RAG 评估与海量商品](../../../interview/alibaba/ai/alibaba-ai-16.md)
- [美团后端暑期一面：RAG 消融、工具调用与并发一致性](../../../interview/meituan/ai/meituan-ai-2.md)
- [字节 TikTok 后端一面：双 Agent 追问、MySQL 与互斥锁](../../../interview/bytedance/base/bytedance-base-85.md)
- [快手效果营销实习一面：意图路由、模型容错与业务校验](../../../interview/kuaishou/ai/kuaishou-ai-18.md)
- [淘天 Agent 开发面经：异步任务、多智能体与检索](../../../interview/alibaba/ai/alibaba-ai-40.md)
- [淘天 AI 应用研发实习：后端基础、Transformer 与训练](../../../interview/alibaba/ai/alibaba-ai-32.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
<!-- interview-source-history:end -->

## 参考资料

- [JLS 21：实例同步、静态同步与对象 monitor](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.1)
- [Java SE 21：Class 对象表示的类型与 VM 创建机制](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html)
- [OpenJDK 25 GA：markWord 的锁位及不同锁模式布局](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/oops/markWord.hpp)
- [OpenJDK 25 GA：LockStack 的线程侧对象记录](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/runtime/lockStack.hpp)
- [OpenJDK 25 GA：ObjectMonitor 所有权与竞争协议](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/runtime/objectMonitor.cpp)
- [POSIX pthread_mutex_lock](https://pubs.opengroup.org/onlinepubs/9799919799/functions/pthread_mutex_lock.html)
- [MySQL 8.4：条件 UPDATE 的锁与访问范围](https://docs.oracle.com/cd/E17952_01/mysql-8.4-en/innodb-locks-set.html)（2026-11-17 核验）
- [Java SE 25：ReentrantReadWriteLock 的公平性与使用条件](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/ReentrantReadWriteLock.html)（2026-11-17 核验）
- [POSIX Programmer's Manual：mutex 所有者与非所有者解锁的类型差异](https://man7.org/linux/man-pages/man3/pthread_mutex_lock.3p.html)
- [Python 3.14：Condition 与锁、等待谓词](https://docs.python.org/3.14/library/threading.html#condition-objects)
- [JLS 25：monitor、synchronized 与 happens-before](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html)
- [OpenJDK 8u402-b06 HotSpot：synchronizer.cpp](https://github.com/openjdk/jdk8u/blob/jdk8u402-b06/hotspot/src/share/vm/runtime/synchronizer.cpp)
- [JDK 15 发布说明：默认禁用偏向锁](https://www.oracle.com/java/technologies/javase/15all-relnotes.html)
- [JDK 23 发布说明：默认启用新的轻量锁机制](https://www.oracle.com/java/technologies/javase/23-relnote-issues.html)
- [OpenJDK 25 GA HotSpot：LightweightSynchronizer](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/runtime/lightweightSynchronizer.cpp)
- [POSIX sem_wait](https://pubs.opengroup.org/onlinepubs/9799919799/functions/sem_wait.html)
- [Java SE 25 Object：wait / notify / notifyAll](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html)（2026-10-20 北京时间核验）
- [JLS 21：同步顺序与 happens-before](https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html#jls-17.4.4)
- [JLS 21：后置自增语义](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.14.2)
- [Java SE 25 AbstractQueuedSynchronizer：原子状态与等待协议](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html)
- [Java SE 25 Semaphore：二元用法与无所有者语义](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/Semaphore.html)（2026-10-29 核验）

- [Go sync：Mutex、RWMutex 与 TryLock API](https://pkg.go.dev/sync)（2026-12-10 核验）
- [Python concurrent.futures：等待与结果](https://docs.python.org/3/library/concurrent.futures.html)（相关小节核验于 2026-12-15）。
- [Go sync：WaitGroup](https://pkg.go.dev/sync#WaitGroup)（相关小节核验于 2026-12-15）。
