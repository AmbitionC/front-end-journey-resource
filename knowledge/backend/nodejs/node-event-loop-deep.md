![Node.js 事件循环各阶段的相对顺序与回调边界的微任务检查点；常见 CommonJS 顶层和 I/O 回调中 nextTick 先于 Promise，ESM 顶层 Promise 可先执行；动画展示 I/O 回调内注册任务的 E、F、D、C 实际顺序。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/node-event-loop-phases-anim-v2.dark.png)
*图：左侧为阶段的循环相对顺序，而非 uv_run 的固定起点；右侧说明回调返回后的微任务检查点、线程池与网络 I/O。逐步播放可看 I/O 回调中 E→F→D→C 的输出。*

---

Node.js 之所以能以单线程处理数以万计的并发连接，根本在于它的事件循环 (Event Loop) 机制——理解每个阶段的执行顺序与微任务插入时机，是写出可预期异步代码、排查诡异 Bug、以及正确评估 AI Agent 服务吞吐量上限的必备前提。

## 为什么 Node.js 选择单线程非阻塞 I/O

传统的线程/连接模型需要为并发任务管理线程栈、调度和切换开销；具体线程模型与内存不是固定值。Node.js 默认由一个线程执行 JavaScript，并结合 libuv 与操作系统提供异步 I/O；文件、网络和其他依赖的执行路径各有不同，完成通知再进入事件循环。同步 I/O 和 CPU 计算仍可能阻塞主线程。

这个模型的核心优势在于：I/O 等待期间主线程可以继续处理其他事件，而不是白白阻塞。对于 AI Agent 服务来说，并发调用多个 LLM API（如 OpenAI、Claude）时，每个 HTTP 请求在等待模型响应的几秒内，事件循环可以同时派发其他请求、处理 webhook、写日志——这直接决定了服务的并发吞吐上限。

## 事件循环的六个阶段

libuv 驱动的事件循环可用以下六个阶段理解循环中的相对顺序，不要把图起点当作现代 uv_run 每次迭代的严格起点。自 libuv 1.45（Node.js 20）开始，定时器在 poll 之后处理，不再沿用每轮 poll 前后都处理的旧实现。

```mermaid
graph TD
    A[timers\n执行 setTimeout / setInterval 回调] --> B[pending callbacks\n上一轮延迟的 I/O 错误回调]
    B --> C[idle / prepare\n内部使用，用户代码不可见]
    C --> D[poll\n获取新 I/O 事件，执行 I/O 回调\n若队列空则等待新事件]
    D --> E[check\n执行 setImmediate 回调]
    E --> F[close callbacks\n执行 socket.on close 等关闭回调]
    F --> G{还有待处理任务?}
    G -- 是 --> A
    G -- 否 --> H[退出进程]

    style A fill:#4a90d9,color:#fff
    style D fill:#27ae60,color:#fff
    style E fill:#e67e22,color:#fff
```

### 阶段详解

**1. timers（定时器）**
处理已达到延迟阈值的 `setTimeout` 和 `setInterval` 回调。"到期"是指回调的延迟时间已过，但 Node.js 不保证精确时刻——如果 poll 阶段耗时过长，timers 回调会相应推迟。

**2. pending callbacks（挂起回调）**
执行上一轮事件循环中被推迟的 I/O 回调，通常是某些 TCP 错误（如 `ECONNREFUSED`）的回调。

**3. idle / prepare**
仅供 libuv 内部使用，Node.js 用户代码不会在此阶段执行。

**4. poll（轮询）**
这是最核心的阶段，分两件事：
- 计算阻塞等待 I/O 的时长
- 处理 poll 队列中的 I/O 回调（文件读写、网络响应等）

poll 队列清空时，若有 `setImmediate` 就转向 check；否则依据定时器阈值、活跃句柄等计算是否及多久等待新 I/O，且不会无限轮询。有些待办任务不存在时事件循环还可能退出。

