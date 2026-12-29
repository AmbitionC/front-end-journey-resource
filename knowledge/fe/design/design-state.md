前端状态设计不是选择 Redux、Context 或某个 store，而是确定 source of truth、所有者、生命周期和同步协议。模型正确后，库只是承载方式；模型错误时，全局化只会扩大不一致。

![前端状态先按所有权分六类，每类写明例子、放在哪里、怎样同步。URL state 是筛选、分页这类可分享、可书签的状态，放在路由和 query string，前进后退自然同步。local UI state 是焦点、展开、弹窗，放在最近的组件里，不外传。form draft 是未提交的输入、dirty 和校验，由表单 owner 管理，提交后才进入服务端。client domain state 是只在客户端存在的跨组件流程，放 Context 或 store 并按变化频率拆分，通过事件和 selector 同步。server state 是远端实体的客户端副本，放 query cache，key 要包含请求参数和身份边界，按 stale、invalidate、refetch 管理新鲜度。external state 是浏览器 API、WebSocket 和第三方组件，经订阅适配层接入，卸载时清理。派生值不存第二份：fullName、过滤后列表、总价、完成数都是从单一真相源算出的 selector，昂贵时可以 memo，但 memo 不拥有真相。状态放在能覆盖所有消费者的最低 owner，只有跨远距离组件时才提升；全局不等于持久化，持久化也不等于权威](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/frontend-state-ownership-anim.dark.png)
*图：状态先按所有权分层；派生 selector 从单一真相源生成视图，server state 通过 stale/invalidate/refetch 管理时间维度。*

---

## 按所有权分类

先把状态放到正确领域：

- URL state：可分享、可书签、支持前进/后退的筛选与分页；
- local UI state：焦点、展开、临时选择、弹窗；
- form draft：尚未提交的输入、校验与 dirty 状态；
- client domain state：仅客户端拥有的跨组件业务流程；
- server state：远端实体、缓存、请求状态和失效时间；
- external state：浏览器 API、WebSocket、第三方 widget。

状态放在能覆盖所有消费者的最低公共 owner 中。只有跨远距离组件、需要独立订阅或跨页面保留时才提升到 Context/store。全局不等于持久化，持久化也不等于权威。

## 删除冗余与矛盾

