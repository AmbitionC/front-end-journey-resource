栈和队列都是限制访问顺序的线性抽象：栈后进先出，队列先进先出。理解它们的关键不是记 API，而是维护不变量，并知道顺序如何对应解析、遍历、缓冲和调度。生产队列还要增加容量、确认、公平和背压，不能把 FIFO 数组直接当消息系统。

![栈只在 top 一端 push 和 pop，后进先出；队列从 tail 入队、head 出队，先进先出；两个栈实现队列时，out 栈为空才把 in 栈全部倒入](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-stack-queue-model-anim.dark.png)
*图：栈只在 top 一端进出，队列 tail 进、head 出；两个栈实现队列时，out 栈空了才把 in 栈整体倒过去，每个元素最多搬两次，所以均摊 O(1)。*

## 栈：只操作一端

栈提供 `push`、`pop` 和 `peek`。数组尾部实现时三者通常为摊还 O(1)；链表头实现可稳定 O(1)。不变量是只能从 top 加入和移除，空栈 pop 必须有明确定义。

函数调用栈保存返回位置和局部状态；括号匹配把左括号压栈，遇右括号时检查顶部；DFS 可用显式栈避免递归深度限制。要获得与递归相同遍历顺序，邻居入栈顺序通常需要反转。

```js
function balanced(text) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of text) {
    if ('([{'.includes(ch)) stack.push(ch);
    else if (ch in pairs && stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}
```

## 简单表达式：从两栈构树到短路求值

括号匹配只回答“能否配对”；表达式还需定义词法、优先级、类型和执行规则。下面是自选教学合同，不是 QLExpress 某版本的实现或面经作者的项目：支持数值/布尔常量、从只读上下文取值的标识符、`>`、`<`、`==`、`&&`、`||`、一元 `!` 与括号；不支持赋值、函数调用、一元负号和任意宿主代码执行。数值比较只接收数值，逻辑运算只接收布尔，等值比较按本合同要求同类值；缺少变量、类型不匹配或多余输入均报错，不偷偷把字符串转为数字。

![表达式先分词，经运算符栈与值或AST片段栈按括号和优先级构树，再按类型和短路规则求值；两栈只是读完10尚未处理右括号时的教学快照](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-stack-queue-expression-ast-v1.dark.png)
*图：按输入、分词、两栈快照、归约、完整 AST、求值的顺序阅读；示例数据仅用于解释教学协议。*

先把字符转换为 token，匹配多字符运算符时识别完整符号，例如把 `==` 作为一个 token，而不是两个 `=`。再维护运算符栈和“值或 AST 片段”栈。常量或标识符形成叶节点；运算符按优先级与结合性决定何时归约；归约时弹出所需数量的操作数，保持左、右顺序并生成新节点。二元运算要先弹右操作数，再弹左操作数；一元 `!` 只弹一个，不能用二元模板硬套。

| 优先级（高到低） | 本教学合同的处理 |
|---|---|
| 一元 `!` | 前缀运算，右结合，例如 `!!flag`；只接收布尔 |
| `>`、`<` | 数值比较；同级按左结合构树，`a < b < c` 会因布尔/数值类型不符被拒绝 |
| `==` | 同类值的等值比较 |
| `&&` | 左侧为 false 时，不求右子树 |
| `||` | 左侧为 true 时，不求右子树 |

左括号作为归约边界入栈；遇右括号，归约直到匹配的左括号，再移除该括号。输入结束后归约剩余运算符，要求没有未匹配括号、缺少的操作数或多余 AST 片段。处理新的左结合二元运算符时，先归约栈顶更高或同级的运算符；右结合前缀运算则按它的一元规则处理，不能仅按一张数字优先级表忽略元数和结合性。

例如输入 `(a > 10) && !flag`，刚读完 10、尚未处理 `)` 时，运算符栈为 `(`、`>`，值/AST 栈为 `a`、`10`，均以右端为栈顶。处理右括号后形成 `>(a,10)`，继续读完剩余输入可形成 `&&(>(a,10),!(flag))`。在只读上下文 `a=12, flag=false` 下结果为 true；这只是手工语义推演，没有执行完整解析器。