**5. check（检查）**
执行 `setImmediate` 回调；当两者在同一 I/O 回调中注册时，`setImmediate` 先于 `setTimeout(fn, 0)` 执行。

**6. close callbacks（关闭回调）**
执行 `socket.on('close', ...)` 等资源关闭事件的回调。

## 微任务队列 (Microtask Queue)

微任务队列不属于上述六个阶段。在常见 JavaScript 回调执行完、栈退出时，Node 会处理 nextTick 和 Promise 微任务，不只在阶段边界。例如同一 poll 阶段中两个先后执行的 I/O 回调之间也可能执行微任务。

Node.js 有独立的 nextTick 队列与 V8 微任务队列。通常的 CJS 顶层或 I/O 回调边界，前者先清，后者再清；但 ESM 顶层本身已在微任务中执行，此时已排入该队列的 Promise 微任务可以先于 nextTick：

1. `process.nextTick` 队列（更高优先级）
2. Promise 微任务队列（`Promise.resolve().then(...)`）

```typescript
// 保存为 .cjs 执行（CommonJS 顶层）
const { setImmediate: setImmediateNode } = require('node:timers');

console.log('1: 同步代码');

setTimeout(() => console.log('2: setTimeout'), 0);

setImmediateNode(() => console.log('3: setImmediate'));

Promise.resolve().then(() => console.log('4: Promise.then'));

process.nextTick(() => console.log('5: process.nextTick'));

console.log('6: 同步代码结束');

// 输出顺序：
// 1: 同步代码
// 6: 同步代码结束
// 5: process.nextTick     ← 微任务，nextTick 队列先清空
// 4: Promise.then         ← 微任务，Promise 队列后清空
// 2 与 3 谁先没有固定保证。改为 ESM 顶层时，4 与 5 也可能反转，
// 因为 ESM 的执行已位于微任务队列中。
```

## setImmediate vs setTimeout 的顺序不确定性

在主模块顶层（非 I/O 回调内）调用 `setTimeout(fn, 0)` 和 `setImmediate(fn)` 时，两者的顺序是**不确定的**，取决于进程启动后的耗时与定时器精度：

```typescript
// 顶层调用 — 顺序不确定
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
// 可能输出 timeout → immediate，也可能 immediate → timeout

// 在 I/O 回调内调用 — 顺序确定，setImmediate 先于 setTimeout
import fs from 'fs';
fs.readFile('/etc/hostname', () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
  // 始终输出：immediate → timeout
  // 原因：readFile 回调在 poll 阶段执行，poll 阶段结束后下一个是 check 阶段
});
```

## libuv 线程池与 I/O 集成

