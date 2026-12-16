这一章让沙箱里的程序「看不见」外面：看不见宿主的文件、进程和网卡。用的是 Linux 命名空间，Docker 用的也是它。我们不调任何现成工具，用 ctypes 直接发系统调用，每一步失败都能说清卡在哪。代码在 `agent_sandbox/mini/launcher.py`。

## 启动器的顺序

沙箱是启动器自己把自己关进去的。顺序不能乱，每一步都依赖上一步拿到的权限：

![mini 沙箱启动器的八个步骤：宿主拉起启动器后，第一步 unshare 新建用户、挂载、PID、网络、UTS、IPC 命名空间；第二步写 uid 映射；第三步 fork，孩子成为新 PID 命名空间里的 1 号进程，并设置父进程死亡信号；第四步搭根文件系统；第五步 pivot_root 换根并卸掉旧根；第六步拉起回环网卡；第七步 1 号进程再 fork，自己留下收僵尸进程；第八步孙子进程设资源上限、清空特权、装 seccomp，最后 exec 成执行守护。前六步属于本章，第八步在后两章展开。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/sb-namespaces-launcher-steps-v1.dark.png)

*前六步决定「看得见什么」，第八步决定「能做什么、能用多少」。*

## 第一步：一次开六个命名空间

```python
linux.unshare(CLONE_NEWUSER | CLONE_NEWNS | CLONE_NEWPID | CLONE_NEWNET
              | CLONE_NEWUTS | CLONE_NEWIPC)
```

| 命名空间 | 隔离什么 | 沙箱里看到的 |
|---|---|---|
| 用户 | 用户和特权 | 自己是 root，但只是宿主上的一个普通用户 |
| 挂载 | 文件系统挂载表 | 一棵新搭的文件树 |
| PID | 进程编号 | 自己是 1 号，看不见宿主进程 |
| 网络 | 网卡、路由、端口 | 只有一张回环网卡 |
| UTS | 主机名 | 主机名叫 sandbox |
| IPC | 共享内存、消息队列 | 一套新的 |

**用户命名空间是钥匙**。挂载文件系统、改主机名本来都要 root；开了用户命名空间，普通用户在里面就是「root」，可以做这些事，而这些事只影响自己的命名空间。这就是为什么 mini 沙箱不需要宿主 root。

## 第二步：uid 映射

```python
write("/proc/self/setgroups", "deny")
write("/proc/self/uid_map", f"0 {uid} 1")
write("/proc/self/gid_map", f"0 {gid} 1")
```

`0 {uid} 1` 的意思是：沙箱里的 0 号用户，对应宿主上的当前用户，只映射这一个。沙箱里的程序以为自己是 root，内核在做权限检查时会换算回宿主身份。所以它在沙箱外创建的任何东西（如果它够得着的话），属主都是那个普通用户。

写 gid_map 之前必须先往 setgroups 写 deny，否则内核拒绝：这是为了防止有人借映射把自己从某个「黑名单组」里摘出去。

## 第三步：为什么要 fork

`unshare(CLONE_NEWPID)` 不会把自己放进新的 PID 命名空间，它影响的是**之后生的孩子**。所以要 fork 一次，孩子才是新命名空间里的 1 号进程。

1 号进程有两个特殊身份：

- **收尸**。进程退出后要有父进程来回收，否则变成僵尸。父进程先死了的孤儿进程，会过继给 1 号进程。我们的 1 号进程什么都不干，就是循环 `os.wait()`。
- **同生共死**。1 号进程一退出，内核会杀掉这个命名空间里的所有进程。我们再给它设上父进程死亡信号：

```python
linux.prctl(PR_SET_PDEATHSIG, signal.SIGKILL)
```

宿主上的启动器进程一死，1 号进程收到 SIGKILL，整个沙箱跟着消失。测试里专门有一条：把宿主侧进程 kill -9，检查沙箱里的 `sleep` 也没了。

## 第四步：搭一棵新的文件树

挂载命名空间刚开出来时，看到的还是宿主那一份挂载表。先把传播属性改成私有，免得沙箱里的挂载动作传回宿主：

```python
linux.mount(None, "/", None, MS_REC | MS_PRIVATE)
```

然后在一个临时目录里搭新根：

| 路径 | 怎么来 | 权限 |
|---|---|---|
| / | 一块 16MB 的内存盘 | 换根后改只读 |
| /usr、/lib 等 | 绑定宿主同名目录 | 只读 |
| /etc | 自己写 passwd、hosts 等几个文件，只绑定动态库缓存和证书 | 只读 |
| /dev | 内存盘里只放 null、zero、random、urandom 等几个设备 | 不能执行 |
| /proc | 新挂一个，只看得见本命名空间的进程（宿主不许就不挂，见后文） | — |
| /tmp | 一块 64MB 的内存盘 | 可写 |
| /workspace | 绑定宿主上的工作目录 | 可写，宿主能看到结果 |

/etc 不整个挂进来，因为里面有宿主的账号、主机名和各种服务配置，泄露出去就是信息。

### 一个真实的坑：只读重挂载报 EPERM

绑定挂载默认是可写的，改只读要再做一次「重新挂载」。在用户命名空间里第一次这么做，内核直接回 EPERM。原因是宿主原来的挂载点上有 nosuid、nodev 这类标志，从用户命名空间里看，这些标志是**锁住**的：重新挂载时必须原样带上，少带一个就等于想放宽限制，内核不答应。

