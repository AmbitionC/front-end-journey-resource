前两章之后，沙箱里的程序看不见外面、用不多资源。但它还是「root」：在自己的用户命名空间里，它拥有全套特权，可以挂载文件系统、再开一层命名空间、调试别的进程。这些动作本身不一定能逃出去，却会把内核里大量平时用不到的代码暴露给它，而内核代码的漏洞就是共享内核沙箱最怕的东西。

这一章做两层收紧：先把特权清空，再在系统调用的入口装一道过滤器。代码在 `agent_sandbox/mini/linux.py` 和 `agent_sandbox/mini/seccomp.py`。

## 第一层：清空能力边界集

Linux 把 root 的特权拆成了 40 多种「能力」：CAP_SYS_ADMIN 管挂载等一大堆事，CAP_NET_ADMIN 管网络配置，CAP_SYS_PTRACE 管调试别的进程……进程有一个「边界集」，规定它以及它以后 exec 的程序最多能拥有哪些能力。

孙子进程在 exec 成执行守护之前，把边界集里的能力一个个丢掉：

```python
for cap in range(last_cap + 1):
    prctl(PR_CAPBSET_DROP, cap)
```

之后再 exec 的程序，即使 uid 是 0，也拿不回任何能力。在沙箱里看一眼：

```text
$ grep Cap /proc/self/status
CapInh:	0000000000000000
CapPrm:	0000000000000000
CapEff:	0000000000000000
CapBnd:	0000000000000000
CapAmb:	0000000000000000
```

五行全是 0：名义上是 root，实际上什么特权都没有。

紧接着设 no_new_privs：

```python
prctl(PR_SET_NO_NEW_PRIVS, 1)
```

它保证之后 exec 任何程序都不会获得新特权，包括带 setuid 位的程序。这也是安装 seccomp 过滤器的前提：没有它，非特权进程不允许装过滤器，否则可以拿过滤器去骗一个 setuid 程序做坏事。

## 第二层：seccomp 过滤器

seccomp 让进程给自己装一段小程序，跑在内核里。之后这个进程（以及它所有的子孙）每次发起系统调用，内核先把「调用号、CPU 架构、参数」交给这段程序，程序回答放行、返回错误还是直接杀掉进程。

小程序用的是经典 BPF：只有一个累加器，指令只有「读一个字段」「比较并跳转」「返回」几种。我们手写了这段程序，没有用 libseccomp：

![seccomp 过滤器的判定流程：先读 CPU 架构，不是预期架构就杀掉进程；再读系统调用号，在 x86_64 上调用号带 x32 标志位的返回 EPERM；然后逐条比对黑名单，命中返回 EPERM；clone3 返回 ENOSYS 让 C 库退回老的 clone；clone 读第一个参数，带任何新建命名空间标志的返回 EPERM，否则放行；都没命中就放行。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/sb-seccomp-filter-flow-v1.dark.png)

*顺序很重要：架构核对必须放在第一条，后面所有的调用号比对都建立在「架构对」这个前提上。*

### 为什么先核对架构

同一个调用号在不同架构上是不同的系统调用。x86_64 的 165 是 mount，在 32 位 x86 上 165 是另一个调用。如果过滤器不核对架构，攻击者可以用另一种架构的调用约定发起调用，绕过整张名单。所以第一条指令读架构，不对直接杀掉。

### x32 这个后门

x86_64 上还有一种叫 x32 的调用方式：调用号加上 0x40000000，架构字段却仍然是 x86_64。不拦的话，`0x40000000 + 165` 同样能调到 mount。过滤器专门加了一条：调用号大于等于这个值的一律返回 EPERM。

### 黑名单拦了什么

| 分组 | 系统调用 | 为什么拦 |
|---|---|---|
| 文件系统 | mount、umount2、pivot_root、chroot、新式挂载接口六个、open_by_handle_at 等 | 文件视图是宿主搭好的，自己不许再动；open_by_handle_at 是经典逃逸，能绕过路径直接按句柄打开宿主文件 |
| 命名空间 | unshare、setns | 不许再开一层或钻进别的命名空间 |
| 进程 | ptrace、process_vm_readv/writev、personality | 不许调试、读写别的进程内存 |
| 内核 | 装卸内核模块、kexec、bpf、perf_event_open、userfaultfd、syslog、密钥环 | 这些是内核漏洞的高发区，沙箱里的正常程序根本用不到 |
| 整机 | reboot、swapon、改系统时间、quotactl、iopl 等 | 影响整台机器 |

x86_64 上一共 42 项，aarch64 上 40 项（少了 x86 特有的 iopl、ioperm），编译出来是 94 条 BPF 指令。

### clone 的两种处理

