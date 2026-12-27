切换待办页的主题，搜索词没变，列表却又筛了一遍。`useMemo` 能省去重复筛选，`useCallback` 能把上次那个函数交给子组件。子组件能否跳过这次渲染，还要看它收到的其他参数。去掉这两个 Hook，筛选结果和提交目标都该照样正确。

先看图中间一行。假设没有启用 React Compiler，子组件用了默认的 `memo`，除了回调以外的 props、子组件自己的状态和读到的 context 都没变。观察换一个回调引用会怎样。

![无 React Compiler 且父组件重新创建子元素的示例。新建对象或函数引用可能使 memo 浅比较不通过；依赖不变时可复用引用，其他 props、state、context 不变时 memo 子组件通常跳过渲染；普通子组件通常仍渲染，但稳定引用可能另有用途。useMemo 也可能省去重复计算；render 不等于 commit。依赖写全，结合实际命中和交互耗时，再用 Profiler 判断。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/usecallback-usememo-memo-compare-anim-v2.dark.png)
*父组件再次执行，页面未必有变化。下游比较引用时，稳定的回调才有机会帮它少做工作。即便没人比较，`useMemo` 也可能省下计算本身。*

## 先理解 React 的工作

父组件状态更新会调用父组件函数，并通常递归计算子树。render 是计算下一棵 UI，commit 才把差异应用到 DOM。组件函数再次执行不等于 DOM 全部重建；盲目阻止 render 可能比计算本身更贵。

常见慢因是昂贵计算、过大的组件树、状态放得太高、Effect 循环、列表 key 不稳定或事件触发过频。先用 React DevTools Profiler 看哪些组件慢、为何 render 和 commit 多久，不凭感觉给所有函数包 Hook。

## `useMemo` 缓存计算结果

