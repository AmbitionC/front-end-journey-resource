React 函数组件每次渲染都用当次 props 与 state 计算 UI 快照。Hook 让 React 在多次渲染之间关联状态槽位，并在 commit 后与外部系统同步；它们不是普通工具函数，也不能按条件随意调用。

![React 函数组件的一轮更新。顶部：Hook 只能在组件或自定义 Hook 顶层调用，React 按调用顺序认出第一个 useState、第二个 useState、useEffect、自定义 Hook 各自的状态槽位，所以不能放进条件、循环或提前 return 之后。主流程：事件处理器调用 setter，只是请求下一次渲染；更新进入队列，函数式 updater 依次拿到最新待处理值；render 用当次 props 和 state 算出 UI 快照，是纯计算；commit 把变化更新到 DOM；之后若依赖变化，Effect 先用旧值运行 cleanup，再用新值运行 setup。同一次 render 里 count 是快照，写两次 setCount(count + 1) 只加 1。下方区分两类：不需要 Effect 的情况，render 里能算的直接算、贵了再 memo，用户点击引发的提交放进事件处理器，不写「A 变了就 set B」的 Effect；需要 Effect 的是同步外部系统，比如连 WebSocket、订阅浏览器 API、控制非 React 组件、发曝光事件，setup 做什么 cleanup 就撤销什么。其他 Hook：useRef 改值不触发重新渲染，useReducer 适合多个事件驱动同一个状态机，useMemo 和 useCallback 只是性能优化，要先用 Profiler 证明值得](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/react-render-state-effect-cycle-anim.dark.png)
*图：顶部是 Hook 顺序和状态槽位；中间是一次更新从事件到 Effect 的顺序；下面区分可以直接计算的数据和真正需要 Effect 同步的外部系统。*

---

## State 是一次渲染的快照