fork 和建线程都要用 clone，不能整个拦。但 clone 带上「新建命名空间」标志，就等于 unshare。clone 的第一个参数是标志位，BPF 可以读到，于是用一条 JSET（按位与非零则跳转）检查：

```python
_ins(BPF_JEQ_K, NR_CLONE, jt=0, jf=4),     # 不是 clone，跳过这一段
_ins(BPF_LD_W_ABS, 16),                     # 读第一个参数的低 32 位
_ins(BPF_JSET_K, CLONE_NS_MASK, jt=0, jf=1),
_ins(BPF_RET_K, RET_ERRNO(EPERM)),          # 带了任何新建命名空间标志
_ins(BPF_RET_K, RET_ALLOW),
```

新一点的 clone3 把参数放在用户内存里的一个结构体中，BPF 只能读寄存器里的值，读不到它。处理方法是让 clone3 返回 ENOSYS（「没有这个调用」），glibc 看到后会自动退回老的 clone，走上面那段检查。Docker 的默认配置也是这么做的。

### 返回 EPERM 还是杀进程

除了架构不对，其余命中都返回 EPERM，而不是杀进程。程序会看到「没有权限」，可以自己处理、打印一条能看懂的错误。直接杀掉的话，用户只看到程序莫名其妙消失，Agent 也没法根据报错调整做法。

## 黑名单还是白名单

Docker 的默认 seccomp 配置是**白名单**：只放行三百多个列出来的调用，其余一律拒绝。白名单更安全，新出现的系统调用默认不可用。

mini 选黑名单，是因为 Agent 的沙箱里要跑 pip、编译器、各种语言的运行时，白名单漏一个常用调用，某个程序就会以奇怪的方式失败，维护成本很高。黑名单只拦「正常程序根本用不到、一用就是想越狱」的调用。代价是新内核加了新的危险调用时，需要我们自己补上。这是一个要在面试里能讲清楚的取舍。

## 两层是不是重复了

做了一个对照实验：把 seccomp 关掉（`MiniDriver(seccomp=False)`），只保留清空特权，再跑「重新挂载根目录」「再开一层命名空间」「ptrace」三条用例。三条照样被拦住，因为没有能力做不了这些事。

但看「再开一层命名空间」的输出：

```text
unshare: write failed /proc/self/uid_map: Operation not permitted
```

失败发生在**写 uid 映射**这一步，说明 unshare 本身已经成功了：一个新的用户命名空间被创建出来，内核里对应的那一大段代码已经被执行。打开 seccomp 后，同一条用例的输出是「unshare failed: Operation not permitted」，在系统调用入口就被挡下，内核那段代码根本没有机会运行。

这就是两层的分工：清空特权保证「做不成」，seccomp 保证「连试的机会都没有」。前者挡住已知的权限路径，后者缩小内核的攻击面，防的是还没被发现的漏洞。

## 练一练

### 高频考点题 1：为什么过滤器第一条要核对架构

seccomp 过滤器的第一步为什么是读取并核对 CPU 架构？

- A. 不同架构上同一个调用号对应不同的系统调用，不核对会被另一种调用约定绕过整张名单
- B. 核对架构可以让过滤器运行得更快
- C. 内核要求过滤器的第一条指令必须读取架构
- D. 为了在 aarch64 上禁用全部系统调用

**答案：A。** 调用号比对只有在架构确定时才有意义。x86_64 上还要额外处理 x32 调用方式，它的架构字段相同，但调用号带一个高位标志。

### 高频考点题 2：clone3 为什么返回 ENOSYS

过滤器对 clone3 返回 ENOSYS 而不是放行，原因是？

- A. clone3 是已经废弃的系统调用
- B. clone3 只能用于创建命名空间
- C. 返回 ENOSYS 可以让进程直接退出
- D. clone3 的标志位放在用户内存的结构体里，BPF 读不到；返回 ENOSYS 让 glibc 退回能检查标志的 clone

**答案：D。** 经典 BPF 只能读 seccomp_data 里的寄存器值，无法解引用指针。让 clone3「不存在」，C 库会改用老的 clone，标志位作为第一个参数传入，过滤器就能检查了。

### 高频考点题 3：清空特权之后还要 seccomp 吗

能力边界集已经清空，沙箱里的程序做不了 mount、unshare 也拿不到权限，为什么还要装 seccomp？

- A. 不需要，两者完全重复
- B. 没有 seccomp 时，unshare 等调用仍会执行到内核深处，暴露更多可能有漏洞的内核代码；seccomp 在入口就拦下
- C. seccomp 能替代命名空间隔离
- D. 清空特权只对 Python 程序有效

**答案：B。** 对照实验里关掉 seccomp 后，新用户命名空间实际上被创建了，只是之后写映射失败。纵深防御的意义在于：一层防已知的权限路径，另一层缩小内核攻击面。
