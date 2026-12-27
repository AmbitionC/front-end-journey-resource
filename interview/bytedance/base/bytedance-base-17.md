字节跳动 AML / 火山方舟机器学习平台研发一面，方向是机器学习系统调度。2026 年 8 月，约 58 分钟。项目部分一路问到沙箱崩溃，基础题则从操作系统问到 TCP 连接突然失去对端。

下面按面试回忆里的五个环节排列，括号内是全篇阅读序号。短答是编辑整理的练习思路，不代表现场作答。

## 1. 项目与 Agent Runtime

自我介绍之后，先从做过的项目里选一个展开。

<details data-binding-status="pending_semantic_verification"><summary>（1）你收获最大的项目采用了什么架构？核心技术点有哪些？</summary>关联知识点待核实。</details>
<p>从一条请求讲起，说明它依次经过哪些组件，数据放在哪里，结果怎样返回。再选一个亲手做过的关键决策，讲清当时的限制、备选方案和验证办法。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）这个项目最大的技术难点是什么？</summary>关联知识点待核实。</details>
<p>挑一个能重现的问题，从最早出现异常的地方讲起。例如任务重启后重复执行，就要对照任务记录和下游回执，判断是重复派发还是成功后没记下结果。最后说明做了什么改动、怎样验证。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）你做过哪些 Agent Infra 或 Agent Runtime 相关工作？</summary>关联知识点待核实。</details>
<p>可以沿一次工具调用讲自己的职责。运行时要把模型给出的动作转成受权限和预算约束的调用，保存状态，把结果交回下一轮。再说明其中哪些环节由自己实现，哪些依赖已有平台。可把控制面（任务、检查点、权限、预算）与执行面（模型、工具、沙箱）分开，用稳定 run ID 和 step ID 关联 Trace。</p>


<details data-knowledge-key="agent-sandbox"><summary>（4）Agent 调用 Sandbox 的整条链路怎么做容错？</summary></details>
<p>派发前把任务编号、输入引用和资源限制存到沙箱外。监督进程跟踪启动、超时、退出和资源回收，结果经过校验才能交给下一步。取消请求发出后还要确认进程已经退出。控制器持久化 job ID、镜像摘要、权限和状态；用退出事件、心跳或租约超时、OOM 发现异常，并核对进程组、网络与配额是否回收。</p>

延伸阅读：[代码执行、浏览器与文件操作沙箱](../../../knowledge/llm/agent/agent-sandbox.md)。

<details data-knowledge-key="agent-failure-recovery"><summary>（5）沙箱运行到一半挂了怎么办？</summary></details>
<p>先确认旧实例不能再写入，从沙箱外取回最近一次完整的检查点和产物。遇到已经发出的外部写入，按操作号核对是否生效，查不清就暂停。只在新沙箱里重做能安全重试的步骤。参数错误、权限拒绝和确定性失败不能盲目重试；恢复必须读取沙箱外存储的状态和产物，不能依赖崩溃实例的临时文件。</p>

延伸阅读：[失败分类、重试、补偿与恢复](../../../knowledge/llm/production/agent-failure-recovery.md)、[工作流状态、检查点与断点续跑](../../../knowledge/llm/agent/agent-workflow-state.md)。

## 2. 操作系统

<details data-knowledge-key="os-user-kernel-mode"><summary>（6）操作系统为什么要区分用户态和内核态？</summary></details>
<p>如果普通程序能随意改页表或控制设备，一个错误就可能影响其他进程。把这些操作限制在内核态，应用通过系统调用提出请求，内核就有机会检查权限和参数。</p>

<details data-knowledge-key="os-user-kernel-mode"><summary>（7）什么情况下会发生用户态和内核态的切换？</summary></details>
<p>程序在用户态运行时，系统调用、缺页等异常和硬件中断都可能让 CPU 进入内核。处理完可以直接回到原线程继续执行，所以切换特权级不一定换线程。CPU 进入内核处理时保存必要现场，切到内核栈；普通函数调用或访问已映射内存通常不会改变特权级。</p>

延伸阅读：[操作系统的用户态、内核态与切换](../../../knowledge/cs/os/os-user-kernel-mode.md)。

<details data-knowledge-key="os-virtual-memory"><summary>（8）操作系统怎么管理内存？为什么需要虚拟内存，为什么要把虚拟地址和物理地址分开？</summary></details>
<p>操作系统分配和回收物理页，通过页表记录映射和访问权限，硬件按映射完成地址转换。这样两个进程可以用相同的虚拟地址访问各自的物理页，一段连续的虚拟地址也能对应分散的物理页。发生缺页时，内核会判断能否补上所需的页，非法访问则可能让进程终止。MMU 负责地址转换，TLB 缓存页表翻译；内核还处理按需调页、写时复制和共享映射，虚拟内存不等于把磁盘当内存。</p>

延伸阅读：[内存、虚拟内存与分页](../../../knowledge/cs/os/os-virtual-memory.md)。

## 3. 计算机网络

<details data-knowledge-key="tcp-handshake"><summary>（9）TCP 连接已经建立，一端突然掉电、从网络消失，另一端的连接状态会怎么变？</summary></details>
<p>如果没收到 FIN 或 RST，本端一开始通常仍是 ESTABLISHED。空闲且没有保活探测或应用超时时，这个状态可能持续很久。有数据发出却一直收不到确认，重传超限后才会报错，启用保活也可能通过探测失败发现失联。对端重启后若旧连接状态已经丢失，收到旧连接报文可能回复 RST；应用心跳和读写超时也可补充失联检测。</p>

延伸阅读：[TCP 建连、断开与连接状态](../../../knowledge/network/tcpIp/tcp-handshake.md)。

## 4. 手写算法

这题要求先讲思路再写代码。回忆中先给出排序加左右双指针的做法，随后被追问复杂度和优化。

<details data-knowledge-key="algorithm-hash"><summary>（10）两数之和允许重复数字，每个元素只能用一次。排序加双指针的时间和空间复杂度是多少？空间用在哪，能原地排序吗？还有更快的方法吗？换几个目标值怎么验证？</summary></details>
<p>升序排列后用两个不同位置的指针从两端向内找，和小了移左边，大了移右边。原地堆排加扫描用时 O(n log n)，额外空间 O(1)，但会改变输入，保留原下标通常还需 O(n) 空间。换用哈希表，先查目标值减当前值，再存当前下标，平均时间和额外空间都是 O(n)。</p>

```javascript
function twoSum(nums, target) {
  const indexByValue = new Map();

  for (let i = 0; i < nums.length; i += 1) {
    const need = target - nums[i];
    if (indexByValue.has(need)) {
      return [indexByValue.get(need), i];
    }
    indexByValue.set(nums[i], i);
  }

  return null;
}
```

延伸阅读：[哈希表、缓存与去重](../../../knowledge/data-structure/algorithm/algorithm-hash.md)。

**编辑示例**　数组固定为 [3, 3, 5]。目标为 6 要用两个不同的 3，改成 8 能找到 3 和 5，改成 10 则无解，因为只有一个 5。

## 5. 反问

最后问了部门主要做什么，工作更偏推理、调度还是运维，以及调度平台是自研还是基于开源项目。按这次交流的回忆，平台支持训练和推理，重点之一是调度不同类型的任务、提高资源利用率。平台以自研为主，也参考社区实践。

## 补充阅读（不是题目主绑定）

- 第 3 题：[从零构建 Agent 运行时](../../../knowledge/llm/agent/build-agent-framework.md)。