构树和求值分开，才能使 `false && 右表达式` 不求右侧；把后缀表达式的所有操作数先全部求值，会破坏这项短路合同。解析前还应限制输入长度、token 数和嵌套深度，求值限制节点访问与可用变量；不把“自己写了解析器”当成任意代码的安全沙盒。[LLVM 官方解析教程](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html)展示 AST、括号递归解析与二元优先级解析；这里的双栈、类型子集和逻辑短路是明确自选的教材设计，需在真实实现中验证。

## 最长有效括号：用下标栈界定连续区间

“判断整串括号是否匹配”和“找最长连续有效括号子串”是不同任务。仅统计左右括号总数，无法排除先出现右括号的非法前缀；只保存括号字符，也不足以计算连续区间的长度。这里自选教学合同：输入只含 ASCII `(`、`)` 的字符串，返回最长连续有效括号子串的长度，空串为 0，非法字符拒绝。原面经仅给题名，没有输入规模、语言和完整现场约束，以下是编辑整理的解法。

栈保存**下标**：底部是最近一个无法匹配的右括号位置，初始设为 -1；其上是尚未匹配的左括号位置。遇左括号入栈；遇右括号，弹掉栈顶。若弹完栈空，当前右括号成为新的非法边界；否则当前下标减去栈顶，就是以当前位置结尾的最长有效区间长度。

以 `)()())` 为例：

| 当前下标与字符 | 操作后的栈 | 本次有效长度 | 当前最长 |
| --- | --- | --- | --- |
| 初始 | `[-1]` | — | 0 |
| `0: )` | `[0]`，重设非法边界 | — | 0 |
| `1: (` | `[0,1]` | — | 0 |
| `2: )` | `[0]` | `2-0=2` | 2 |
| `3: (` | `[0,3]` | — | 2 |
| `4: )` | `[0]` | `4-0=4` | 4 |
| `5: )` | `[5]`，重设非法边界 | — | 4 |

每个右括号要么匹配最近的未匹配左括号，要么形成新的非法边界。匹配后剩余栈顶是当前有效后缀不能越过的位置；栈顶之后到当前位置都已匹配，因此差值既给出一个合法区间，也排除了跨越未匹配符号的更长连续区间。这是本教学实现的不变量论证。

```javascript
function longestValidParentheses(s){
 if(typeof s!=='string'||/[^()]/u.test(s))throw new TypeError('Expected a string containing only parentheses');
 const stack=[-1];let best=0;
 for(let i=0;i<s.length;i++){
  if(s[i]==='(')stack.push(i);
  else{stack.pop();if(stack.length===0)stack.push(i);else best=Math.max(best,i-stack[stack.length-1]);}
 }
 return best;
}
```

每个下标至多入栈、出栈一次，时间 O(n)、最坏额外空间 O(n)，不修改输入。`(()` 返回 2，`()(())` 返回 6；前者还有未匹配左括号，后者说明相邻和嵌套的有效片段可以连成一个连续区间。代码已与独立枚举所有子串的参考实现对照，穷举长度 0 至 15 的 65,535 个括号串，并检查非法输入和长串；这证明了这些测试范围内的行为，不能代替上述不变量与现场题目确认。

## 队列：两端分工

队列在 tail enqueue，从 head dequeue。链表维护 head/tail 可 O(1)；环形数组用 head、tail 和 size 避免移动元素。JavaScript 数组 `shift()` 可能重排索引，频繁出队不宜用它模拟高吞吐队列。

[MIT 6.006 资料](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/)涵盖基本数据结构与遍历。BFS 用队列保证按边数从近到远访问，因此在无权图中第一次到达节点就是最短边数路径。任务调度和生产者—消费者缓冲也常以队列为起点。

## 两个栈实现队列

inStack 接收新元素，outStack 提供出队；当 outStack 为空时，把 inStack 全部倒入。一次搬运 O(n)，但每个元素最多入/出两个栈，因此一系列操作的摊还成本为 O(1)。[MIT 6.046 资料](https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/pages/lecture-notes/)提供摊还分析背景。

