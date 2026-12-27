图里的代码先登记了一个 0 毫秒定时器 B，最后才写 `console.log('F')`。为什么 F 和执行 C 时才安排的 D 都能赶在 B 前面？读图时先看左下角的代码，试着把每次打印放到右边对应的位置。

> **30 秒答法**：在普通浏览器脚本里，同步代码先跑完。浏览器在微任务检查点按入队顺序处理微任务，包括这期间新加的微任务。给已兑现的 Promise 注册 `then`、调用 `queueMicrotask` 都能把回调排进微任务队列。定时器回调要等后续任务，所以这里 D 先于 B。等待的 Promise 敲定（fulfilled 或 rejected）后，恢复执行或抛错的后续代码通过微任务调度；微任务检查点后浏览器才可能获得渲染机会，不保证每轮绘制。微任务一直加下去，后面的任务和绘制就可能一直等。

![浏览器一轮事件循环：取一个 task，执行 JavaScript 直到调用栈为空，清空 microtask 队列且期间新加入的也在本轮执行，然后宿主可能更新渲染，再进入下一轮；示例代码同步阶段输出 A F，microtask 阶段输出 C E D，下一个 task 输出 B](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/browser-event-loop-queues-anim-v2.dark.png)
*图：task → microtask checkpoint → possible render 是一轮关键顺序；microtask 中继续入队会延迟后续 task 与绘制。*

---

## 一轮事件循环

[HTML Standard 的 event loop 算法](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops)区分 task queue、microtask queue 与更新渲染的处理步骤。简化理解为：

1. 从合适的 task queue 选择一个可运行 task；
2. 运行这个任务的步骤，其中的同步 JavaScript 按调用顺序执行；
3. 执行 microtask checkpoint，持续处理队列中新加入的 microtask；
4. 宿主在合适时机可能更新渲染；
5. 开始下一轮。

图里画的是这段脚本的简化过程。按 HTML 规范，脚本执行完做清理时，如果 JavaScript 执行上下文栈已空，也要执行微任务检查点。若检查点正在进行，就不会再嵌套开启一个。不能把每次函数返回都当成一次调度，也不能从日志推断浏览器一定画了一帧。

计时器、用户交互与网络事件可以来自不同 task source（任务来源），规范不会承诺所有 task 共用一个先进先出队列。`setTimeout(fn, 0)` 只是让回调在满足最小延迟后成为未来 task 的候选，不是立即执行。

## Promise Job 与 microtask