[React 的 state structure 指南](https://react.dev/learn/choosing-the-state-structure)建议合并共同变化的状态，避免矛盾、冗余与重复，并让单一 owner 持有真相。

```tsx
// 不存 fullName；它可由当前 state 推导。
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');
const fullName = `${firstName} ${lastName}`.trim();
```

过滤后列表、总价和完成数量通常是 selector，不是第二份 state。昂贵计算可以 memoize，但 memo 不改变“派生值不拥有真相”的事实。

实体集合可规范化为 `byId + allIds`，关系只存 ID；selector 再组合视图。更新按不可变语义返回新引用，使订阅、缓存与调试能准确识别变化。

## 用状态机表达流程

多个 boolean 容易形成 `isLoading && isSuccess && hasError` 等非法组合。判别联合让状态与可用字段绑定：

```typescript
type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading'; requestId: string }
  | { status: 'success'; data: T; updatedAt: number }
  | { status: 'error'; error: Error; retryable: boolean };
```

事件定义允许的迁移。并发请求携带 requestId/版本，旧响应不能覆盖新结果；取消进入明确路径。乐观更新保存可回滚快照或补偿操作，失败时不能只靠“刷新一下”掩盖竞争。

复杂流程可以用 reducer：

```typescript
function reducer(state, event) {
  switch (event.type) {
    case 'request':
      return { status: 'loading', requestId: event.requestId };
    case 'resolve':
      if (state.status !== 'loading' || state.requestId !== event.requestId) return state;
      return { status: 'success', data: event.data, updatedAt: event.receivedAt }; // 时间在事件创建时采集，reducer 保持纯函数
    case 'reject':
      if (state.status !== 'loading' || state.requestId !== event.requestId) return state;
      return { status: 'error', error: event.error, retryable: event.retryable };
    default:
      return state;
  }
}
```

## 组件通信

父组件通过 props 传数据，通过回调接收事件；子组件不应读取未声明的隐式字段。跨层共享可使用 Context，但要按变化频率和责任拆分，避免一个高频大对象让所有消费者重渲染。

外部 store 的价值是独立订阅、统一事件与开发工具，不是绕过组件边界。选择库前写出 state schema、event、selector、持久化范围和清理规则；无法写清这些内容时，换库不会解决模型问题。

## Server state 有时间维度

[TanStack Query 的 defaults 文档](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)展示了 server cache 常见语义：数据可能立即视为 stale，窗口聚焦或网络恢复时 refetch，失败请求按策略 retry，inactive query 在一段时间后被回收。具体默认值随库版本变化，业务应显式决定：

- query key 是否完整包含请求参数与身份边界；
- stale time 与业务新鲜度要求；
- mutation 后 invalidate、直接更新还是乐观更新；
- 分页/游标如何合并；
- 权限变化、登出和租户切换时怎样清缓存；
- retry 是否会重复非幂等副作用。

server cache 是远端真相的客户端副本，不应与本地领域 state 复制同一实体再双向同步。

## URL 与持久化

刷新后必须保留不等于必须进 localStorage。可导航状态优先放 URL；离线大量数据用 IndexedDB；非敏感偏好可 localStorage；服务端会话由安全 Cookie 管理。

持久化 schema 带版本、迁移、过期和损坏回退。恢复后仍需权限与服务端校验，不能信任旧缓存继续执行高权限动作。多个标签页同步要定义冲突策略和时间顺序，而不只是监听 storage event。

## 验收状态模型

列出所有 state、event 与 side effect，检查：

- 是否存在能推导却重复保存的字段；
- 非法状态能否被类型或 reducer 排除；
- 快速连续请求、取消、失败重试和卸载；
- 离线、恢复、权限变化和跨标签冲突；
- 持久化迁移与损坏数据；
- selector 是否纯净，side effect 是否位于明确边界。

好的状态模型让非法组合难以表达，让每个事件只有可解释的迁移，并让 server data 的新鲜度与失效成为显式策略。

## 路由也是状态：URL、历史与宿主边界

浏览器客户端路由把 URL 映射到页面状态。History 方式可用 pushState/replaceState 写入记录、popstate 响应前进后退；hash 方式利用片段变化。pushState 自身不会派发 popstate，路由器须自行更新视图；直接刷新路径还需要服务端返回正确入口。[WHATWG 历史与导航规则](https://html.spec.whatwg.org/multipage/browsing-the-web.html)定义底层合同。

可分享的资源 ID、筛选条件放 URL，暂存 UI 状态留组件或 store；敏感令牌不要放查询串。路由守卫不替代服务端授权，切换用户或租户时还要清理对应缓存。

状态原则也适用于 Native/Lynx，但运行宿主不同：Native 通常指平台原生 UI；[Lynx 官方快速开始](https://lynxjs.org/guide/start/quick-start.html)展示跨平台 UI 的运行方式。浏览器的 localStorage、History 或 DOM API 不能直接当作原生存储与导航实现。先确认宿主，临时状态放内存，需要跨启动恢复时采用该平台支持的持久化接口并定义有效期。未确认的产品名称不按读音猜测。

### 从数据下发到界面刷新：一条完整链路

服务端数据变成屏幕上的变化，要经过六步，每一步都可能出错：

1. **接收与解析**：检查状态码，把响应解析成对象；解析失败走错误状态，不要把半截数据写进去。
2. **校验与转换**：按约定检查字段，把接口结构转成页面需要的结构，例如分转成元、时间戳转成展示文本所需的值。
3. **写入状态**：核对请求编号或版本，只有最新的请求才能写；旧响应晚到就丢弃。
4. **找出要更新的部分**：框架决定哪些组件受影响，重新计算界面描述。
5. **提交更新**：把新旧界面的差异应用到真实的 DOM 或原生视图上。
6. **布局与绘制**：浏览器或宿主计算位置、绘制并合成。后半段见[浏览器导航与渲染](../browser/browser-navigation-rendering.md)。

第 4、5 步怎样知道「哪里变了」，常见有两种架构：

| | React：显式更新 + diff | Vue：依赖追踪 + patch |
| --- | --- | --- |
| 怎样触发 | 调用 `setState`，把更新排队 | 写入响应式数据，触发读过它的副作用 |
| 重新计算什么 | 默认重新渲染该组件及其子组件 | 重跑依赖该数据的组件渲染 |
| 怎样落到界面 | 对比前后结果，提交有差异的节点 | 对比新旧虚拟 DOM，编译期标记可跳过静态部分 |

React 官方把过程分为[触发、渲染、提交](https://react.dev/learn/render-and-commit)三步：「渲染」只是调用组件函数算出结果，不等于改 DOM，算出来没有差异就不会动 DOM。Vue 的组件渲染是一个响应式副作用，[渲染时读到的数据会被记录，变化后重新运行并 patch](https://vuejs.org/guide/extras/rendering-mechanism.html)。不管哪一种，状态都要有唯一的所有者，界面由状态推出。

两个高频坑：

- **列表 key 要稳定**：[React 要求 key 在兄弟节点中唯一且不改变](https://react.dev/learn/rendering-lists)。用会变的下标当 key，插入或排序后，输入框内容、展开状态会跑到别的条目上。
- **异步结果会乱序**：先发的请求可能后回来。给请求编号并在成功/失败两个写状态路径前核对，同时可在发新请求时取消旧的以释放资源；取消未必被底层及时遵守。

例如商品页先请求规格 A，用户立刻切到规格 B，B 先返回、A 后返回。没有第 3 步的核对，页面会显示 B 的选中态和 A 的价格。

### Vue 响应式数据如何保存

[Vue 3 响应式核心 API](https://vuejs.org/api/reactivity-core.html)中 ref 用 `.value` 包装值，reactive 为对象建立响应式代理；computed 从依赖计算派生值，变化后由框架调度相关消费更新。reactive 不是任意原始值的包装器，把对象字段解构成普通变量可能失去响应式连接，应按需要保留引用或使用对应接口。共享 composable 代码不意味着每次调用共享同一状态实例；持久化又是独立合同，刷新后恢复需要序列化、版本与授权边界。

## 练一练

### 高频考点题 1：筛选条件放哪

列表的筛选条件和分页需要可分享、能用浏览器前进后退，应该放在？

- A. 组件的 local state
- B. 全局 Redux store
- C. URL
- D. localStorage

**答案：C。** URL state 天然支持分享、书签和前进后退；状态要先按所有权分类再选存放位置。

### 高频考点题 2：多个布尔值

用 isLoading、isSuccess、hasError 三个布尔值表示请求状态，问题是？

- A. 布尔值太占内存
- B. 可能出现互相矛盾的非法组合
- C. 布尔值无法触发渲染
- D. React 不支持布尔 state

**答案：B。** 用判别联合或状态机把状态和可用字段绑定，事件定义允许的迁移。

### 高频考点题 3：总价存不存

购物车的总价应该怎样处理？

- A. 由商品列表算出，不另存 state
- B. 单独存一份 state，每次改动同步更新
- C. 存到后端，每次刷新页面时再重新获取
- D. 存进 Context，供全局修改

**答案：A。** 过滤后的列表、总价、完成数量通常是 selector；memo 可以缓存，但派生值不拥有真相。

## 参考资料

- [React choosing the state structure](https://react.dev/learn/choosing-the-state-structure)
- [React：Render and Commit](https://react.dev/learn/render-and-commit)
- [React：Rendering Lists，key 的规则](https://react.dev/learn/rendering-lists)
- [Vue：Rendering Mechanism](https://vuejs.org/guide/extras/rendering-mechanism.html)
- [TanStack Query important defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节全栈实习：Session、权限与前端基础](../../../interview/bytedance/base/bytedance-base-46.md)
- [字节财经保险 AI 全栈实习一面：项目设计、AI Coding 与 Diff](../../../interview/bytedance/base/bytedance-base-34.md)
- [字节全栈一二面：调度器、流式恢复与浏览器网络](../../../interview/bytedance/base/bytedance-base-53.md)
- [字节全栈：预请求、列表复用与 ThreadLocal](../../../interview/bytedance/base/bytedance-base-44.md)
<!-- interview-source-history:end -->