```text
enqueue(x): in.push(x)
dequeue():
  if out empty: while in not empty -> out.push(in.pop())
  return out.pop()
```

摊还 O(1) 不代表每次延迟恒定；实时系统可能更适合环形缓冲或增量搬运。

## Deque、优先队列与单调队列

双端队列允许两端插入删除，可实现滑动窗口。单调队列在入队时移除不可能成为最值的尾部元素，使窗口最大值整体 O(n)。优先队列按 priority 而非到达顺序出队，通常用堆实现；它不是普通 FIFO。

选择抽象时先看顺序语义：需要撤销/回溯用栈，层序或公平到达用队列，动态最高优先级用堆，窗口两端操作用 deque。

## 固定窗口最大值：下标负责过期，单调性负责淘汰

给定数值数组和固定窗口长度 k，要输出每个连续窗口的最大值。下面是编辑整理的教学接口，不是原面经未记录的现场代码：仅接收有限数值数组，以及满足 `1 ≤ k ≤ n` 的整数；空数组或非法 k 拒绝，不修改输入。最大值相等时只保留较新的下标，因为它不小于旧值且更晚离开窗口。

双端队列保存候选的**下标**，从队头到队尾下标递增、对应值严格递减。处理位置 i 时，先从头移除 `index ≤ i-k` 的过期候选；再从尾移除值不大于当前值的候选；最后插入 i。形成完整窗口后，队头对应的值就是答案。[CP-Algorithms 的单调最小队列](https://cp-algorithms.com/data_structures/stack_queue_modification.html)说明了候选淘汰、用下标判断离队和固定窗口的线性算法；这里把大小比较反向用于最大值。

![数组 3 1 2 4、窗口长度 3；原候选下标和值为 0:3 和 2:2，窗口右移时先让 0:3 过期，再由新值 4 淘汰 2:2，最后保留 3:4 并输出 4](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-stack-queue-window-max-v1.dark.png)
*图：箭头表示处理顺序；队列只保留可能成为以后窗口最大值的候选，不保存窗口里的全部元素。*

为什么从尾部淘汰安全？若旧下标 j 的值不大于新下标 i 的值，在 i 仍属于窗口的未来阶段，j 既不会比 i 大，也不会比 i 更晚过期。因此 j 不能单独贡献一个更大的最大值，可以移除；队头的过期检查则保证留下的候选仍在当前窗口内。

```javascript
function slidingWindowMax(nums, k) {
  if (!Array.isArray(nums) ||
      !Number.isInteger(k) || k < 1 || k > nums.length) {
    throw new RangeError('finite-number array and 1 <= k <= length required');
  }
  for (const value of nums) {
    if (!Number.isFinite(value)) throw new RangeError('finite numbers required');
  }
  const deque = new Array(k); // 环形数组保存下标，避免 shift() 搬移元素。
  let head = 0, size = 0;
  const result = [];
  for (let i = 0; i < nums.length; i++) {
    while (size && deque[head] <= i - k) {
      head = (head + 1) % k;
      size--;
    }
    while (size && nums[deque[(head + size - 1) % k]] <= nums[i]) size--;
    deque[(head + size) % k] = i;
    size++;
    if (i >= k - 1) result.push(nums[deque[head]]);
  }
  return result;
}

console.log(slidingWindowMax([1, 3, -1, -3, 5, 3, 6, 7], 3));
// [3, 3, 5, 5, 6, 7]
console.log(slidingWindowMax([2, 2, 1], 2)); // [2, 2]
```

每个下标只入队一次，最多从队头或队尾出队一次，合计时间 O(n)，辅助队列空间 O(k)，另有 O(n-k+1) 的输出；某一步仍可能移除多个候选，不能把摊还复杂度说成每步最坏 O(1)。环形数组使队列物理容量固定为 k，避免只增加 head 的普通数组把已过期槽位一直保留到 O(n)。

验证重点包括 `k=1`、`k=n`、全相等、严格递增/递减和负数，并与每个窗口直接扫描的参考实现对照。若追问“第二大”，必须另问重复值是否分别占名次、是否仍为同一个滑动窗口，以及不足两个不同值时如何返回；只求最大值的候选队列丢掉了其他值，不能把队列第二项直接当第二大。例如窗口 `[4,3,5]` 的候选只剩 5，原来的 4 仍是按出现次数计的第二大。

## 生产队列多出的语义

[RabbitMQ Queues](https://www.rabbitmq.com/docs/queues)展示消息队列还涉及持久性、消费者、确认和顺序。真实系统必须定义：容量满时阻塞、拒绝还是丢弃；消费者失败后消息何时重投；ack 前崩溃怎样处理；多个消费者是否还保证全局顺序。

“至少一次”意味着可能重复，消费逻辑按稳定业务操作键及原子去重边界实现幂等，不能只因 messageId 一样就保证一次业务效果；“有序”常只在单分区或单消费者内成立。优先级可能让低优先任务饥饿，需要 aging 或配额。有 visibility timeout 的队列需按实际处理时长设置并续期或核对；RabbitMQ 的委托未确认消息重投合同不同，不能混用同一个定时机制。

## 背压与容量

无界队列只是把过载转成内存和延迟事故。流量守恒说明持续到达速率高于处理速率时积压增长；站在稳定系统、长期平均与相同边界下，Little's Law 用 L=λW 关联在系统内数量、有效吞吐和平均停留时间，不能用它保证过载系统稳定。设置有界容量、生产者限速和 admission control，监控 depth、oldest age、enqueue/dequeue rate、处理耗时与 redelivery。

队列长度为零不一定健康，可能是生产者断了；长度很高也可能是计划内批处理。告警结合预期到达和最老消息 SLA。

## 测试不变量

对抽象结构测试空、单元素、扩容、交错操作和随机序列，并与简单参考实现比较。对任务队列测试重复 delivery、worker crash、ack 丢失、容量满、毒消息、优先级饥饿和优雅停机。

栈与队列看似基础，却训练了一个重要习惯：先明确可观察顺序和不变量，再选择满足复杂度与故障语义的实现。

## 练一练

### 高频考点题 1：两个栈实现队列

两个栈实现队列，什么时候把 inStack 倒进 outStack？

- A. 每次有新元素入队时都倒一次
- B. 每次出队时都倒一次
- C. outStack 空且要出队时
- D. 从来不倒

**答案：C。** 这样每个元素最多被移动一次，出队摊还 O(1)。

### 高频考点题 2：选哪种抽象

需要撤销或回溯操作时，最适合的结构是？

- A. 栈
- B. 队列
- C. 哈希表
- D. 集合

**答案：A。** 后进先出正好对应撤销最近一步；层序遍历和任务排队用队列。

### 高频考点题 3：滑动窗口最大值

求滑动窗口最大值，常用的高效结构是？

- A. 普通栈，记录历史最大值
- B. 字符串
- C. 按插入顺序排列的链表
- D. 单调双端队列

**答案：D。** 队列里保持单调递减，每个元素最多进出一次，整体 O(n)。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 TikTok 后端一面：编程 Agent、工具安全与 Java 并发](../../../interview/bytedance/base/bytedance-base-86.md)
- [阿里云 Agent Infra 一面：SGX、吞吐与日志写入](../../../interview/alibaba/ai/alibaba-ai-8.md)
- [美团大模型应用实习一面：归一化、QLoRA 与推理](../../../interview/meituan/ai/meituan-ai-17.md)
- [腾讯 WXG Agent 一面：项目演示、单调队列与消息一致性](../../../interview/tencent/ai/tencent-ai-35.md)
- [淘天 AI 应用研发实习：后端基础、Transformer 与训练](../../../interview/alibaba/ai/alibaba-ai-32.md)
<!-- interview-source-history:end -->

## 参考资料

- [LLVM：AST、递归下降与二元运算优先级解析](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html)（表达式教学设计参考，2026-11-29核验）。

- [MIT OCW 6.006（2011）：Lecture Notes](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/)
- [MIT OCW 6.046J：Lecture Notes](https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/pages/lecture-notes/)
- [RabbitMQ：Queues](https://www.rabbitmq.com/docs/queues)