[ECMAScript Jobs 规范](https://tc39.es/ecma262/multipage/executable-code-and-execution-contexts.html#sec-jobs-and-job-queues)定义 Promise reaction 等 Job 的抽象，浏览器把相关 Job 接入 microtask 机制。`queueMicrotask` 也直接安排 microtask。

```javascript
console.log('A');

setTimeout(() => console.log('B'), 0);

queueMicrotask(() => {
  console.log('C');
  queueMicrotask(() => console.log('D'));
});

Promise.resolve().then(() => console.log('E'));
console.log('F');
```

同步阶段输出 `A F`，微任务队列里依次是 C、E。检查点先取出 C，它把 D 加到队尾，队列就变成 `E → D`。等两者都跑完，定时器回调才有机会执行，合起来是 `A F C E D B`。

现在让两个定时器竞争。下面是同一个活动页面里单独运行的普通脚本，两个定时器都没有被取消。打印 C 的那一行写在 B 前面，C 会排在哪儿？

```javascript
console.log('A');
setTimeout(() => {
  Promise.resolve().then(() => console.log('C'));
  console.log('B');
}, 0);
setTimeout(() => console.log('E'), 0);
console.log('D');
```

先打印 `A D`。第一个定时器回调运行时才安排 C，随后同步打印 B。到微任务检查点，C 就能在另一个定时器 E 之前执行，结果是 `A D B C E`。

只换掉安排 C 的那一行，再试两次：

- 直接写 `console.log('C')`，得到 `A D C B E`。C 跟 B 同步执行，写在前面就先打印。
- 写成 `setTimeout(() => console.log('C'), 0)`，得到 `A D B E C`。这次 C 也得等一个任务，三个定时器都在同一个窗口，延时相同，E 登记得比 C 早。

去掉 E，使用 `then` 和新定时器都会让 B 先于 C，光看这两个字母就分不出来了。这里的先后依据是 [HTML 的计时器排序规则](https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers)和同一计时器任务来源。换成等待网络结果的 Promise，`then` 先登记，等它兑现才会安排成功回调，C 就未必能赶在 E 前。

## 必考题：async/await 混合输出

```javascript
async function async1() {
  console.log('async1 start');
  await async2();
  console.log('async1 end');
}
async function async2() {
  console.log('async2');
}
console.log('script start');
setTimeout(() => console.log('setTimeout'), 0);
async1();
new Promise((resolve) => {
  console.log('promise1');
  resolve();
}).then(() => console.log('promise2'));
console.log('script end');
```

输出：`script start → async1 start → async2 → promise1 → script end → async1 end → promise2 → setTimeout`

一步步推：

1. 脚本先打印 `script start`，登记定时器。满足等待条件后，浏览器才把回调排成任务。
2. 调用 `async1`，打印 `async1 start`。`await async2()` 先调用 `async2`，同步打印 `async2`。它返回的 Promise 已兑现，恢复 `async1` 的微任务这时就能入队。
3. `new Promise` 的执行器是同步的，打印 `promise1`；`resolve()` 后 `then` 回调进入 microtask 队列。
4. 打印 `script end`，这段同步脚本结束。
5. 清空 microtask：按入队顺序打印 `async1 end`、`promise2`。
6. 稍后执行定时器任务，打印 `setTimeout`。

`new Promise` 的执行器会立即运行。`await` 先求出右侧表达式的值，再暂停当前异步函数。即使 `foo` 是普通同步函数，`await foo()` 也要看返回值。返回数字时可以马上安排恢复执行的微任务，返回仍在等待网络响应的 Promise 时就要等它有了结果才安排。

## Microtask starvation

microtask checkpoint 通常持续到队列为空。如果每个 microtask 都再安排一个 microtask，浏览器会一直处理它们，后续 task 与渲染长期得不到机会：

```javascript
function starve() {
  queueMicrotask(starve);
}
```

因此 microtask 适合在当前同步阶段结束后快速收敛状态，不适合拆分重计算。要让输入或渲染得到机会，应跨 task 主动 yield，或把 CPU 密集工作移动到 Worker。

## Rendering 与 requestAnimationFrame

`requestAnimationFrame` 回调属于浏览器更新渲染的处理时机，适合在下一次绘制前计算视觉状态。它不是普通 microtask，也不保证固定 16.7ms；后台标签、屏幕刷新率和主线程负载都会改变节奏。

读写布局时可在同一帧批量读取，再批量写入，减少强制同步布局。动画中若一个回调运行太久，仍会丢帧；使用 rAF 并不自动消除长任务。

## 浏览器与 Node.js 不同

ECMAScript 只定义 Promise Job 这类语言层面的概念，事件循环由宿主环境实现。Node.js 基于 libuv，一轮循环分成多个阶段，面试常问的区别：

| | 浏览器 | Node.js |
| --- | --- | --- |
| 循环结构 | task → 清空 microtask → 可能渲染 | timers → poll（I/O）→ check（setImmediate）等阶段 |
| 特殊队列 | 无 | `process.nextTick` 队列：在 CommonJS 脚本里通常先于 Promise 回调执行；在 ES 模块（.mjs）顶层，Promise 回调会先执行 |
| 渲染 | 有 requestAnimationFrame 和渲染时机 | 无渲染 |
| 典型追问 | Promise 和 setTimeout 谁先 | setTimeout(0) 和 setImmediate 谁先 |

[Node 11](https://nodejs.org/en/blog/release/v11.0.0) 起，每个 timer 或 immediate 回调后都会处理 nextTick 队列，随后处理微任务。具体顺序还要看 [Node 的模块环境](https://nodejs.org/api/process.html#when-to-use-queuemicrotask-vs-processnexttick)和[事件循环阶段](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)。`setTimeout(0)` 和 `setImmediate` 在主模块里的先后不确定，但放在 I/O 回调里时 `setImmediate` 一定先执行，因为 poll 阶段之后紧接着就是 check 阶段。

## 排查卡顿

在 DevTools Performance 中先定位 long task，再展开同步调用栈、microtask 链、style/layout 与 paint。一个大任务拆成数千 Promise callback 仍可能阻塞同一 checkpoint；真正的优化包括减少工作、分帧、Worker、虚拟化和避免重复布局。

测试异步顺序时不要只依赖固定 sleep。将关键回调记录到数组，等待明确事件或可控 scheduler，再断言相对顺序；对渲染还要用浏览器环境而不是只在 Node 测试。

## 小结

浏览器每轮执行一个 task、完成 microtask checkpoint，并在合适时机更新渲染。同步长任务和无限 microtask 都会阻塞 UI。正确推导依赖实际入队时机与宿主规则，而不是“宏任务/微任务优先级”的口号。

## 练一练

### 高频考点题 1：输出顺序

下面代码依次执行 console.log(1)、setTimeout 打印 2、Promise.resolve().then 打印 3、console.log(4)，输出顺序是？

- A. 1 2 3 4
- B. 1 4 3 2
- C. 1 3 4 2
- D. 1 4 2 3

**答案：B。** 同步代码先执行；当前 task 结束后清空微任务；setTimeout 回调在之后的 task 中运行。

### 高频考点题 2：await 之后

async 函数中执行 await foo()，foo 是同步函数，await 之后的代码何时执行？

- A. foo 执行完立即同步执行
- B. 放到下一个 setTimeout 里执行
- C. 作为微任务，在当前同步代码结束后执行
- D. 等页面渲染完成后执行

**答案：C。** foo 会先同步执行，await 之后的代码被放进微任务队列。

### 高频考点题 3：微任务里加微任务

微任务执行时又创建了新的微任务，新的微任务什么时候执行？

- A. 下一轮事件循环
- B. 同一个检查点里接着执行
- C. 等页面完成下一次渲染之后再执行
- D. 永远不会执行

**答案：B。** checkpoint 会持续处理新加入的微任务，所以无限递归创建微任务会饿死 timer 和渲染。

## 参考资料

- [HTML Standard: Event loops](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops)
- [ECMAScript Jobs and Job Queues](https://tc39.es/ecma262/multipage/executable-code-and-execution-contexts.html#sec-jobs-and-job-queues)
- [ECMAScript：PerformPromiseThen](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-performpromisethen) 与 [Await](https://tc39.es/ecma262/multipage/control-abstraction-objects.html#sec-await)
- [HTML Standard：浏览器如何调度 Promise Job](https://html.spec.whatwg.org/multipage/webappapis.html#hostenqueuepromisejob)

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [字节全栈实习：Session、权限与前端基础](../../../interview/bytedance/base/bytedance-base-46.md)
- [字节财经保险 AI 全栈实习一面：项目设计、AI Coding 与 Diff](../../../interview/bytedance/base/bytedance-base-34.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [字节剪映 AI 前端一面：Agent 运行时、MCP 与性能](../../../interview/bytedance/base/bytedance-base-30.md)
- [网易云音乐全栈一面：JavaScript、排序与 RAG](../../../interview/netease/fullstack/netease-fullstack-2.md)
<!-- interview-source-history:end -->