下面是函数组件顶层的片段，假设已从 React 导入两个 Hook，`filterTodos` 是组件外的纯函数。[React useMemo](https://react.dev/reference/react/useMemo) 用 `Object.is` 逐项比较本次和上次渲染的依赖。

```jsx
const visibleTodos = useMemo(
  () => filterTodos(todos, query),
  [todos, query]
);
```

假设列表是“买茶、买米”，搜索词是“茶”。第一次筛出“买茶”。只切换主题，`todos` 仍指向原数组，`query` 也没变，缓存还在就能直接复用上次的结果。只把 `todos` 换成内容相同的 `[...todos]`，引用变了，就得重新筛一遍。结果相同，做的工作却不同。

这适合昂贵的纯计算，或为 `memo` 子组件提供稳定对象。像 `a + b` 这样便宜的计算往往不值得。组件首次挂载就挂起时，React 可以丢弃缓存。即便重新计算，业务结果也应正确。

计算函数在 render 期间执行，必须纯净，不能发请求、改 DOM 或修改输入数组。开发 Strict Mode 可能重复调用以发现副作用；有副作用的 memo 是 bug，不是 Strict Mode 问题。

## `useCallback` 缓存函数身份

[React useCallback](https://react.dev/reference/react/useCallback) 返回函数引用，React 不会在这里替你调用 `save`。假设 `save` 从模块导入，`projectId` 来自组件的 props。

```jsx
const handleSubmit = useCallback((payload) => {
  save(projectId, payload);
}, [projectId]);
```

项目从 A 切到 B，`[projectId]` 变了，提交时就会用 B。若误写成 `[]` 且旧回调仍被复用，页面已经显示 B，提交的却是 A。若 `save` 也从 props 传入，它同样要写进依赖。

传给 `memo` 子组件时，稳定的函数引用能让这个 prop 的比较通过。如果其他 Hook 依赖这个函数，稳定引用也有用。例如订阅条件没变，Effect 就不必因为换了一个函数而重新订阅。

## `memo` 与引用稳定必须配套

[`React.memo`](https://react.dev/reference/react/memo) 默认逐个用 `Object.is` 比较 props。即使回调稳定，每次新传 `options={{}}` 也会让比较失败。所有 props 都相等，React 通常可以跳过这次由父组件引起的渲染，但没有保证。子组件自身的状态或它读取的 context 变化时，仍会触发渲染。

自定义 comparator 必须比较所有影响渲染的 prop，包括函数闭包；漏掉会让子组件看到陈旧 handler。深比较可能比重新 render 更慢，并在数据结构增长时突然恶化。

能让子组件只接收 `selected` 这个布尔值，就不必把整条记录传给它。把状态放到最靠近使用方的组件，或用 `children` 传入子树，也能减少无关更新。

## Dependency 与闭包

把回调读取的响应式值写进依赖，避免它一直读到旧值（stale closure）。看到 `exhaustive-deps` 提示时，先分清回调要读取旧列表，还是只要告诉 React 怎么更新列表。

例如在支持 `crypto.randomUUID()` 的环境中，`addTodo` 在点击时调用，`setTodos` 是 `useState` 返回的稳定更新函数。

```jsx
const addTodo = useCallback((text) => {
  const item = { id: crypto.randomUUID(), text };
  setTodos(list => [...list, item]);
}, []);
```

每次点击先创建一条待办，再把更新函数交给 React。React 会把待处理的列表传给它，所以回调不用捕获 `todos`。开发环境下，[严格模式可能调用两次更新函数](https://react.dev/reference/react/useState#my-initializer-or-updater-function-runs-twice)，丢弃其中一次的结果。同一次点击、同一份列表，两次算出的待办 ID 应相同。若在 `list => …` 里面生成随机 ID，这一点就无法保证。

`useRef` 可保存不驱动 render 的可变值，却不应成为逃避依赖的隐藏状态库。

## Effects 往往是性能根因

Effect 中同步 setState 会产生额外 render；对象/函数依赖每次变化会重复订阅。若某值可从 props/state 直接推导，就在 render 计算，必要时 useMemo，而不是 Effect + state 复制。

把只在事件发生时做的工作放事件 handler，不放观察某个布尔 state 的 Effect。网络请求使用专门数据层、缓存和取消，memoize 请求函数并不会自动避免重复请求。

## React Compiler 的影响

[React Compiler](https://react.dev/learn/react-compiler/introduction) 在构建时工作。项目启用了它，且这段组件代码确实被编译优化时，值、函数和子组件都可能自动得到复用。仅凭 React 版本不能判定这项优化已生效。纯渲染、正确依赖和性能测量仍然重要。

库 API 不应强迫消费者为每个 handler 手工 useCallback 才能正确。若组件性能依赖稳定 prop，在文档说明并考虑内部架构。

## 什么时候删掉 memoization

对比同一个交互优化前后的耗时。若依赖每次都变，或者计算很便宜、下游也不依赖引用，测下来没有收益就可以删掉缓存。即便搜索词经常变，也要看两次输入之间有没有大量无关更新，能省下多少筛选工作。

列表性能还可能由虚拟化、图片、布局和 DOM 数量主导。memo 不能修复不稳定 key；key 变化会 remount，缓存引用也无效。

## 验证清单

用代表性数据和生产构建对比操作延迟。若用 React 的 [`<Profiler>`](https://react.dev/reference/react/Profiler) 测量子树，普通生产构建默认关闭这项分析，需要使用启用了 profiling 的构建。`actualDuration` 是本次更新中子树花在渲染上的时间，`commitTime` 是提交时刻。另测依赖变化后值和回调是否更新、严格模式下是否保持纯净、自定义比较器有没有漏掉 prop。

判断是否使用两个 Hook 的简短路径是：这里真的慢吗？昂贵的是哪个计算/子树？下游是否依赖引用相等？依赖是否正确？Profiler 是否证明净收益？任一答案不清楚，就先保持简单。

## 练一练

### 高频考点题 1：useCallback 缓存什么

useCallback 缓存的是什么？

- A. 函数调用的返回值
- B. 组件的渲染结果
- C. 函数本身的引用
- D. 网络请求的响应

**答案：C。** useMemo 缓存计算结果，useCallback 缓存函数身份；它们都只在依赖不变时复用。

### 高频考点题 2：单独使用 useCallback

未启用 React Compiler，父组件每次重新渲染时都新建普通子组件元素（没有 React.memo，也没有其他自动跳过的机制），并传入 useCallback 包过的函数。子组件还会重新渲染吗？

- A. 不会，useCallback 阻止了渲染
- B. 不会，函数引用没变就不渲染
- C. 通常会，useCallback 本身不阻止子组件渲染
- D. 只有首次会渲染

**答案：C。** memo 浅比较 props，其他条件不变时，稳定引用可使子组件通常跳过渲染。没有下游比较，useMemo 在依赖不变时本身仍可能省去重复计算。

### 高频考点题 3：遗漏依赖

useCallback 的依赖数组漏写了它读取的 state，如果只有这个 state 变化、其他依赖不变且仍复用原回调，会怎样？

- A. 没有影响
- B. 组件会无限重新渲染
- C. 回调捕获旧值，形成过期闭包
- D. React 会自动补上依赖

**答案：C。** 回调内读取的响应式值都应进入依赖；只有逻辑确实基于最新状态时，才可以改用函数式 updater 去掉依赖。

## 参考资料

- [React：useMemo](https://react.dev/reference/react/useMemo)
- [React：useCallback](https://react.dev/reference/react/useCallback)
