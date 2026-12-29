上一章让沙箱「看不见」外面，这一章让它「用不多」：fork 炸弹、一次申请几个 GB 内存、死循环、写满磁盘，这些都不需要越权，只是用得太狠，命名空间管不了。要靠两套机制：rlimit 管单个进程，cgroup 管一整组进程。代码在 `agent_sandbox/mini/launcher.py` 的 `apply_limits` 和 `agent_sandbox/mini/cgroup.py`。

## 两套机制管的范围不一样

![rlimit 和 cgroup 的管辖范围对比：左边 rlimit 贴在每个进程身上，每个进程各自有内存、CPU 时间、文件大小、打开文件数的上限，进程数上限按用户计数，而且宿主 root 启动的进程会被豁免；右边 cgroup 把沙箱里所有进程装进一个组，组的总进程数和总内存有上限，不管是谁启动的都算。mini 沙箱两套都用：cgroup 能写时管总量，rlimit 始终兜底单进程。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/sb-limits-rlimit-vs-cgroup-v1.dark.png)

*rlimit 是「每个人各自的额度」，cgroup 是「这一桌人加起来的额度」。*

## rlimit：每个进程身上的额度

孙子进程在变成执行守护之前，先给自己设上这些上限。之后它启动的每个命令都继承这份额度：

| 上限 | 默认值 | 挡住什么 | 超了会怎样 |
|---|---|---|---|
| 地址空间 RLIMIT_AS | 512MB | 一次申请大块内存 | 申请失败，Python 里是 MemoryError |
| 进程数 RLIMIT_NPROC | 64 | fork 炸弹 | fork 返回「资源暂时不可用」 |
| CPU 时间 RLIMIT_CPU | 60 秒 | 后台偷偷算东西 | 收到 SIGXCPU，然后被杀 |
| 单文件大小 RLIMIT_FSIZE | 64MB | 一个文件写满磁盘 | 写入失败，收到「文件过大」信号 |
| 打开文件数 RLIMIT_NOFILE | 256 | 句柄泄漏 | 打开文件失败 |
| core 文件 | 0 | 崩溃时把内存转储写到磁盘 | 不生成 |

### 一个真实的漏洞：root 的进程数不受限

第一次在云端容器里跑逃逸用例，15 条拦住了 14 条，漏的是「疯狂 fork 300 个进程」：300 个全部成功。

原因在内核里：检查 RLIMIT_NPROC 时，如果进程的真实用户是宿主 root，或者带着 CAP_SYS_ADMIN、CAP_SYS_RESOURCE 能力，就直接放过。那台容器里测试是以 root 跑的，沙箱里的「root」映射回去就是真 root，进程数上限形同虚设。换成普通用户跑，同一条用例就被拦住了。

教训是：**只靠 rlimit 的进程数上限，在 root 启动的沙箱里是无效的**。这正是 cgroup 存在的理由。

## cgroup：一整组进程的总额度

cgroup 把一组进程装进一个目录，往目录里的文件写数字就是设上限：

```python
# cgroup v2：一棵统一的树
_write(f"{d}/pids.max", str(pids_max))
_write(f"{d}/memory.max", str(memory_bytes))
# cgroup v1：每个控制器一棵树（老机器、不少容器里还是 v1）
_write(f"/sys/fs/cgroup/pids/agent-sandbox/{name}/pids.max", ...)
```

cgroup 的进程数上限不看你是谁，组里一共就这么多。加上 cgroup 之后再跑那台容器，fork 到第 59 个时失败，用例转为拦住。上限设的是 66，差的那几个名额被 1 号进程、执行守护和它读输出的两个线程、shell、Python 自己占了：cgroup 的 pids 控制器连线程一起算。

### 什么时候把进程放进组

进程必须在**开始 fork 之前**进组，否则先生出来的孩子不在组里，管不到。mini 驱动利用了启动器的一个特点：它在从标准输入读到配置之前什么都不做。

```python
proc = subprocess.Popen([...启动器...])
cg.add(proc.pid)                 # 先进组
proc.stdin.write(config_json)    # 再给配置，启动器这才开始干活
```

### 写不了 cgroup 时