```python
flags = MS_BIND | MS_REMOUNT | MS_RDONLY | linux.statvfs_lock_flags(src)
```

`statvfs_lock_flags` 读出原挂载点的标志，一个不落地带上。

## 第五步：pivot_root，而不是 chroot

`chroot` 只改「当前进程认为的根目录」，宿主的文件树还挂在那里。有 root 权限的进程可以再 chroot 一次、配合目录句柄绕出去，这是很多教程里的经典逃逸。

`pivot_root` 是把整个挂载命名空间的根换掉，旧根挂到一个子目录下。紧接着把旧根卸掉：

```python
linux.pivot_root(new_root, new_root + "/.oldroot")
os.chdir("/")
linux.umount2("/.oldroot", MNT_DETACH)
```

卸掉之后，宿主的文件树在这个命名空间里就不存在了，不是「不让你看」，而是「这里根本没有」。

## 第六步：只有一张回环网卡

新的网络命名空间里只有一张 lo，而且默认是关着的。我们用 ioctl 把它拉起来，这样沙箱里能起本地服务、自己连自己，但没有任何通往外面的网卡。实测：连 1.1.1.1 得到「网络不可达」，连宿主 127.0.0.1 上监听的端口得到「连接被拒绝」，因为沙箱里的 127.0.0.1 是它自己的。

## 一个细节：配置不能放在命令行上

第一版把启动配置当命令行参数传给启动器。在沙箱里跑一下 `ps aux` 就发现了问题：1 号进程的命令行里，宿主工作目录的路径、Python 安装位置一览无余。命令行在 `/proc/1/cmdline` 里谁都能读。改成配置从标准输入第一行读入，命令行里只剩一句通用的启动代码。

## 搬到函数计算上：新的 /proc 挂不上

线上试用跑在阿里云函数计算里。我们部署了一个临时函数去实测（关公网、不绑角色，测完就删）：用户、挂载、PID、网络命名空间一次全开**能成功**，但到第四步挂新的 /proc 时内核回 EPERM，沙箱卡在「搭建根文件系统」。

原因是函数计算的实例本身就是一个容器，它把宿主 /proc 里的一部分遮住了（比如 /proc/kcore 盖掉、/proc/sys 只读）。内核有一条规矩：在用户命名空间里新挂的 proc，不能比外面那份「看得更全」，否则等于绕过了外层容器的遮挡。我们新挂的 proc 没有这些遮挡，于是被拒。

退路有两条：把宿主的 /proc 绑进来，或者干脆不挂。绑进来会让沙箱看到外层容器里的进程，所以选了不挂。代价是沙箱里 `ps` 用不了；隔离本身不受影响，PID 命名空间还在，外面的进程照样看不见、也发不了信号。隔离报告里会写明「独立 /proc 未生效」。改完再上函数计算跑，15 条逃逸用例全部拦住，冷启动 P50 约 104 毫秒。

## 跑起来看看

```text
$ agent-sandbox run -- 'hostname; id -u; ps -eo pid,args | cut -c1-60; ls /'
sandbox
0
    PID COMMAND
      1 /usr/local/bin/python3.13 -I -c import sys, json; c
      2 /usr/local/bin/python3.13 -I /opt/sandbox/execd.py -
      3 /bin/sh -c hostname; id -u; ps -eo pid,args | cut -c
      8 ps -eo pid,args
      9 cut -c1-60
bin
dev
etc
lib
lib64
opt
proc
sbin
tmp
usr
workspace
```

1 号是只负责收尸的启动器，2 号是执行守护，后面是这条命令自己。

宿主上的进程一个都看不见，根目录下只有搭进来的那几样。（行尾被 cut 截到 60 个字符。）

## 练一练

### 高频考点题 1：为什么 unshare 之后要 fork

启动器调用 unshare 新建 PID 命名空间之后，为什么还要 fork 一次？

- A. fork 可以让新进程继承宿主的网络
- B. unshare 的 PID 命名空间只对之后创建的子进程生效，孩子才是新命名空间的 1 号进程
- C. 不 fork 的话 uid 映射会失效
- D. fork 是为了加快冷启动

**答案：B。** 调用 unshare 的进程自己留在原来的 PID 命名空间里，内核把新命名空间留给它的下一个孩子。1 号进程还要负责回收孤儿进程，它一退出整个命名空间都会被清理。

### 高频考点题 2：pivot_root 和 chroot

mini 沙箱换根用 pivot_root 加卸载旧根，而不用 chroot，主要原因是？

- A. chroot 只改进程眼中的根目录，宿主文件树仍然挂着，有特权的进程可以绕出去
- B. pivot_root 的速度比 chroot 快很多
- C. chroot 在用户命名空间里无法调用
- D. pivot_root 会自动设置资源上限

**答案：A。** pivot_root 换掉的是整个挂载命名空间的根，随后卸掉旧根，宿主文件树在这个命名空间里就不存在了；chroot 只是改了一个进程级的视角，是经典的逃逸对象。

### 高频考点题 3：沙箱里的 root

沙箱里 id 显示自己是 root（uid 0），它在宿主上实际是什么身份？

- A. 宿主的 root
- B. 一个随机分配的新用户
- C. nobody 用户
- D. 启动沙箱的那个宿主用户，由 uid_map 映射过去

**答案：D。** uid_map 写的是「0 宿主uid 1」，内核做权限检查时会换算回宿主身份；沙箱里的「root」只在自己的命名空间里有特权。
