![同一张图从 A 出发：左侧 BFS 用队列按层扩展，访问顺序 A B C D F E；右侧 DFS 用递归或栈一路深入再回退，访问顺序 A B D C F E；图中有环，靠 visited 避免重复访问](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-tree-bfs-dfs-anim.dark.png)
*图：同一张带环的图：BFS 用队列按层扩展，DFS 一条路走到底再回溯；角标是访问顺序。visited 阻止绕环重复访问，树是无环的特例。*

---

树是没有环且节点之间只有一条简单路径的特殊图。二叉树节点通常用 `left` / `right` 表示孩子；一般树则更适合用 `children` 数组。图中的 BFS/DFS 示意还画出了 `visited`：遍历一般图时必须记录已访问节点，避免在环上重复扩展；遍历严格的树时，可以用“父节点不回退”等结构约束省略它。（参见 [Boost Graph Library breadth-first search](https://www.boost.org/doc/libs/latest/libs/graph/doc/breadth_first_search.html) 与 [depth-first search](https://www.boost.org/doc/libs/latest/libs/graph/doc/depth_first_search.html)）

```javascript
function bfsGraph(start, neighbors) {
  const order = [];
  const queue = [start];
  const visited = new Set([start]);

  for (let head = 0; head < queue.length; head++) {
    const node = queue[head];
    order.push(node);
    for (const next of neighbors.get(node) ?? []) {
      if (visited.has(next)) continue;
      visited.add(next); // 入队时标记，防止被多个前驱重复加入
      queue.push(next);
    }
  }
  return order;
}
```

#### 1. 二叉树的最大深度
**问题**：给定一个二叉树，找出其最大深度。  
**解法**：递归遍历左右子树，取较大者深度加一。（参见 [Boost Graph Library depth-first search](https://www.boost.org/doc/libs/latest/libs/graph/doc/depth_first_search.html)）

```javascript
function maxDepth(root) {
  if (!root) return 0;
  return Math.max(maxDepth(root.left), maxDepth(root.right)) + 1;
}
```



#### 2. 二叉树的层序遍历
**问题**：给定一个二叉树，按层序遍历其节点值。  
**解法**：使用队列进行广度优先搜索（BFS）。（参见 [Boost Graph Library breadth-first search](https://www.boost.org/doc/libs/latest/libs/graph/doc/breadth_first_search.html)）

```javascript
function levelOrder(root) {
  const result = [];
  if (!root) return result;
  const queue = [root];
  let head = 0;
  while (head < queue.length) {
    const levelSize = queue.length - head;
    const currentLevel = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue[head++];
      currentLevel.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(currentLevel);
  }
  return result;
}
```



## 二叉树右视图：每层保留最右侧的真实节点

[LeetCode 199 的标准题面](https://leetcode.com/problems/binary-tree-right-side-view/description/)要求返回从右侧看到的节点值，顺序自上而下。它不是“一直沿着右孩子走”：右子树较浅时，更深的左子树节点仍可能可见。例如根的右孩子没有后代，但左孩子还有左孙子，最后一层依然需要记录这个孙子。这里采用标准无环二叉树的教学合同，空树返回空数组，不推断面试是否要求特定语言。

已有层序遍历会按从左到右的次序处理同层节点，保留每层最后一个即可。每轮先固定这一层的长度，避免把刚入队的下一层混进来。以下每层另建队列，使辅助存储随最大层宽增长，也避免不断 `shift()` 或把所有历史队列元素留在同一数组中。

```javascript
function rightSideView(root) {
  if (!root) return [];
  const visible = [];
  let level = [root];
  while (level.length) {
    visible.push(level[level.length - 1].val);
    const next = [];
    for (const node of level) {
      if (node.left) next.push(node.left);
      if (node.right) next.push(node.right);
    }
    level = next;
  }
  return visible;
}
```

归纳来看，当前数组恰好包含这一层按从左到右排列的全部真实节点；依次追加各节点的左、右孩子，得到下一层的同一顺序。因此末项就是这一层的右侧可见节点，稀疏树也成立。时间 O(n)，辅助队列 O(w)，另有输出 O(h)；w 为最大层宽、h 为层数。也可用“根、右、左”的 DFS，只在第一次到达某层时记录，但递归栈受树高和运行时限制。核对空树、单边链、两侧同层节点及“左边比右边更深”的反例，不能只测试完整树。

#### 3. 二叉搜索树（BST）的插入
**问题**：实现一个二叉搜索树的插入操作。  
**解法**：递归寻找插入位置。

```javascript
function insertIntoBST(root, val) {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertIntoBST(root.left, val);
  else root.right = insertIntoBST(root.right, val);
  return root;
}
```



#### 4. 检查平衡二叉树
**问题**：检查一棵二叉树是否是平衡二叉树。  
**解法**：后序遍历，一次返回子树高度；若发现不平衡返回哨兵 −1，避免再重复计算同一子树。每个节点至多处理一次，时间 O(n)、递归栈 O(h)。

```javascript
function isBalanced(root) {
  function height(node) {
    if (!node) return 0;
    const left = height(node.left);
    if (left < 0) return -1;
    const right = height(node.right);
    if (right < 0 || Math.abs(left - right) > 1) return -1;
    return Math.max(left, right) + 1;
  }
  return height(root) >= 0;
}
```



#### 5. 二叉树的锯齿形层序遍历
**问题**：给定一个二叉树，返回其锯齿形层序遍历。  
**解法**：使用BFS，并通过一个标志位控制每层的顺序。

```javascript
function zigzagLevelOrder(root) {
  const result = [];
  if (!root) return result;
  let leftToRight = true;
  const queue = [root];
  let head = 0;
  while (head < queue.length) {
    const levelSize = queue.length - head;
    const currentLevel = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue[head++];
      currentLevel[(leftToRight ? i : levelSize - 1 - i)] = node.val;
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    result.push(currentLevel);
    leftToRight = !leftToRight;
  }
  return result;
}
```



#### 6. 树的高度
**问题**：给定一棵以 `children` 数组表示的一般树，返回其高度。
**解法**：叶子高度为 1；非叶节点递归计算所有孩子子树的高度，取最大值加一。

```javascript
function treeHeight(root) {
  if (!root) return 0;
  let best = 0;
  for (const child of root.children ?? []) best = Math.max(best, treeHeight(child));
  return best + 1; // 不用展开大量参数；深链仍受递归栈限制
}
```



#### 7. 二叉树的镜像
**问题**：给定一棵二叉树，返回其镜像。  
**解法**：递归交换左右子节点。

```javascript
function mirrorTree(root) {
  if (!root) return null;
  [root.left, root.right] = [mirrorTree(root.right), mirrorTree(root.left)];
  return root;
}
```



#### 8. 树的直径
**问题**：给定一棵二叉树，返回其直径长度。  
**解法**：直径为任意两个节点间最长简单路径的边数；单节点返回 0。

```javascript
function diameterOfBinaryTree(root) {
  let diameter = 0;
  const depth = (node) => {
    if (!node) return 0;
    const left = depth(node.left);
    const right = depth(node.right);
    diameter = Math.max(diameter, left + right);
    return Math.max(left, right) + 1;
  };
  depth(root);
  return diameter;
}
```



#### 9. 二叉树的前序遍历
**问题**：给定一棵二叉树，实现前序遍历。  
**解法**：访问根节点，然后递归遍历左子树和右子树。

```javascript
function preorderTraversal(root) {
  const result = [];
  const traverse = (node) => {
    if (!node) return;
    result.push(node.val);
    traverse(node.left);
    traverse(node.right);
  };
  traverse(root);
  return result;
}
```



#### 10. 二叉树的后序遍历
**问题**：给定一棵二叉树，实现后序遍历。  
**解法**：递归遍历左子树和右子树，然后访问根节点。

```javascript
function postorderTraversal(root) {
  const result = [];
  const traverse = (node) => {
    if (!node) return;
    traverse(node.left);
    traverse(node.right);
    result.push(node.val);
  };
  traverse(root);
  return result;
}
```

## 前序与中序还原二叉树：先确认节点标识唯一

前序按“根、左、右”访问，中序按“左、根、右”访问。先确认两个序列描述同一棵树，以及节点能否用值唯一识别；[LeetCode 105 的标准题面](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/description/)明确保证值唯一，但不能把这个保证补成所有面试原题的条件。若只有重复值，前序和中序都为 `[1,1]` 时，根只有左孩子或只有右孩子都符合，不能承诺唯一还原。

值唯一时，当前前序区间的首项确定根；根在当前中序区间的位置确定左右子树的节点集合和大小。设前序起点为 `p`、中序起点为 `l`、节点数为 `size`，根在中序的位置为 `k`，则左子树有 `k-l` 个节点：左子树前序从 `p+1` 开始，右子树从 `p+1+(k-l)` 开始。对两个更小区间重复即可，空区间返回空树。这是由遍历顺序推导的分治方法。

例如前序 `[4,2,1,3,6]`、中序 `[1,2,3,4,6]`：根是 4，中序左侧 3 个节点对应前序紧随其后的 `[2,1,3]`，剩下 `[6]` 属于右子树。中序左侧的首项 1 并不因此成为左子树根；左子树根仍由它的前序首项 2 决定。

下面的 JavaScript 教学合同接受值互异的安全整数数组，空输入返回 `null`；拒绝长度、值集合或区间关系不一致的输入，不修改原数组。预先建立中序位置表，避免每层重新查找和复制切片。

```javascript
function buildTreeFromTraversals(preorder, inorder) {
  if (!Array.isArray(preorder) || !Array.isArray(inorder)) {
    throw new TypeError('Expected safe integer arrays');
  }
  for (const values of [preorder, inorder]) {
    for (const value of values) {
      if (!Number.isSafeInteger(value)) throw new TypeError('Expected safe integers');
    }
  }
  const n = preorder.length;
  if (inorder.length !== n) throw new RangeError('Length mismatch');
  const position = new Map(inorder.map((value, index) => [value, index]));
  if (position.size !== n || new Set(preorder).size !== n ||
      preorder.some(value => !position.has(value))) {
    throw new RangeError('Expected the same distinct values');
  }
  function build(p, l, size) {
    if (size === 0) return null;
    const val = preorder[p], k = position.get(val);
    if (k < l || k >= l + size) throw new RangeError('Inconsistent traversals');
    const leftSize = k - l;
    return {
      val,
      left: build(p + 1, l, leftSize),
      right: build(p + 1 + leftSize, k + 1, size - leftSize - 1)
    };
  }
  return build(0, 0, n);
}
```

每层划分都由唯一根位置确定，归纳到空区间便得到唯一结构。若位置表访问按期望 O(1) 计，n 个节点总时间 O(n)，位置表 O(n)，递归栈 O(h)，另有输出树 O(n)。偏斜树的 h 可达 n，递归实现受运行时栈深限制；大规模深链应改用显式栈。值集合相同仍不足以证明输入有效，例如前序 `[1,2,3]`、中序 `[3,1,2]` 会在子区间检查时被拒绝。

## 二叉树子结构：候选根与局部匹配

子结构与整棵子树相等是两个条件。本文约定：B 的节点值和左右关系须出现在 A 的某个根下，但 A 可以有 B 未要求的额外节点；公开接口把空 B 判为不是子结构。若题目要求整棵子树相等，双空与单空的判定必须另写。

外层遍历 A 的每个候选起点，内层只检查 B 提出的要求。内层 B 已空表示该分支要求匹配完；B 未空而 A 已空、或值不同，则匹配失败。这个 base case 不能与外层空 B 的约定混为一谈。

```javascript
function isSubstructure(a, b) {
  if (!a || !b) return false;
  function matches(x, y) {
    if (!y) return true;
    if (!x || x.val !== y.val) return false;
    return matches(x.left, y.left) && matches(x.right, y.right);
  }
  return matches(a, b) || isSubstructure(a.left, b) || isSubstructure(a.right, b);
}
```

例如 A 的根值为 2、左孩子为 1，另有额外右孩子，B 只要求根 2 与左孩子 1，可以匹配；若 B 要求右孩子 3 而 A 没有，就失败。重复根值时，第一次局部失败不能提前否定所有后续候选。对节点数 n、m，朴素最坏时间 O(nm)，递归栈取决于树高，粗上界 O(hA+hB)。代码假设是真正无环的树；一般有环对象图需另处理重复访问。
## 最大宽度：数位置，而非节点数

[LeetCode 662 的规格](https://leetcode.com/problems/maximum-width-of-binary-tree/)把两端非空节点之间的空位也计入宽度。因此只数一层有几个节点会错。给根位置 0，左右孩子位置分别为 2i 与 2i+1，一层的宽度是末位置减首位置再加一。

每层减去该层首位置不改变相对距离，可以减少不必要的增长。下面的 JS 教学实现用 BigInt 保存位置，返回 BigInt；一般树的宽度可能超过 Number 安全整数。它假定输入无环，每个节点只访问一次，空间 O(w)，整数运算成本还受位置位数影响。

```javascript
function maximumWidth(root) {
  if (!root) return 0n;
  let queue = [[root, 0n]], best = 0n;
  while (queue.length) {
    const base = queue[0][1], next = [];
    const width = queue[queue.length - 1][1] - base + 1n;
    if (width > best) best = width;
    for (const [node, position] of queue) {
      const i = position - base;
      if (node.left) next.push([node.left, 2n * i]);
      if (node.right) next.push([node.right, 2n * i + 1n]);
    }
    queue = next;
  }
  return best;
}
```

测试空树、单边深链和同层两端稀疏节点，后者可以证明空位不能省略。位置编号是教学算法的辅助数据，不需要真的创建全部空节点。

## 无权树最大独立集：后序保存选与不选

独立集要求任意两个选中顶点都没有边相连。原帖只给题名，下面自选教学合同为：`n` 个编号 `0..n-1` 的顶点、无向无权边列表，返回最大独立集的**数量**；空输入 `n=0, edges=[]` 返回 0，非空输入必须是连通无环树。重复边、自环、越界编号与不连通图拒绝，不推断现场是否带权、是否需要返回集合或使用哪种语言。

[CMU 树动态规划讲义第 3 节](https://www.cs.cmu.edu/~15451-f24/lectures/lecture09-dp.pdf)从选根或不选根推导最优子结构。这里将所有顶点权重设为 1，并保存两个显式状态：`take[v]` 为必须选 v 的最优数量，`skip[v]` 为必须不选 v 的最优数量。

~~~text
take[v] = 1 + sum(skip[c])
skip[v] = sum(max(take[c], skip[c]))
~~~

选 v 就不能选孩子；不选 v 时，每个孩子可以独立选更优状态。树的孩子子树互不相交且没有跨子树边，因此这些最优解可以相加。叶子为 1/0，答案取根两状态最大值。这是对讲义最优子结构的两状态展开，不是原作者的代码。三节点路径以中点为根：选中点得 1，不选则可取两端得 2；局部度数或“一直选根”不能代替状态比较。

下面先验证边和连通性，建立父数组与父先于子的遍历序，再逆序累计子状态。它使用显式数组，避免深链触发 JavaScript 递归栈限制；只跳过父节点而不检查已访问节点，不能把一般图当成树。


```javascript
function maximumIndependentSetSize(n, edges) {
  if (!Number.isSafeInteger(n) || n < 0 || !Array.isArray(edges)) {
    throw new TypeError('Expected a nonnegative safe integer and edge array');
  }
  if (edges.length !== Math.max(0, n - 1)) {
    throw new RangeError('A nonempty tree needs n-1 edges');
  }
  const adjacent = Array.from({length: n}, () => []);
  for (const edge of edges) {
    if (!Array.isArray(edge) || edge.length !== 2) throw new TypeError('Expected endpoint pair');
    const [u, v] = edge;
    if (!Number.isInteger(u) || !Number.isInteger(v) || u < 0 || v < 0 || u >= n || v >= n || u === v) {
      throw new RangeError('Invalid endpoint or self loop');
    }
    adjacent[u].push(v);
    adjacent[v].push(u);
  }
  if (n === 0) return 0;
  const parent = Array(n).fill(-2), order = [0];
  parent[0] = -1;
  for (let i = 0; i < order.length; i++) {
    const v = order[i];
    for (const u of adjacent[v]) {
      if (u === parent[v]) continue;
      if (parent[u] !== -2) throw new RangeError('Cycle or duplicate edge');
      parent[u] = v;
      order.push(u);
    }
  }
  if (order.length !== n) throw new RangeError('Tree must be connected');
  const take = Array(n).fill(1), skip = Array(n).fill(0);
  for (let i = order.length - 1; i > 0; i--) {
    const v = order[i], p = parent[v];
    take[p] += skip[v];
    skip[p] += Math.max(take[v], skip[v]);
  }
  return Math.max(take[0], skip[0]);
}
```

每条边仅做常数次处理，时间 O(n)，邻接、父数组、顺序与 DP 状态共 O(n) 空间。代码不修改输入边列表，只返回数量；带权、森林或返回实际节点集合需要另定合同。

该教学实现已与独立枚举所有顶点子集的 oracle 对照，覆盖 1 至 7 顶点的 18249 棵标号树，并检查空树、非法图、边界与 100001 节点深链。测试支持这些实现行为，递推正确性仍依赖上面的最优子结构论证；没有把这些测试称作原作者现场验证。

口述时可说：“独立集不能包含相邻点。树上选父则跳过孩子，不选父时各孩子可独立取更优状态，后序累加两个状态，最后取根的最大值；成立前提是明确的树输入合同。”

以下是教学模拟追问：

- **若每个节点有权重，还能直接用当前函数吗？** 不能；需另定义权重与空集合同，再把选中状态的 1 改为该节点权重并验证数值边界。
- **把三角形图也只跳过父边，会发生什么？** 子树不再独立，遍历还可能重复；当前实现拒绝这种图，树递推不能直接用于一般图。

## 练一练

### 高频考点题 1：层序遍历

二叉树的层序遍历通常用什么数据结构？

- A. 栈
- B. 队列
- C. 哈希表
- D. 堆

**答案：B。** 层序遍历就是树上的 BFS。

### 高频考点题 2：最大深度

求二叉树最大深度的递归式是？

- A. 较大子树深度加一
- B. 左右两棵子树的深度之和
- C. 左右子树深度较小者
- D. 节点总数除以二

**答案：A。** 空节点深度为 0。

### 高频考点题 3：平衡二叉树

判断平衡二叉树，为什么推荐自底向上返回高度？

- A. 代码更好看
- B. 自顶向下的写法根本无法判断
- C. 每个节点只算一次高度
- D. 可以不用递归

**答案：C。** 朴素重复高度计算可能使复杂度高于线性，O(n²) 是一般上界；子树不平衡时可以返回 -1 提前结束。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent 一面：会话记忆、并发更新与算法](../../../interview/bytedance/base/bytedance-base-29.md)
- [美团大模型应用实习一面：归一化、QLoRA 与推理](../../../interview/meituan/ai/meituan-ai-17.md)
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [百度大模型研发一面：Context、Harness 与 RAG](../../../interview/baidu/ai/baidu-ai-1.md)
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
- [腾讯混元 AI 后台开发暑期实习一面：数据安全、OpenClaw 与并发手写](../../../interview/tencent/ai/tencent-ai-27.md)
- [字节生活服务 AI 全栈二面：AI 作业、接口幂等与树题](../../../interview/bytedance/base/bytedance-base-64.md)
<!-- interview-source-history:end -->

## 参考资料

- [LeetCode 199：Binary Tree Right Side View](https://leetcode.com/problems/binary-tree-right-side-view/description/)
- [LeetCode 105：前序与中序构造二叉树的标准规格与唯一值条件](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/description/)
- [Boost Graph Library breadth-first search](https://www.boost.org/doc/libs/latest/libs/graph/doc/breadth_first_search.html)
- [Boost Graph Library depth-first search](https://www.boost.org/doc/libs/latest/libs/graph/doc/depth_first_search.html)
- [CMU 15-451 Fall 2024：Dynamic Programming，第 3 节树独立集](https://www.cs.cmu.edu/~15451-f24/lectures/lecture09-dp.pdf)（稳定算法讲义；2026-10-20 北京时间核验）