[useState 文档](https://react.dev/reference/react/useState)说明 setter 会请求下一次渲染，不会修改当前函数中的 state 变量：

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  function incrementTwice() {
    setCount(current => current + 1);
    setCount(current => current + 1);
  }

  return <button onClick={incrementTwice}>{count}</button>;
}
```

两个函数式 updater 按队列依次接收最新待处理状态，所以增加 2。如果写两次 `setCount(count + 1)`，两个表达式都捕获同一次 render 的 count，不能据此推导为增加 2。

对象和数组 state 按不可变方式更新。React 用新引用表达变化；原地修改后再传回同一对象会让调试、memo 和并发渲染边界失去可靠信号。

## 状态型 Hook 调用顺序必须稳定

[Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)要求 Hook 只在 React 函数组件或自定义 Hook 顶层调用，不能位于条件、循环、事件函数或提前 return 之后。React 按调用顺序把 `useState`、`useEffect` 等对应到组件内部槽位；某次渲染跳过普通 Hook 会让后续槽位错位。React 的特殊 `use(resource)` API 可在条件和循环中调用，但仍须遵守组件或自定义 Hook 边界，不能放在 try/catch 中；上图仅说明依赖顺序的普通 Hook。

自定义 Hook 用于复用状态逻辑，不共享同一份状态实例。每个调用者获得自己的 state 与 Effect；若要共享数据，需要共同 owner、Context 或外部 store。

## Effect 同步外部系统

[useEffect 文档](https://react.dev/reference/react/useEffect)把 Effect 定义为组件与外部系统的同步。依赖发生变化的 commit 后，React 先用旧值运行 cleanup，再用新值运行 setup；组件卸载时再执行最后一次 cleanup。依赖不变时才跳过重新同步。

```tsx
useEffect(() => {
  const controller = new AbortController();
  let active = true;

  loadUser(userId, { signal: controller.signal })
    .then(value => { if (active) setUser(value); })
    .catch(error => {
      if (active && error.name !== 'AbortError') setError(error);
    });

  return () => { active = false; controller.abort(); };
}, [userId]);
```

即使客户端没有及时遵守 AbortSignal 或后续异步步骤已经完成，active 标记也会拒绝旧 Effect 的结果写入。若需跨请求统一状态治理，可再采用请求序号或数据层缓存。依赖数组不是人工挑选的“触发条件”，而是 setup/cleanup 使用的所有响应式值。修复 lint 警告应重构闭包、把非响应式逻辑移出组件或使用函数式更新，不能随意删除依赖。

## 什么时候不需要 Effect

能在 render 中从 props/state 计算的值直接计算；昂贵时再 memoize。用户点击引发的提交放在事件处理器，因为事件提供明确意图。只为“state A 变化后 set state B”写 Effect，常导致额外 render 和短暂不一致。

```tsx
// 不需要 Effect 和第二份 state。
const visibleItems = items.filter(item => item.name.includes(query));
```

Effect 适合连接 WebSocket、订阅浏览器 API、控制非 React widget、发送曝光事件等。setup 做什么，cleanup 就撤销什么；开发 Strict Mode 中额外的 setup/cleanup 循环用于暴露不对称逻辑。

## Context、Reducer、Ref 与 Memo

`useContext` 读取最近 Provider 的值。高频变化的大对象 Context 会使所有消费者重新渲染，应按责任拆分并保持 value 稳定，而不是把所有状态塞进一个 Provider。

`useReducer` 适合多个事件驱动同一状态机：reducer 接收 state/action 并返回新 state，便于集中验证合法迁移。它不是因为“字段多”就必然优于 useState。

`useRef` 保存跨渲染的可变值且修改不会触发 render，适合 DOM、timer ID 与外部实例。屏幕上要响应变化的数据应是 state。

`useMemo` 与 `useCallback` 是性能优化，不是语义保证。只有昂贵计算、memoized child 或稳定依赖边界确有收益时使用，并以 Profiler 验证；给每个函数加 useCallback 会增加依赖维护成本。

## 组件设计步骤

1. 先写纯 render：相同 props/state 得到相同 UI。
2. 找到最小 state，删除可推导与重复字段。
3. 把用户意图放入事件处理器。
4. 列出真正的外部系统，为每个 setup 写对称 cleanup。
5. 运行 Hooks lint，并测试依赖变化、快速切换、卸载与失败。
6. 最后才用 profiler 决定 memo。

这套顺序把 Hook 从 API 清单变成渲染模型：state 驱动下一快照，commit 更新宿主，Effect 只负责外部同步。

## 练一练

### 高频考点题 1：连续 setCount

count 为 0 时，点击事件里连续写两次 setCount(count + 1)，结果是？

- A. 变成 2
- B. 抛出错误
- C. 变成 0
- D. 变成 1

**答案：D。** 两次表达式捕获的是同一次渲染的 count；改用函数式 updater，两次会依次累加得到 2。

### 高频考点题 2：Hook 放在条件里

为什么不能在 if 语句里调用 useState？

- A. React 依赖调用顺序关联状态槽位
- B. 会让组件变慢
- C. useState 只能在 class 组件中用
- D. if 语句里不能写函数调用

**答案：A。** Hook 必须在函数组件或自定义 Hook 顶层调用，保证每次渲染调用顺序一致。

### 高频考点题 3：ref 和 state

计时器 ID 应该存在 useRef 还是 useState？

- A. useRef，修改不会触发渲染
- B. useState，因为它会持久化
- C. 都不行，只能存在模块级的全局变量里
- D. useMemo，因为它会缓存

**答案：A。** 屏幕上要响应变化的数据才放 state；DOM、计时器 ID 和外部实例适合放 ref。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent：任务取消、Spring 配置与并发执行](../../../interview/bytedance/base/bytedance-base-45.md)
<!-- interview-source-history:end -->

## 参考资料

- [React useState reference](https://react.dev/reference/react/useState)
- [React useEffect reference](https://react.dev/reference/react/useEffect)
- [React Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)
