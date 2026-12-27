父进程打开文件，子进程读走第一个字节。父进程接着读，拿到的可能是第二个字节。两个进程明明各有自己的地址空间，为什么读文件的位置会一起变？看图时先分清私有内存和共享资源。

![可逐步播放。进程 A 和进程 B 各有独立的虚拟地址空间；进程 A 里的两个内核线程各有执行状态、共享堆和全局数据，由内核调度；放大线程 A1 看到单线程事件循环一次运行一个任务，任务等待 IO 时让出；两个进程要访问文件、数据库或共享内存等显式共享资源时，按协议访问，有冲突时同步](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/process-thread-coroutine-boundaries-anim-v2.dark.png)
*图：先看边界：地址空间属于进程，线程由内核调度并共享进程内的堆；左下只放大线程 A1 的单线程事件循环，不代表所有协程运行时都只能单线程。图为机制示意，不包含调度耗时或容量实测。*

## 进程、线程与协程有什么区别?

设想浏览器、编辑器和音乐程序分别运行在不同进程中，一个程序的普通内存错误通常不会直接改写另一个进程的私有内存；但共享文件、数据库或系统资源仍可能传播影响。编辑器内部的响应输入、自动保存等工作又可以由不同线程完成。再往上，网络程序可用协程在等待 IO 时切换任务。这三个概念分别回答资源与地址空间、可调度执行流，以及语言运行时怎样组织任务的问题。

下文的进程和线程以常见 Linux/POSIX 模型为基准；协程先用 Python 3.13 `asyncio` 的单线程事件循环解释，再说明多线程运行时的差别。并发是任务交错推进，并行是同一时刻在不同执行资源上工作，二者不能混称。

读到文件描述符时，留意每个进程的表里装了什么，以及两个表项能否指向同一个对象。

## 一、进程:资源分配的基本单位

进程承载运行中的程序及其资源。在这里把它看作**资源分配的基本单位**。

一个普通进程通常有这些资源。