[libuv 设计文档](https://docs.libuv.org/en/v1.x/design.html) 区分事件循环的 I/O polling 与线程池执行路径；文件系统等部分操作完成后再把回调交回事件循环，并非所有异步 I/O 都在池中执行。


虽然 JavaScript 运行在单线程，libuv 仍维护共享线程池处理部分阻塞工作；默认容量和允许范围随 Node/libuv 版本而变化，部署时应以当前运行时文档和压测为准，并可在进程启动前通过 `UV_THREADPOOL_SIZE` 调整。线程池常用于：

- 文件系统操作（`fs.readFile` 等）
- DNS 解析（`dns.lookup`）
- 部分异步加密操作（如 `crypto.pbkdf2`、`scrypt`）；同步哈希不会因使用 crypto 就自动去线程池
- 用户自定义的本地插件（Native Addons）

网络 I/O（TCP/UDP）直接使用操作系统的非阻塞 socket + `epoll`/`kqueue`/`IOCP`，不占用线程池。

```mermaid
sequenceDiagram
    participant JS as 主线程 (JS)
    participant LP as libuv 线程池
    participant OS as 操作系统内核

    JS->>OS: HTTP 请求 (非阻塞 socket)
    JS->>LP: fs.readFile (委托给线程池)
    Note over JS: 主线程继续执行其他事件
    OS-->>JS: 网络响应 (epoll 通知，poll 阶段)
    LP-->>JS: 文件读完 (线程池任务完成，poll 阶段)
```

## nextTick 洪泛导致的饥饿 (Starvation)

在通常的 JavaScript 回调边界处理 `process.nextTick` 队列，如果在 nextTick 回调内递归调用 `process.nextTick`，会造成**事件循环饥饿**——后续所有 I/O、定时器永远得不到执行：

```typescript
// 危险：无限 nextTick 递归，I/O 永远无法响应
function dangerousRecursion() {
  process.nextTick(dangerousRecursion); // 永远不会让出控制权
}
dangerousRecursion();

// 正确：需要递归处理时，用 setImmediate 让出给 I/O
function safeRecursion(items: string[], index = 0) {
  if (index >= items.length) return;
  processItem(items[index]);
  setImmediate(() => safeRecursion(items, index + 1)); // 每次迭代都允许 I/O 插入
}
```

## AI Agent 服务中的意义

在构建 AI Agent 后端时，事件循环健康度直接影响服务质量：

```typescript
import OpenAI from 'openai';

const client = new OpenAI();

// 正确：并发发起多个 LLM 调用，事件循环在等待响应时处理其他请求
async function parallelAgentCalls(prompts: string[]): Promise<string[]> {
  // Promise.all 让所有 HTTP 请求几乎同时发出，等待期间事件循环自由运转
  const results = await Promise.all(
    prompts.map(prompt =>
      client.chat.completions.create({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
      })
    )
  );
  return results.map(r => r.choices[0].message.content ?? '');
}

// 错误：在 LLM 回调中做大量 CPU 计算，阻塞事件循环
async function blockedHandler(prompt: string) {
  const result = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
  });
  // 假设这里有 200ms 的向量计算 — 阻塞期间其他所有请求卡住
  const embedding = computeEmbeddingSync(result.choices[0].message.content!);
  return embedding;
}
```

Agent 服务的吞吐量瓶颈往往不在 LLM 调用速度，而在于：
- 回调中是否有同步 CPU 操作（应移至 Worker Threads）
- nextTick/Promise 是否被滥用导致 I/O 响应延迟
- libuv 线程池是否被 `dns.lookup` 或文件操作耗尽

## 四种异步 API 对比

| API | 队列类型 | 执行时机 | 优先级 | 适用场景 |
|---|---|---|---|---|
| `process.nextTick(fn)` | 独立 nextTick 队列 | 当前操作栈退出后的检查点 | 常见 CJS / I/O 回调中先于 Promise | 确保回调在当前操作完成后、I/O 之前执行；错误传播 |
| `Promise.resolve().then(fn)` | V8 微任务队列 | 微任务检查点（ESM 顶层已有微任务在执行） | 受当前执行上下文影响 | 链式异步操作；async/await 底层机制 |
| `setTimeout(fn, 0)` | timers 队列（宏任务） | 下一次 timers 阶段（不精确） | 中 | 延迟执行；与浏览器兼容的异步代码 |
| `setImmediate(fn)` | check 队列（宏任务） | 当前 poll 阶段之后 | 中 | I/O 回调后立即执行；避免 setTimeout 不确定性 |

## 常见误解

**误解 1：`setTimeout(fn, 0)` 是"立即"执行**
实际上 Node.js 会将最小延迟截断为约 1ms，且必须等待 timers 阶段到来才执行，期间 poll 阶段可能阻塞数毫秒。

**误解 2：Promise 比 process.nextTick 更快**
不能脱离当前调用上下文比较：在 CJS 顶层和通常 I/O 回调边界 nextTick 先于 Promise；ESM 顶层已经运行在微任务队列中，Promise 可先执行。不能把这两类任务简单理解为每个阶段结束时全局固定的优先级。（参见 [Node.js event loop, timers, and process.nextTick](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)）

**误解 3：Node.js 完全是单线程的**
主线程（JavaScript 执行）是单线程，但 libuv 线程池、操作系统异步 I/O、以及 `worker_threads` 允许真正的多线程。

**误解 4：大量 async/await 会绕过事件循环**
`async/await` 是 Promise 的语法糖，每个 `await` 都会向 Promise 微任务队列注册一个延续，仍然完全受事件循环调度。

## 最佳实践

- **不要在热路径上滥用 `process.nextTick`**：频繁使用会推迟 I/O 响应，用 `queueMicrotask` 或 `Promise` 替代无特殊需求的场景。
- **CPU 密集操作移出主线程**：超过 ~10ms 的同步计算应放入 Worker Threads，否则影响所有并发请求的响应时间。
- **扩大 libuv 线程池**：如果 Agent 服务大量使用 `fs` 或 `crypto`，在确实测出线程池排队时，从默认容量逐步调优 `UV_THREADPOOL_SIZE`，同时看 CPU、内存、下游和尾延迟；不能保证 16 或更大一定改善。
- **监控事件循环延迟**：使用 `perf_hooks` 的 `monitorEventLoopDelay` 或 APM 工具（如 Clinic.js）检测 lag，及时发现阻塞操作。
- **I/O 回调内优先选 `setImmediate`**：顺序可预测，避免 `setTimeout(fn, 0)` 的不确定性。

## 面试重点

1. **描述事件循环六个阶段及各自的职责**，重点说清 poll 阶段的等待逻辑。
2. **微任务 vs 宏任务**：解释回调边界、CJS 与 ESM 顶层顺序差异，以及 nextTick 洪泛的危险。
3. **`setImmediate` vs `setTimeout(fn, 0)` 在 I/O 回调内为何顺序确定？** 答：I/O 回调在 poll 阶段执行，poll 之后紧接 check 阶段（setImmediate），再到定时器处理；关键是该 I/O 回调中新注册的 immediate 先执行，而不是给所有环境固定编号的轮次。
4. **libuv 线程池处理哪些操作？** 文件 I/O、DNS lookup、部分 crypto；网络 I/O 不走线程池。
5. **如何诊断事件循环阻塞？** 使用 `perf_hooks.monitorEventLoopDelay`、`--prof` 火焰图、或 Clinic.js Doctor。

## 练一练

### 高频考点题 1：timers 阶段

事件循环的 timers 阶段执行什么？

- A. 所有的文件 I/O 完成后的回调
- B. 进程退出前的清理逻辑
- C. 所有的 Promise 回调，不管是否到期
- D. 到期的定时器回调

**答案：D。** 「到期」是指达到设定的最短延迟，不保证精确按时执行。

### 高频考点题 2：单线程的优势

Node.js 单线程非阻塞 I/O 模型的核心优势是？

- A. 等 I/O 时可处理其他请求
- B. CPU 密集计算特别快
- C. 不需要操作系统支持
- D. 每个请求都会分配一个独立的线程

**答案：A。** 阻塞式每连接或每任务线程模型在高并发下可能增加调度与内存开销；Node.js 默认 JavaScript 主线程能在 I/O 等待期间处理其他事件。

### 高频考点题 3：idle / prepare

事件循环的 idle / prepare 阶段，用户代码会在这里执行吗？

- A. 会，用来执行 setImmediate
- B. 不会，仅供 libuv 内部使用
- C. 会，用来执行 process.nextTick
- D. 会，用来执行所有定时器

**答案：B。** setImmediate 在 check 阶段执行。

## 参考资料

- [Node.js event loop, timers, and process.nextTick](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Node.js process.nextTick API 与 queueMicrotask](https://nodejs.org/api/process.html#processnexttickcallback-args)
- [libuv design overview](https://docs.libuv.org/en/v1.x/design.html)
