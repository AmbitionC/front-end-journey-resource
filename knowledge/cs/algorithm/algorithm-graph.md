图把“对象”和“关系”作为一等公民。选算法前先识别有向/无向、加权/无权、是否可能有负权、是否应为 DAG，以及图是否稀疏。BFS、DFS、拓扑排序和最短路回答的是不同问题，不能因为都能遍历就互换。

![左侧 BFS 在无向无权图上从 A 分层：A，B 和 C，D，E；中间 DFS 首次访问顺序 A B D C E，访问 E 前从 C 回溯到 D；右侧另一张有向无环图 A 到 C、B 到 C、C 到 D，A 和 B 可交换顺序](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-graph-traversal-topo-anim.dark.png)
*图：左、中两图仅有 AB、AC、BD、CD、DE 五条无向边；BFS 按边数分层，DFS 标记首次访问次序，序列相邻不代表存在直接边。右图是另一张有向图，A、B 可交换顺序，但都必须先于 C。加权最短路的条件另见下文。*

## 表示决定基础成本

邻接表为每个点保存出边，空间 O(V+E)，适合稀疏图；邻接矩阵空间 O(V²)，判断任意边 O(1)，适合稠密小图。无向边通常在两个方向各存一次，计算 E 时需说明口径。

节点 ID 映射为连续整数能提高数组和缓存效率；业务属性另存。多重边、自环和边方向必须在建图时定义，不能让算法无意去重。

## BFS：按层扩展

BFS 用队列。起点入队并立即标记 visited，随后逐层访问未见邻居。对于每条边权相同的无权图，第一次发现节点时的层数就是最短边数；保存 parent 可重建路径。

```text
queue = [source]
dist[source] = 0
while queue not empty:
  u = dequeue()
  for v in adj[u]:
    if v unseen:
      dist[v] = dist[u] + 1
      parent[v] = u
      enqueue(v)
```

在出队时才标记会让节点重复入队，放大内存。BFS 时间 O(V+E)，队列最坏 O(V)。[MIT 6.006 图算法资料](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/resources/lecture-notes/)覆盖 BFS、DFS 与最短路基础。

## DFS：沿路径深入

DFS 使用递归或显式栈，适合连通性、路径枚举和结构分析。有向图用白/灰/黑状态：遇到指向灰色祖先的边说明存在环。递归实现最坏深度 O(V)，超深图用显式栈。

DFS 的完成时间可用于拓扑排序和强连通算法，但遍历结果依赖邻接顺序。若结果要可复现，先固定邻居排序或稳定输入。

## 岛屿数量：把网格看成连通分量

只有“岛屿数量”这个题名时，还要确认相邻规则、输入形式与是否允许修改网格。下面的教学版本约定：输入为稠密的矩形二维数组，数字 `1` 是陆地、`0` 是水；只有上下左右四邻格相连，空网格返回 0，函数保留原输入。如果改成八邻接，斜对角也会连通，答案可能改变。