- **通常独立的虚拟地址空间**：代码、数据、堆和栈在进程自己的映射中；可用范围取决于架构、内核与配置，不从“64 位”直接推出固定容量。
- **文件描述符表**：文件描述符（fd）是表中的一个编号。打开普通文件时，表项指向内核的[打开文件描述（open file description）](https://man7.org/linux/man-pages/man2/open.2.html)，当前文件偏移量记在这个对象里。
- **其他进程状态**：信号处理设置、当前工作目录、环境变量等。

两个进程中的同一个虚拟地址不自动代表同一份对象；对各自的私有映射，可以指向不同物理页。内存管理单元（MMU）与操作系统维护这种映射与访问权限。但显式共享映射、共享库等也可能让进程访问同一物理页，因此不能说两个进程的物理内存始终完全不同。Linux 的 `fork` 也可先让父子进程的私有映射指向同一物理页，在需要写入时才分开，这叫写时复制。下图只画映射到不同物理页的一种情况。

```mermaid
graph TB
    subgraph "进程 A"
        VA["虚拟地址 0x1000"]
    end
    subgraph "进程 B"
        VB["虚拟地址 0x1000"]
    end
    VA -->|页表 A| PA["物理页 0x8000"]
    VB -->|页表 B| PB["物理页 0xC000"]
```

地址空间隔离有利于限制普通内存破坏的影响，但它不是完整的故障隔离协议。进程仍可能改坏共享文件、占满公共资源或写错数据库；浏览器也可能按站点、子框架等策略安排进程，不能把“每个标签页一个进程”当成普遍固定实现。

进程交换数据需要明确通信机制，如管道、消息队列、共享内存或 socket。代价取决于复制、序列化、系统调用与同步；共享内存建立映射后不要求每次读写都陷入内核，但仍须处理并发和生命周期。

### 从一条命令到运行中的进程

“进程拥有资源”还没有回答程序怎样启动。以 Linux/POSIX 上的普通外部命令为例，shell 先解析命令、准备参数与重定向，再通过创建进程和装入程序的机制启动它。经典路径是 `fork()` 创建子进程、子进程再调用 `execve()`；真实 shell 也可能采用 `posix_spawn` 或优化路径，不能断言每条命令必定先 fork。[posix_spawn 接口](https://man7.org/linux/man-pages/man3/posix_spawn.3.html)提供创建子进程并执行指定文件的合同。

`fork()` 返回后，父子进程有不同 PID，子进程从调用返回处继续；Linux 通常用写时复制管理私有内存页，而非立刻把所有物理页完整复制一遍。`execve()` 则**替换调用进程的程序映像，不创建另一个 PID**；成功时不返回原调用点，原程序的代码、数据与栈被新映像替换。默认保留的描述符仍可用，标了 `FD_CLOEXEC` 的描述符在成功执行 `execve()` 时关闭。[Linux fork](https://man7.org/linux/man-pages/man2/fork.2.html)、[Linux execve](https://man7.org/linux/man-pages/man2/execve.2.html)

![shell 通过 fork 创建具有新 PID 的子进程，子进程 execve 装入 Python 后保持 PID，由解释器在该进程内执行脚本；父 shell 可等待退出](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/os-process-thread-launch-exec-v1.dark.png)
*图：父进程是 100，子进程从 shell 映像换成 Python 映像后仍是 101。这里画的是经典路径。*

回到开头。文件内容是 `ABC`，父进程先 `open` 再 `fork`。父子各有一张表，但继承的表项指向同一个打开文件描述。子进程先用 `read` 读 1 字节得到 `A`，偏移从 0 变成 1。父进程等它读完再读 1 字节，就得到 `B`。只改一处，让子进程重新 `open` 同一路径并用新 fd 读，父进程会读到 `A`。若用 [`dup`](https://man7.org/linux/man-pages/man2/dup.2.html) 复制原 fd，仍然共享偏移。这里用普通文件和顺序系统调用，排除了用户态缓冲与并发读的影响。

装入映像也不等于程序立即独占 CPU。内核建立相应执行环境、把可运行执行流交给调度；用户态启动代码和必要的动态链接器完成启动工作后进入程序入口。运行中线程可能计算、因 I/O 等待阻塞，再在条件满足后被唤醒；程序最终退出，父进程可用[等待接口](https://man7.org/linux/man-pages/man2/wait.2.html)取得退出状态。装载和运行也不意味着全部代码页已一次性驻留物理内存。[execve 的解释器与动态链接说明](https://man7.org/linux/man-pages/man2/execve.2.html)

### Python 解释器、JVM 与业务代码是什么关系

执行 `python3 app.py` 时，操作系统装入的是解释器可执行程序；解释器在该进程内读取、解析并执行脚本。**脚本不是天然再对应一个独立进程**，CPU 最终执行解释器和本地库等机器指令，而不是由内核直接理解 Python 语法。这里按 CPython 3.13 的命令行合同说明；嵌入式解释器、其他 Python 实现，以及程序主动启动子进程的情形另论。[CPython 3.13 命令行](https://docs.python.org/3.13/using/cmdline.html)

类似地，普通 `java Main` 启动方式由 Java 启动器启动 JVM、加载指定类并调用入口方法；业务字节码在同一 JVM 进程中执行，不是“Java 程序一个进程、JVM 再一个进程”。解释执行、JIT 编译和 GC 是运行时内部机制，具体策略依实现；它们不能替代对进程创建、装载与调度的回答。[JDK 25 java 启动器说明](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html)给出了这种启动方式；JVM 数据区与类加载可继续阅读 [JVM 内存、类加载与 OOM 定位](../../backend/java/java-runtime-memory.md)。

若被要求设计一种语言的运行机制，可以先明确由宿主进程装入解释器或虚拟机，再划分代码读取、运行时状态、执行、系统调用与退出清理职责。它是教学设计思路，不能当成某个候选人的实际实现；也不需要先虚构两个进程来区分运行时和业务代码。

## 二、线程:CPU 调度的基本单位

[POSIX 线程通用概念](https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap02.html#tag_02_09) 区分进程内共享的环境和每条线程各自的状态。编辑器既可以用两个线程分别处理输入和自动保存，也可以在一个线程里交替推进这两个任务。任务数并不能告诉你用了几条线程。

在常见 Linux 线程模型里，[内核调度](https://man7.org/linux/man-pages/man7/sched.7.html)从可运行线程中选择接下来执行谁。同一进程内的线程共享堆、全局数据和文件描述符表。一个线程关闭表里的某个 fd，另一个线程就不能指望这个编号还指向原文件。每个线程有自己的栈和寄存器状态（含程序计数器），才能从上次停下的位置继续。栈各自使用，但仍在同一地址空间内。


```mermaid
graph TB
    subgraph "进程"
        H["共享:堆 / 全局数据 / 文件描述符 / 代码段"]
        subgraph "线程 1"
            S1["独立:栈 + 寄存器/PC"]
        end
        subgraph "线程 2"
            S2["独立:栈 + 寄存器/PC"]
        end
    end
```

"共享地址空间"是线程的核心优势,也是它最大的陷阱:

- **优势**：线程可以直接访问同一地址空间的数据，减少某些复制或序列化；内存访问、缓存一致性及同步仍有成本。
- **陷阱**：假设计数器初值是 0，读、写各自原子，但“读出、加一、写回”没有合成一次原子操作。两个线程都先读到 0，再各写回 1，最终只加了一次。这是丢失更新。可用锁保护整次更新，或直接做原子加一。若改成 C++ 中两个线程对同一个普通整数做未同步的 `count++`，按 [C++20 数据竞争规则](https://timsong-cpp.github.io/cppwp/n4861/intro.races)会出现未定义行为，不能只列出 1 和 2 两种结果。

## 三、上下文切换:进程 vs 线程的成本差异

当CPU从一个内核执行流切换到另一个时，需要保存与加载执行状态，这叫**上下文切换**。是否跨进程，以及工作集和运行队列状态，都会改变成本。

**同进程的内核线程切换**需要保存与恢复执行状态，还涉及调度、缓存和运行队列。它通常不需要换到另一进程的地址空间，但不能将成本简化成“只换几个寄存器”。

**跨进程执行流切换**还可能切换地址空间上下文，并改变地址转换和数据缓存的工作集。TLB 用于缓存地址转换，但不同架构与内核的保留、失效方式不同，不能一概说每次都清空它。

因此“线程较轻”应理解为某些资源共享和切换路径较少，而不是固定性能结论。比较时要在相同任务、数据、核数和负载下测量通信、同步、调度及尾延迟，不能给一个通用耗时倍数。

内核调度的是可运行执行流；时间片、阻塞、唤醒等都可能触发调度。用户态运行时还可以在自己的任务间切换，二者是不同层次，不能将每次语言任务切换都算成一次内核线程切换。

## 四、协程:用户态的轻量执行单元

**协程是语言或库的可挂起执行抽象，调度由相应运行时组织。**先以 Python 3.13 `asyncio` 为例：同一个事件循环每次运行一个 Task；Task 等待未完成的 Future 时可挂起，循环继续执行其他任务、回调或 IO。[Task 文档](https://docs.python.org/3.13/library/asyncio-task.html#task-object)明确限定了这个单循环的协作调度模型。

例如 A 在同一事件循环中把 B 排进就绪队列，随后 `await f`。在 CPython 3.13 默认任务工厂下，若 `f` 是已完成的 `asyncio.Future`，A 能直接拿到结果，B 还没运行。若 `f` 要等 B 来完成，A 就得先挂起。长计算或同步阻塞会拖住整个循环。其他运行时有不同策略，例如 [Go FAQ](https://go.dev/doc/faq#goroutines) 说明 goroutine 会复用一组系统线程，[Go 1.14 发布说明](https://go.dev/doc/go1.14)还列出了异步抢占的平台条件。

```mermaid
sequenceDiagram
    participant EL as 事件循环(用户态)
    participant C1 as 协程 A
    participant C2 as 协程 B
    C1->>C1: 执行计算
    C1->>EL: await 网络请求(主动让出)
    EL->>C2: 切换到 B(无需进内核)
    C2->>C2: 执行计算
    C2->>EL: await(让出)
    Note over EL: 网络数据就绪
    EL->>C1: 恢复 A,继续执行
```

图中“无需进内核”指任务 A 挂起后，运行时可以在同一线程内转去执行已就绪的 B。等待网络就绪仍可能调用内核，线程本身也可能被抢占。协程是否有独立栈、栈怎样分配以及能承载多少任务都依实现而异；每个任务保存的大对象和外部连接仍可能成为容量瓶颈，不给固定纳秒数或数量上限。

**同一个内核线程同一时刻只运行一个任务，不等于所有协程都不能并行。**多个运行线程可以在多核上并行执行可并行的工作，仍受语言锁、任务依赖与运行时限制。异步调用也不自动消除竞态：即使只有一个事件循环，任务在检查条件后挂起，另一个任务也可能改变该条件，因此跨等待点的共享状态仍需协议。

### 用 C++ 实现协程时，语言机制与调度器分别做什么

先确认所说的是 C++20 标准协程，还是需要独立栈、保存寄存器的库级协程。下文仅以 **C++20 无栈协程**作教学实例：编译器为跨挂起点保留的参数、局部对象及 promise 等状态建立协程状态；不应把每个协程理解为独占一个线程或一整条独立调用栈。状态存储可能需要分配，也可能在标准允许的条件下省略该分配。[C++20 N4861：协程定义与状态](https://timsong-cpp.github.io/cppwp/n4861/dcl.fct.def.coroutine)

实现思路可以沿四项责任展开：返回类型的 `promise_type` 定义结果、异常及初始/最终挂起行为；awaiter 的 `await_ready`、`await_suspend`、`await_resume` 决定等待协议；`coroutine_handle` 用于引用并在合法状态下恢复或销毁协程；事件循环或其他执行器再决定谁在何时、哪个线程上恢复它。`co_await` 并不保证一定挂起，标准语言机制也没有替应用提供完整的 I/O 事件循环、线程池或 Go GMP 调度器。[C++20 N4861：await 协议](https://timsong-cpp.github.io/cppwp/n4861/expr.await)

例如，一个自定义 I/O awaiter 可以在等待时登记恢复句柄，I/O 就绪后由执行器安排恢复；这是应用/库的设计，不能只添加 `co_await` 就宣称普通阻塞调用变成非阻塞。还要明确句柄和状态的所有者、引用对象是否跨挂起点仍存活，以及取消、异常、完成和销毁如何衔接；恢复已完成的协程、并发无保护地恢复同一个协程，或访问已销毁状态都可能违反调用前提。若面试问的是手写有栈协程，应另讲栈、寄存器保存与平台 ABI，不能拿 C++20 的编译器转换或 Go GMP 概念直接代替。

### 协程太多时，先区分等待与就绪积压

大量协程等待 I/O 时，先控制任务状态内存、连接、定时器和在途请求；大量协程已经就绪时，再看 CPU 饱和、单次执行过长与运行队列等待。对自己实现的协作调度器，可以把有界就绪队列、轮转/分级队列与避免饥饿作为候选设计；多个工作线程负载不均时再评估工作窃取，窃取本身不保证严格公平。这里是基于负载与约束的工程取舍，不是 C++20 规定的唯一调度算法。

“时间片”还要说清由谁执行。协作式 C++20 协程没有因为时间到了就自动在任意指令处挂起：长计算需要拆分并在合适位置交还执行权，或放到受控的工作线程；阻塞调用也会占住所在线程。结合队列长度、等待分布、CPU、内存和下游容量测量，再设置背压、超时与取消。Go 运行时的抢占、P 与工作窃取属于另一套具体实现，可另读 [Go GMP 调度](../../backend/runtime/go-gmp-scheduling.md)，不把作者提及 GMP 当成 C++ 标准协程的答案。

### Go、Java、C++ 怎么在同一层次比较

先比较执行单元，再比较运行时调度与同步；不能用一种语言的协程，对比另一种语言的整套并发库。

| 范围 | 执行与调度边界 |
|---|---|
| Go goroutine | 运行时把 goroutine 复用到一组 OS 线程；更细的 G/M/P 关系见 [Go GMP 调度](../../backend/runtime/go-gmp-scheduling.md) |
| Java 平台线程 | 按 Java 25 Thread API，通常与受 OS 调度的内核线程一对一映射；线程池则在这些执行资源上接纳、排队和调度任务 |
| Java 虚拟线程 | Java 运行时调度的用户态线程，通常借助一组平台线程作 carrier；适合大量等待型任务，不会增加 CPU 核数或自动提供共享状态安全 |
| C++ 线程与 C++20 协程 | `std::thread` 管理一个执行线程的表示与生命周期；标准协程另提供挂起/恢复机制，何时在哪恢复由相应库或执行器组织，不能默认有 Go 式调度器 |

Go 的线程复用见 [Go FAQ](https://go.dev/doc/faq#goroutines)；Java 的平台/虚拟线程区分见 [Java 25 Thread](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html)；C++ 的线程对象合同见 [C++20 N4861 thread](https://timsong-cpp.github.io/cppwp/n4861/thread.thread.class)，协程边界则是前述 await 协议。它们共同要求明确任务何时完成、失败怎样传播、共享数据怎样同步；调度器本身不能替代这些协议。Java 的容量管理与内存同步分别继续阅读 [Java 线程池](../../backend/java/java-thread-pool.md)与[线程同步](os-thread-sync.md)，不要用线程池参数代替 happens-before 的解释。

## 五、三者对比

| 维度 | 进程 | 线程 | 协程 |
| --- | --- | --- | --- |
| 本质定位 | 资源分配的基本单位 | CPU 调度的基本单位 | 用户态的轻量执行单元 |
| 地址空间 | 通常私有映射；也可显式共享 | 进程内共享 | 依所在进程与运行时作用域，不提供普通内存隔离边界 |
| 调度者 | 操作系统内核 | 操作系统内核 | 用户态运行时 / 事件循环 |
| 调度方式 | 所属内核执行流受系统调度 | 内核调度 | 依运行时；本例事件循环采用协作调度 |
| 切换成本 | 可能含地址空间切换，需实测 | 调度、工作集与同步成本需实测 | 任务切换及运行时成本，不能承诺固定倍数 |
| 是否真并行 | 多核与负载允许时可以 | 多核与运行时允许时可以 | 单线程内不并行；多线程运行时可能并行 |
| 通信方式 | IPC或显式共享内存，仍需同步 | 共享内存与同步 | 按任务作用域共享；跨等待点也可能竞态 |
| 隔离/容错 | 私有地址空间提供一层隔离，共享外部资源另行处理 | 内存破坏可能影响同进程其他线程，普通任务异常依运行时处理 | 依异常传播、取消与调度协议 |
| 容量限制 | 内存、句柄、系统配置与工作负载 | 栈、调度、内存及运行时限制 | 任务状态、队列、连接与运行时限制 |

## 六、各自的适用场景

理解了机制,选型就有了依据:

- **多进程**：需要更明确的地址空间和故障边界，且能承担通信与状态同步时优先评估。对启用GIL的常规CPython构建，多进程可支持CPU密集Python代码利用多核；释放GIL的原生扩展及其他构建另论。[CPython3.13 free-threading文档](https://docs.python.org/3.13/howto/free-threading-python.html)已说明可选的实验性无GIL构建，不能把GIL限制说成所有Python版本的永久规则。
- **多线程**：需要共享大量数据、运行时允许并行计算时，可以用线程分工处理图像、排序等任务。若主要等待阻塞式 I/O，也可以用有界线程池。两种情况都要算同步和排队的成本。
- **协程 / 异步 IO**：大量任务等待IO、依赖有非阻塞接口时值得评估。还要限制并发、队列和下游连接，并处理超时与取消；它不是所有IO密集负载的通用最优解。

## 七、为什么高并发 IO 更适合协程 / 异步 IO

这是最值得讲透的"为什么"。

设想一个服务要同时处理一万个请求,每个请求都要去查一次远程数据库,网络往返要 50 毫秒。

若采用“一请求一条内核线程”的阻塞模型，等待时该线程仍保留栈等资源。仅作计算示意：若每条线程配置1MiB虚拟栈预留，一万条约预留9.8GiB虚拟地址空间，但这不是已驻留物理内存，也不是所有运行时的默认值。线程池可以限制数量，却会把多出的请求放入队列；因此要比较线程、队列和下游连接的整体容量，而不是只数并发请求。

单线程事件循环可在任务等待非阻塞IO时执行其他就绪任务，由IO就绪通知唤回等待者，减少一请求一内核线程的资源需求。但同步驱动、CPU工作或下游串行限制仍会阻塞关键路径；对具体并发规模和尾延迟必须实测，不能仅凭使用了`await`就宣称没有调度成本。

要点是把可重叠的等待组织为并发，同时保留可控的任务数量、超时与取消。异步没有消除操作系统IO或调度开销，只改变了应用怎样利用等待时间。

> 对Agent工具调用，可将确实独立且已获准的IO并发执行；有数据依赖的调用仍等待前置结果。理想无排队情况下，独立调用的等待可重叠，但服务限流、连接池、CPU处理和结果合并都会增加总时长。`asyncio.gather`等接口不是权限、背压或故障处理协议，仍需按实际API处理异常、取消与重试。

## 小结

- **进程**提供地址空间和资源边界；共享外部状态仍需通信、同步与故障协议。
- **内核线程**是系统调度的执行流；进程内共享地址空间，每条线程保留自己的执行状态。
- **协程任务**由语言运行时组织；单线程事件循环可重叠IO等待，多线程运行时的并行性和调度机制须单独说明。

选择依据是故障与共享边界、CPU/IO结构、运行时能力，以及受控负载下的测量。单线程不等于没有逻辑竞态，多协程也不等于多核并行；明确这些条件比给三者排一个固定性能名次更有用。

## 练一练

### 高频考点题 1：资源分配单位

进程和线程的基本区别，下面说法正确的是？

- A. 线程拥有独立的虚拟地址空间
- B. 线程之间不能共享任何数据
- C. 进程比线程更轻量，创建和切换开销更小
- D. 进程分资源，线程共享地址空间

**答案：D。** 线程是调度单位，共享进程的内存和文件描述符。

### 高频考点题 2：同一个虚拟地址

两个进程里的同一个虚拟地址，指向的是同一块物理内存吗？

- A. 一定是
- B. 不一定，看页表映射
- C. 一定不是
- D. 只在 64 位操作系统上才是同一块

**答案：B。** 每个进程有独立的地址映射。是否相同取决于映射，显式共享和写时复制都可能让两个进程暂时指向同一物理页。

### 高频考点题 3：协程

关于本文单线程 asyncio 事件循环中的 Task 切换，下面说法正确的是？

- A. 由操作系统内核抢占式调度
- B. 协程就是进程
- C. 每个协程都有一套独立的虚拟地址空间
- D. 通常用户态协作式切换

**答案：D。** 这里指同一事件循环内的任务切换；长时间不让出会阻塞其他 Task，不能推广为所有运行时都只采用协作调度。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯 AI 应用开发日常实习二面：并发模型与索引设计](../../../interview/tencent/ai/tencent-ai-17.md)
- [字节后端与 Agent：运行链路、数据库与网络](../../../interview/bytedance/base/bytedance-base-55.md)
- [快手电商一面：RAG、技能验收与编排（2026 年 9 月）](../../../interview/kuaishou/ai/kuaishou-ai-27.md)
- [字节 Agent 开发一面：上下文工程、协作与编程基础（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-19.md)
- [阿里云后端与 Agent 二面：领域建模、训练并行与 Java 基础](../../../interview/alibaba/ai/alibaba-ai-28.md)
- [字节后端与 Agent 开发三面：领域建模、项目评测与基础](../../../interview/bytedance/base/bytedance-base-80.md)
- [字节 Agent 后端一面：进程线程、Transformer 与训练](../../../interview/bytedance/base/bytedance-base-31.md)
- [字节音视频一面：一致性哈希、并发与 MySQL](../../../interview/bytedance/base/bytedance-base-89.md)
- [腾讯 CDG 金融科技二面：Agent 评估、协程与存储基础](../../../interview/tencent/ai/tencent-ai-29.md)
- [腾讯云智武汉多轮：运行时、索引、锁与消息消费](../../../interview/tencent/base/tencent-base-4.md)
- [蚂蚁暑期面经：线程池、数据来源与多 Agent 评测](../../../interview/antfin/ai/antfin-ai-14.md)
- [蚂蚁 Agent 实习一面：缓存、消息与 RAG](../../../interview/antfin/ai/antfin-ai-6.md)
- [字节搜广推引擎架构一面：JSON 输出、并发与系统基础](../../../interview/bytedance/base/bytedance-base-74.md)
- [腾讯游戏安全后台一面：进程、Agent 与请求路由](../../../interview/tencent/ai/tencent-ai-34.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
- [字节 Agent 实习：缓存一致性、定时任务与后端基础](../../../interview/bytedance/base/bytedance-base-47.md)
<!-- interview-source-history:end -->

## 参考资料

- [C++20 N4861：Coroutine definitions](https://timsong-cpp.github.io/cppwp/n4861/dcl.fct.def.coroutine)
- [C++20 N4861：Await expressions](https://timsong-cpp.github.io/cppwp/n4861/expr.await)
- [POSIX General Concepts: Threads](https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap02.html#tag_02_09)
- [PEP 3156: Asynchronous IO Support Rebooted](https://peps.python.org/pep-3156/)
- [Linux man-pages：POSIX threads共享与独有属性](https://man7.org/linux/man-pages/man7/pthreads.7.html)
- [Python3.13：asyncio Task协作调度](https://docs.python.org/3.13/library/asyncio-task.html#task-object)
- [Python3.13：实验性free-threading构建](https://docs.python.org/3.13/howto/free-threading-python.html)
- [Go FAQ：goroutine与线程、并行性](https://go.dev/doc/faq#goroutines)

- [Linux man-pages：fork 创建进程](https://man7.org/linux/man-pages/man2/fork.2.html)
- [Linux man-pages：execve 替换进程映像](https://man7.org/linux/man-pages/man2/execve.2.html)
- [CPython 3.13：脚本启动合同](https://docs.python.org/3.13/using/cmdline.html)
- [JDK 25：java 命令启动应用](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html)

- [Linux man-pages：posix_spawn 创建并执行子进程](https://man7.org/linux/man-pages/man3/posix_spawn.3.html)
- [Linux man-pages：wait 与退出状态](https://man7.org/linux/man-pages/man2/wait.2.html)

- [Java SE 25：平台线程与虚拟线程](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Thread.html)（2026-12-10 核验）
- [C++20 N4861：thread 类与执行线程](https://timsong-cpp.github.io/cppwp/n4861/thread.thread.class)