cgroup 目录默认只有 root 能写。普通用户要用，得有 systemd 把一棵子树委派给它。mini 驱动尝试 v2、再试 v1，都写不了就退回只用 rlimit，隔离报告里写明「cgroup 未启用：目录不可写，进程总数靠 rlimit」。普通用户且无豁免能力时，RLIMIT_NPROC 按真实用户的线程/进程数量限制，不是独立沙箱总量；仍需核各上限实际生效，不能等同于 cgroup。

还剩一种情况两层都没兜住：宿主是 root，cgroup 又写不了。函数计算正是这样，进程以 root 运行，/sys/fs/cgroup 挂成只读。这时 mini 驱动换成 nobody 身份启动沙箱：沙箱里看到的仍然是 root，但在宿主看来它是一个普通用户，rlimit 的进程数上限重新生效。在函数计算上实测，fork 炸弹用例被拦住；本地模拟同样的条件，fork 到第 57 个时失败。

## 超时：杀整个进程组

CPU 忙循环可能触发 RLIMIT_CPU，但阻塞或睡眠不消耗同样的 CPU 时间，仍要由墙钟超时控制。执行守护启动每条命令时让它自成一个进程组，到点后杀的是整组：

```python
proc = subprocess.Popen(argv, start_new_session=True, ...)
try:
    code = proc.wait(timeout=timeout)
except subprocess.TimeoutExpired:
    timed_out = True
os.killpg(proc.pid, signal.SIGKILL)   # 正常结束也杀一遍，清掉它留下的后台进程
```

只杀 shell 本身是不够的。进程组清理覆盖该组，并不替代整个沙箱生命周期和 cgroup 清理：`(sleep 30; echo late > late.txt) & sleep 30` 这条命令里，后台那个子 shell 会活下来，30 秒后还会写文件。测试里专门检查了这一点。

## 输出也要设上限

`yes` 这样的命令一秒能输出几百 MB，全部回传会把宿主的内存撑爆。执行守护每条命令最多回传 1MB，超过的部分继续读（不读的话子进程写满管道会卡住）但不再发送，结果里标 `truncated`。

## 还没管住的地方

- **工作目录的总大小**。RLIMIT_FSIZE 只限单个文件，写 1000 个 60MB 的文件照样能写满。/tmp 是有大小的内存盘，但 /workspace 绑定的是宿主目录。要管总量得给工作目录单独一个有配额的文件系统，后面接基座时由 OpenSandbox 和 CubeSandbox 的磁盘配额解决。
- **RLIMIT_AS 会误伤**。它限制的是虚拟地址空间，Go、Java 这类启动时就预留大片虚拟内存的程序可能起不来。cgroup 的 memory.max 限的是实际用量，更合理；所以能写 cgroup 时，AS 上限可以放宽。

## 练一练

### 高频考点题 1：fork 炸弹为什么没被拦住

以宿主 root 启动的 mini 沙箱里，只设了 RLIMIT_NPROC，fork 炸弹却没被拦住。原因是？

- A. RLIMIT_NPROC 只对线程生效，对进程无效
- B. PID 命名空间会自动放宽进程数上限
- C. 内核对初始用户命名空间真实 root 或满足特定能力条件的进程，可豁免 RLIMIT_NPROC
- D. 执行守护重置了所有 rlimit

**答案：C。** 沙箱里的 root 经 uid 映射回去就是宿主 root，正好落在豁免条件里。cgroup pids.max 按组计数；确认控制器实际启用且进程入组后，才可依赖该组上限。

### 高频考点题 2：进程进组的时机

把沙箱放进 cgroup，为什么要在启动器开始干活之前完成？

- A. 进组之后先生出的子进程才会在组里，晚了的话早出生的孩子管不到
- B. 进组前进程无法读取标准输入
- C. cgroup 只允许空进程加入
- D. 进组会重置进程的命名空间

**答案：A。** 子进程继承父进程所在的 cgroup。启动器在收到配置前不 fork 任何东西，驱动趁这个空当把它放进组，之后的 1 号进程、执行守护和所有命令都在组里。

### 高频考点题 3：超时为什么要杀进程组

命令超时后只杀掉 shell 进程会有什么问题？

- A. 会导致沙箱的 uid 映射失效
- B. shell 启动的后台子进程还活着，可能继续占资源、写文件
- C. 下一条命令会自动继承超时
- D. 没有问题，子进程会随 shell 一起退出

**答案：B。** 子进程不会因为父进程被杀而自动退出。执行守护让每条命令自成一个进程组，到点用 killpg 一次杀掉整组。