把陆地格看作顶点，相邻陆地之间连边，一座岛就是这个无向图的一个连通分量。[Princeton 的连通分量实现](https://algs4.cs.princeton.edu/41graph/CC.java.html)采用“扫描未访问点，再遍历整个分量”的方法；网格不必显式建邻接表，按坐标生成邻居即可。

外层扫描遇到未访问陆地时，岛屿数加一，再用 DFS 或 BFS 标记与它连通的全部陆地。下面使用显式栈，避免长条岛屿导致递归栈过深；格子在入栈时就标记，保证同一格不会重复进入栈。

```javascript
function countIslands(grid) {
  if (!Array.isArray(grid)) throw new TypeError("Expected a rectangular 0/1 grid");
  const rows = grid.length;
  if (rows === 0) return 0;
  if (!Array.isArray(grid[0])) throw new TypeError("Expected a rectangular 0/1 grid");
  const cols = grid[0].length;
  const valid = Array.from(grid).every(row => Array.isArray(row) && row.length === cols &&
      Array.from(row).every(cell => cell === 0 || cell === 1));
  if (!valid) {
    throw new TypeError('Expected a rectangular 0/1 grid');
  }
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let islands = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || seen[r][c]) continue;
      islands += 1;
      seen[r][c] = true;
      const stack = [[r, c]];
      while (stack.length > 0) {
        const [x, y] = stack.pop();
        for (const [dx, dy] of directions) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || nx >= rows || ny < 0 || ny >= cols ||
              grid[nx][ny] !== 1 || seen[nx][ny]) continue;
          seen[nx][ny] = true;
          stack.push([nx, ny]);
        }
      }
    }
  }
  return islands;
}
```

例如 `[[1,0],[0,1]]` 在四邻接下是 2 座岛，八邻接下则是 1 座；`[[1,1],[1,1]]` 为 1，全部是水时为 0。一次遍历只能进入同一分量，又会访问其中所有可达陆地，因此之后只会在另一个分量首次加一，不会漏数或重复计数。

对有至少一列的 $m\times n$ 网格，每格至多入栈一次、检查四个方向，时间为 $O(mn)$；零列时仅扫描行形状为 $O(m)$；访问表和栈的额外空间为 $O(mn)$。允许原地把陆地改成水时可省去访问表，但显式栈仍可能占 $O(mn)$，且调用后输入已改变，不能宣称整个算法变成常数额外空间。

## 拓扑排序只属于 DAG

拓扑序让每条有向边 u→v 中 u 都出现在 v 前。Kahn 算法维护入度为 0 的队列，每取一个点就删除其出边；最终输出少于 V，说明存在环。DFS 逆完成序也可得到拓扑序，但必须检测回边。

拓扑序通常不唯一。构建系统若需要稳定输出，可用小根堆选择当前最小零入度节点。依赖环不是“随便打破一条边”，应输出实际 cycle 帮助修复。

## 最短路按边权选择

无权或等权图用 BFS。边权非负时用 Dijkstra：每次从优先队列取当前距离最小点，松弛出边。若存在负边，已“确定”的距离仍可能被后来负边降低，Dijkstra 不再正确。

Bellman–Ford 对所有边重复松弛 V−1 轮，可处理负边；第 V 轮仍能降低则存在从源可达的负环。DAG 即使有负边，也可按拓扑序一次松弛 O(V+E)。全源最短路则根据图规模和权重选择 Floyd–Warshall 或多次单源算法。

## 最小体力路径：路径代价取最大边，而不是边权之和

把矩形网格每格视为顶点，上下左右相邻格之间的边权为高度差绝对值。这里明确采用教学合同：至少一格、只能走四邻格，路径代价是经过边权的最大值，目标是最小化这个最大值。它不是前述普通最短路的累加目标，也不是只能向右、向下的网格 DP。

令 `effort[v]` 为当前已发现的最小瓶颈代价。由 u 延伸到 v 的候选是：

$$
\operatorname{candidate}=\max(\operatorname{effort}[u],|h_u-h_v|)
$$

候选更小时才更新。下面为使用最小优先队列的伪代码，`popMin` 按第一项代价排序；只在弹出当前有效最小条目后判断终点：

```text
effort[*] = infinity
effort[start] = 0
pq.push((0, start))
while pq is not empty:
    (d, u) = pq.popMin()
    if d != effort[u]: continue
    if u == target: return d
    for each four-neighbor v of u:
        candidate = max(d, abs(height[u] - height[v]))
        if candidate < effort[v]:
            effort[v] = candidate
            pq.push((candidate, v))
```

Dijkstra 的贪心步骤仍成立，因为延伸路径的最大边权不会小于此前代价；较大的未确定前缀无法经延伸变成更小候选。这是对松弛运算的明确改变，不能只把普通最短路代码中的 `+` 留着。允许重复入队时要跳过过时条目，不能在首次入队时就宣布最优。

四邻网格 $V=mn$、$E=O(V)$，二叉堆实现时间 $O(mn\log(mn+1))$、额外空间 $O(mn)$；数值差必须可精确表示。单格没有边，结果为 0。例子 `[[1,2,2],[3,8,2],[5,3,5]]` 的答案为 2：沿左侧到底再向右可达，且只允许高度差不超过 1 的边时起终点不连通。独立验证可枚举边权阈值，在每个阈值下用 BFS 检查连通；“阈值越大，可达性不下降”正是这种对照方法的依据。

## 松弛与溢出

松弛判断 `dist[u] + w < dist[v]`，前提是 u 可达。整数溢出会把大正数变负数，使用足够宽类型并先检查 infinity。浮点边权需考虑精度和比较容差，但随意容差可能破坏传递性。

parent 只在严格改善时更新；相等路径若需要确定 tie-break，明确按节点 ID、边数或字典序选择。业务中的“最快路线”还可能有时间依赖、容量和多目标，不再是简单静态权重最短路。

## 验证

构造断开图、自环、多重边、DAG、多拓扑序、负边和负环。BFS 与 Dijkstra 在全 1 权图上应一致；小图可用 Floyd–Warshall 作 oracle。拓扑结果验证每条边位置关系，而非和某个固定数组完全相同。

图算法的可靠选型可以压缩成三问：边有方向吗、边权满足什么条件、要的是可达顺序还是最小代价。答案决定数据结构、正确性证明和复杂度。

大图工程还要考虑输入无法一次装入内存、热点超级节点和并行分区。分布式遍历会把“访问一条边”变成网络通信，理论 O(V+E) 仍成立却不足以预测成本。先压缩 ID、按边分区、限制 frontier，并把算法层数、活跃节点、跨分区消息和倾斜纳入观测；复杂度模型与实际执行计划必须一起评审。

## 依赖任务的批次不是一条拓扑序

任务边从前置指向后置。Kahn 算法每次冻结当前所有零入度节点为一批，再删除整批出边，下一轮才加入新零入度节点；这保证依赖不落在同一批。教学接口输入唯一 ID 及边，不执行任务，也不检查共享资源竞争。

```javascript
function dependencyBatches(ids, edges) {
  if (new Set(ids).size !== ids.length) throw new Error('Duplicate ID');
  const outgoing = new Map(ids.map(id => [id, new Set()]));
  const degree = new Map(ids.map(id => [id, 0]));
  for (const [from, to] of edges) {
    if (!outgoing.has(from) || !outgoing.has(to)) throw new Error('Unknown ID');
    if (!outgoing.get(from).has(to)) {
      outgoing.get(from).add(to); degree.set(to, degree.get(to) + 1);
    }
  }
  let ready = ids.filter(id => degree.get(id) === 0);
  const batches = []; let completed = 0;
  while (ready.length) {
    batches.push(ready); completed += ready.length;
    const next = [];
    for (const id of ready) for (const target of outgoing.get(id)) {
      degree.set(target, degree.get(target) - 1);
      if (degree.get(target) === 0) next.push(target);
    }
    ready = next;
  }
  if (completed !== ids.length) throw new Error('Dependency cycle');
  return batches;
}
```

同一批只满足已建模的数据依赖，不保证没有共享写入冲突或配额争抢；执行时还需并发限制与失败策略。依赖未知 ID 要拒绝，重复边不能多计入度，存在环应报错而不是返回一个看似完整的部分批次。构图和扫描 O(V+E)，其中 E 指去重后的边；空图返回空批次。

## “最小割集”需要先确认最小的含义

若任务讨论图连通性，先说明删除点还是边、要分开哪些目标，以及是否有权值。包含关系极小表示不能再删去集合中的任何项而仍满足条件；全局最小代价则比较所有可行集合的大小或权重，两者不是同义词。一个不可继续缩减的集合仍可能比另一个可行集合昂贵。

[Princeton 的最大流/最小 s-t 割资料](https://algs4.cs.princeton.edu/64maxflow/)讨论的是带容量网络的 s-t 分离问题，不证明每个业务“最小割集”都属于这一模型。如果业务实际指失效事件组合，应先定义顶层失效条件；原问题未给完整业务模型时，正确下一步是澄清，而不是硬套最大流算法。

## 练一练

### 高频考点题 1：BFS 什么时候标记

BFS 中节点应该在什么时候标记为 visited？

- A. 出队时
- B. 入队时
- C. 所有节点都访问完以后
- D. 不需要标记

**答案：B。** 出队时才标记会让同一节点被多次入队，放大内存。

### 高频考点题 2：稀疏图的表示

一个顶点很多、边很少的稀疏图，用什么表示更合适？

- A. 邻接矩阵
- B. 邻接表
- C. 一个大字符串
- D. 只存顶点不存边

**答案：B。** 邻接表空间 O(V+E)；邻接矩阵 O(V²)，适合稠密图或需要 O(1) 判断边是否存在。

### 高频考点题 3：岛屿数量

「岛屿数量」问题在图论里本质上是求什么？

- A. 最短路径
- B. 拓扑排序
- C. 最小生成树的总权重
- D. 连通分量的个数

**答案：D。** 陆地格是顶点，相邻陆地连边，一座岛就是一个连通分量；还要确认是四连通还是八连通。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节大模型应用秋招一面：日志盲区、框架选择与 BFS](../../../interview/bytedance/base/bytedance-base-71.md)
- [华为 Agent 实习两轮记录：TCP、C 存储期与拓扑序](../../../interview/huawei/ai/huawei-ai-1.md)
- [腾讯 WXG 一面：跨语言 RAG、消息幂等与算法](../../../interview/tencent/base/tencent-base-3.md)
- [阿里大模型算法校招：Attention、后训练与 Agent 评测](../../../interview/alibaba/ai/alibaba-ai-24.md)
- [字节前端全栈实习一面：渲染、Worker 与认证](../../../interview/bytedance/base/bytedance-base-38.md)
<!-- interview-source-history:end -->

## 参考资料

- [MIT OCW 6.006：Lecture Notes](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2008/resources/lecture-notes/)
- [Princeton Algorithms：用 DFS 求无向图连通分量](https://algs4.cs.princeton.edu/41graph/CC.java.html)
