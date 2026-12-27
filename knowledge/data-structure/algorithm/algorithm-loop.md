斐波那契数列从 0、1 开始，后面每一项都是前两项之和。按 `fib(0)=0` 编号，`fib(5)=5`。同样算这一项，普通递归进了函数 15 次，加上缓存还要进 9 次。明明只用算 `fib(2)` 到 `fib(5)` 四个新值，多出的 5 次在做什么？先分清**调用了一次**和**把子问题重新算了一遍**。

![左侧归并排序把 [5,2,4,1] 一路对半拆到长度 1 的 base case，再两两合并成 [1,2,4,5]；右侧 fib(5) 的朴素递归树有 15 次调用，fib(3)、fib(2) 被重复求解，加 memo 并预置 f0、f1 后重复节点直接命中缓存，只剩 9 次调用，f2 到 f5 各算一次](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/recursion-fib-memo-anim.dark.png)
*图：播放时看每次调用是继续展开，还是命中缓存后直接返回。静态图左边另有归并排序的拆分与合并，右边对照 Fibonacci 的两种算法。*

---

## 递归正确性的三个条件

[NIST 对 recursion 的定义](https://xlinux.nist.gov/dads/HTML/recursion.html)强调用同类但更小的子问题求解原问题。一个递归函数必须回答：

1. base case 在什么状态直接返回；
2. 每次调用的度量如何严格接近 base case；
3. 子问题返回后如何组合为当前答案。

下文的 JavaScript 示例可用 Node.js 22 运行。先试 `factorial(3)`，它会把 `3 × 2 × 1` 算成 `6`。再试 `factorial(0)`，它直接返回 `1`。

```javascript
function factorial(n) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 18) throw new RangeError('expected 0..18');
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
```

`0` 和 `1` 都是直接返回的情形。只有 `n > 1` 时才递归，每次把非负整数减 1，最终会到 1。只有 `if` 而参数在两个值之间打转，就不能保证终止。这里把输入限到 18，保证结果在 [JavaScript 安全整数范围](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-number.max_safe_integer)内。19! 已经越界，即使某些结果碰巧精确也不能依赖它。

调用栈保存参数、局部变量与返回位置。时间复杂度之外要估算最大栈深；深链表或攻击者控制的嵌套输入可能导致 stack overflow，此时显式栈的迭代实现更可控。

## 分治：拆分、求解、合并

分治把规模 n 拆成多个更小且相对独立的子问题，递归求解后合并。归并排序把数组二分，两个子问题规模约为 n/2，合并扫描为 O(n)，因此形成 O(n log n)。

复杂度来自递归树而不是“用了递归”本身。快速排序若 pivot 长期极不平衡，树高可从 log n 退化到 n；同一算法通过随机化或更好的 pivot 策略改变的是分割质量。

分治适用于子问题可独立求解且合并明确的场景。DOM 遍历只是树递归，不自动成为分治；动画、事件冒泡或文件上传也不能因为“看起来分步骤”就笼统归为分治。

## 回溯：带撤销的深度优先搜索

[NIST 的 backtracking 条目](https://xlinux.nist.gov/dads/HTML/backtrack.html)把它描述为：在 choice point 选择一条路径，失败后回退并尝试其他选择。标准状态由当前路径、候选集合和约束组成。

下面从 `[1,2,3]` 里挑两个不同的数，按从小到大的顺序写出每一对。先选 1，再选 2，记下 `[1,2]`。退回只选了 1 的状态，才轮得到 `[1,3]`。

```javascript
function isComplete(path) { return path.length === 2; }
function isValid(path, x) { return !path.length || x > path[path.length - 1]; }
function nextCandidates(xs, x) { return xs.filter(y => y !== x); }

function search(path, candidates, results) {
  if (isComplete(path)) {
    results.push([...path]);
    return;
  }

  for (const choice of candidates) {
    if (!isValid(path, choice)) continue;
    path.push(choice);
    search(path, nextCandidates(candidates, choice), results);
    path.pop();
  }
}

const answers = [];
search([], [1, 2, 3], answers);
console.log(answers); // [[1, 2], [1, 3], [2, 3]]
```

`push` 与 `pop` 必须成对，使下一分支看到进入本层前的状态。保存答案时复制 path，否则后续撤销会修改已经加入结果集的同一数组。

剪枝不是“感觉这条路不行”，而是证明某个部分状态不可能扩展为合法解或更优解。验证剪枝最直接的方法，是在小输入上对比不开剪枝的穷举结果集合。

## Memoization：把树压缩成状态图

不同路径可能到达同一子问题。[记忆化（memoization）](https://xlinux.nist.gov/dads/HTML/memoize.html)把结果存起来，下次直接取。回到开头，每次求第 n 项（n ≥ 2）都要先算前两项，再把这次调用本身也算上。因此朴素递归的调用次数满足 `C(0)=C(1)=1`，`C(n)=1+C(n−1)+C(n−2)`，所以从 0 到 5 依次是 1、1、3、5、9、15。

预先存好 0 和 1 的结果，按代码从左到右计算。第一次进 `fib(5)`，一路展开 5、4、3、2。算 2 时命中 1、0，回到 3、4、5 时又依次命中 1、2、3。**4 次新计算 + 5 次命中 = 9 次调用**。每个新状态只展开一次，按单次查表和加法为常数成本算，时间从指数级降到 O(n)。

```javascript
function fib(n, memo = new Map([[0, 0], [1, 1]])) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 78) throw new RangeError('expected 0..78');
  if (memo.has(n)) return memo.get(n);
  const value = fib(n - 1, memo) + fib(n - 2, memo);
  memo.set(n, value);
  return value;
}
```

`fib(5)` 返回 `5`。先写 `const memo = new Map([[0, 0], [1, 1]])`，连续调用两次 `fib(5, memo)`，第二次只进函数 1 次。省略第二个参数则每次顶层调用都会建新表。这里沿用 Number，`fib(78)` 还在安全整数范围内，`fib(79)` 已超过上限。

缓存 key 必须完整表达结果所依赖的状态。如果函数还依赖 remaining budget、当前位置和已选集合，却只用当前位置作 key，就会错误复用。适合 memo 的函数应接近纯函数；有外部副作用时要先分离计算与动作。

## 自顶向下与自底向上

Memoized recursion 是自顶向下：只访问从初始问题可达的状态，表达接近递推定义，但受调用栈限制。动态规划表是自底向上：按依赖顺序填表，内存布局和迭代通常更可控，但可能计算不可达状态。

选择时比较状态数量、转移成本、自然拓扑顺序、栈深和答案恢复需求。若只需最终值，可把完整二维表压缩为滚动行；若要重建路径，还需保留 predecessor 或重新计算决策。

## 前缀状态：只含 ? 和 * 的通配匹配

先限定语法：`?` 匹配一个字符，`*` 匹配零个或多个字符，其余字符逐字相等；这是通配匹配，不是正则。Python `fnmatch` 文档提供这两种符号的语义，本文只采用这个子集，不实现其方括号模式或平台大小写规则。[Python：通配符语义](https://docs.python.org/3/library/fnmatch.html)。

令 `dp[i][j]` 表示输入前 i 个字符能否被模式前 j 个字符完全匹配。普通字符或 `?` 消耗双方一个字符，依赖左上角；`*` 要么匹配空串（左侧状态），要么继续消费一个输入字符（上侧状态）。空输入只匹配全部由 `*` 组成的模式前缀。

```javascript
function wildcardMatch(text, pattern) {
  const s = Array.from(text), p = Array.from(pattern);
  const dp = Array.from({ length: s.length + 1 }, () => Array(p.length + 1).fill(false));
  dp[0][0] = true;
  for (let j = 1; j <= p.length; j++) dp[0][j] = p[j - 1] === '*' && dp[0][j - 1];
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= p.length; j++) {
      dp[i][j] = p[j - 1] === '*'
        ? dp[i][j - 1] || dp[i - 1][j]
        : (p[j - 1] === '?' || p[j - 1] === s[i - 1]) && dp[i - 1][j - 1];
    }
  }
  return dp[s.length][p.length];
}
```

表有 `(n+1)(m+1)` 格，包括空前缀。试试 `wildcardMatch("a", "a*")` 与 `wildcardMatch("a", "a?")`。前者的星号能匹配空串，后者还缺一个字符。时间和表空间均为 O((n+1)(m+1))。示例按 Unicode code point 处理，“一个字符”不等于用户感知的字形簇；空串、连续星号和模式比输入长都要测试。自顶向下缓存同样的 `(i,j)` 状态也能避免重复搜索，区别是求值顺序而非匹配语义。

## 后缀状态与路径恢复：keep、delete、add

把旧行数组变成新行数组，若只允许保留相同行、删除旧行和添加新行，并最小化新增与删除总数，可以寻找最长公共子序列（LCS）作为保留骨架。子序列要求相对顺序一致，不要求连续；它与最长公共子串不同。[NIST：最长公共子序列](https://xlinux.nist.gov/dads/HTML/longestCommonSubsequence.html)。

令 `dp[i][j]` 为旧数组从 i 开始与新数组从 j 开始的 LCS 长度。行相同时可以保留，值为 `1+dp[i+1][j+1]`；不同时选择跳过旧行或新行的较大者。沿这些选择恢复路径，就能输出操作，而不只是一个长度。

```javascript
function diffLines(oldLines, newLines) {
  const n = oldLines.length, m = newLines.length;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = oldLines[i] === newLines[j]
        ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const operations = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && oldLines[i] === newLines[j]) {
      operations.push({ type: 'keep', line: oldLines[i++] }); j++;
    } else if (j === m || (i < n && dp[i + 1][j] >= dp[i][j + 1])) {
      operations.push({ type: 'delete', line: oldLines[i++] });
    } else operations.push({ type: 'add', line: newLines[j++] });
  }
  return operations;
}
```

试把 `["A","B"]` 变成 `["B","A"]`。两种保留方式都只留一行，这段代码在平局时先删 A，再保留 B、添加 A。最少改动数是 `2+2−2×1=2`。

每次 keep 同时消费双方相同行，delete 只消费旧行，add 只消费新行；执行后的输出必须恰好等于新数组。最少新增与删除数为 `n+m-2*dp[0][0]`。若允许替换、移动或不同权重，就变成另一份优化契约。二维表时间、空间均为 O(nm)，输出路径另占 O(n+m)；重复行可产生多个同样最优的路径，示例固定在平局时先删除，避免把唯一输出当成正确性要求。
## 测试清单

- base case、最小非 base case 与非法输入；
- 规模度量是否每步严格下降；
- 无解、唯一解、多解以及结果是否重复；
- 回溯撤销后状态是否完全恢复；
- 剪枝前后小规模结果集合一致；
- memo key 是否包含所有结果依赖；
- 最大深度、最大状态数与内存预算。

## 目标和：先定义题目，再选计数状态

只有“目标和”题名时，不能推断完整输入输出。以下是明确标注的教学契约：对数组每一项都选择正号或负号，计数表达式和等于 target 的方案；空数组对 target=0 有一种空方案。若实际题目要求选子集、输出路径或输入含其他约束，应重新建模。

```javascript
function countTargetSigns(nums, target) {
  if (!Array.isArray(nums) || !Number.isSafeInteger(target) ||
      nums.some(value => !Number.isSafeInteger(value))) {
    throw new TypeError('Expected safe integers');
  }
  let counts = new Map([[0, 1n]]);
  for (const value of nums) {
    const next = new Map();
    for (const [sum, ways] of counts) {
      for (const total of [sum + value, sum - value]) {
        if (!Number.isSafeInteger(total)) throw new RangeError('Unsafe sum');
        next.set(total, (next.get(total) ?? 0n) + ways);
      }
    }
    counts = next;
  }
  return counts.get(target) ?? 0n;
}
```

状态保留“处理到当前项后，各个和有几种方案”，上一层的每种方案分别延伸正、负分支；滚动 Map 不会把同一元素反复使用。0 的两个符号在此契约中是两种选择，所以 `[0,0]`、target=0 得 4n。计数用 BigInt，但和仍用 Number，输入与中间和必须保持安全整数；极大和值需要另换表示或拒绝，不能靠 BigInt 计数解决和值精度。

若每项非负且总和为 S，正号集合之和 P 满足 `2P=S+target`；右侧为负、超过 2S 或奇数时无解，否则可转为子集计数。DFS加记忆化并非错误方法，关键是状态 `(index,sum)`、计数语义和约束；不能仅因题目叫 DP 就断言搜索一定错。Map 状态数在最坏情况下仍可能指数增长，应根据实际值域选择数组 DP 或其他方法。

## 100 扇门：先写模拟，再证明因数奇偶

第 r 轮切换 r 的倍数，因此第 k 扇门被切换的次数等于 k 的正因数数量。非平方数的因数可配成不同的 a 与 k/a；平方数只有平方根不与另一个不同因数配对。因此只有平方数被切换奇数次，初始关闭时最终打开。

这段证明是依据题目规则推导的教学解释，不是模型扩展出来的面试原题。100 门的答案为 1、4、9、16、25、36、49、64、81、100。下面独立模拟可验证该有限输入，并推广检查更多 n；证明说明为什么结果成立，模拟本身不能证明所有 n。

```javascript
function simulateDoors(n) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('Invalid door count');
  const open = Array(n + 1).fill(false);
  for (let round=1; round<=n; round++) {
    for (let k=round; k<=n; k+=round) open[k] = !open[k];
  }
  return open.flatMap((isOpen,k) => isOpen ? [k] : []);
}
```

按完全平方数直接列结果只需 O(√n) 次输出；模拟约有 n∑(1/r) 次切换。两者回答同一题，但前者利用结构，后者保留直观校验。

## 最大乘积连续子数组：同时保留最大与最小结尾状态

连续子数组不能跳过中间元素。若只保存“到上一项为止的最大乘积”，乘上负数时会漏掉答案：此前最小的负乘积可能变成最大的正乘积。定义 `high`、`low` 为**恰好在当前位置结尾**的非空连续子数组乘积最大值、最小值；它们不是全局最优。

读到当前值 $x$，合法候选只有从 $x$ 重新开始、接在旧最大乘积后、接在旧最小乘积后。因此：

$$
H_i=\max(x_i,x_iH_{i-1},x_iL_{i-1}),\qquad
L_i=\min(x_i,x_iH_{i-1},x_iL_{i-1})
$$

两式必须使用同一轮的旧状态。全局答案再取所有 $H_i$ 的最大值；零会使延伸乘积归零，下一项仍可独立开始，不需要把零当数组边界另切一遍。

```javascript
function maxProductSubarray(nums) {
  if (nums.length === 0) throw new RangeError('non-empty input required');
  let high = nums[0], low = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    const fromHigh = x * high, fromLow = x * low;
    high = Math.max(x, fromHigh, fromLow);
    low = Math.min(x, fromHigh, fromLow);
    best = Math.max(best, high);
  }
  return best;
}
```

教学合同为非空有限数值数组，乘积与比较须能由当前数值类型按要求的精度表示；极大整数不能直接依赖 JavaScript Number。`[-2,3,-4]` 得 24，`[-2,0,-1]` 得 0，单项 `[-2]` 得 -2。时间 $O(n)$、额外空间 $O(1)$；这里只返回值，若要返回区间，还需随候选保留起点。递推的正确性来自上述三种末尾构造的穷尽，而不是“用了 DP”这个名称。

## 网格最小路径：把重叠搜索转成按依赖求值

若从左上到右下只能向右或向下，每格的可达前驱只有上方和左方。定义到达当前位置的最小代价为：

$$
dp[i][j]=grid[i][j]+\min(dp[i-1][j],dp[i][j-1])
$$

起点包含自身数值；首行只有左侧前驱，首列只有上方前驱。依赖图没有环，即使数值为负也不需要在同一格反复松弛；关键限制是移动方向。按行扫描时，一维数组的当前项尚表示上一行，前一项已表示本行左侧。

下面的教学实现约定空矩阵返回 0，输入为矩形且数值及累加都能由 JavaScript Number 按所需精度表示；真实题目的空输入和数值合同应另行确认。

```javascript
function minPathSum(grid) {
  if (grid.length === 0) return 0;
  const cols = grid[0].length;
  if (!grid.every(row => Array.isArray(row) && row.length === cols)) {
    throw new TypeError("grid must be rectangular");
  }
  if (cols === 0) return 0;
  const dp = Array(cols).fill(Infinity);
  dp[0] = 0;
  for (const row of grid) {
    for (let j = 0; j < cols; j++) {
      const left = j === 0 ? Infinity : dp[j - 1];
      dp[j] = row[j] + Math.min(dp[j], left);
    }
  }
  return dp[cols - 1];
}
```

例如 `[[1,3,1],[1,5,1],[4,2,1]]` 的最小和为 7。时间复杂度为 $O(mn)$，额外空间为 $O(n)$；这里只返回最小值。如果题目要求路径，还需保存或重建选择信息，不能声称一维数组已经保存了完整路径。

## 苹果分盘：可区分条件决定计数对象

“m 个苹果放入 n 个盘子，允许空盘”还不能确定唯一答案。必须先问：苹果是否可区分、盘子是否有编号，以及是否只关心每盘放了哪些苹果、不考虑盘内顺序。下面列出没有额外容量限制时的条件式模型；它们不是对缺失原题条件的还原。

| 苹果 | 盘子 | 计数模型（n≥1） |
|---|---|---|
| 不可区分 | 不可区分 | m 的至多 n 个正整数部分的划分，空盘不额外计数 |
| 不可区分 | 可区分 | 非负整数向量的和为 m，隔板法得 $\binom{m+n-1}{n-1}$ |
| 可区分 | 可区分 | 每个苹果独立选择盘子，共 $n^m$ |
| 可区分 | 不可区分 | 划成至多 n 个非空集合，共 $\sum_{k=0}^{\min(m,n)}S(m,k)$ |

[NIST DLMF §26.9](https://dlmf.nist.gov/26.9)定义至多若干部分的整数划分，[§26.8](https://dlmf.nist.gov/26.8)定义第二类 Stirling 数 $S(m,k)$ 的集合划分语义。对于有编号盘子、相同苹果，把 m 个星号与 n−1 个隔板排列可直接推导第二行；也可把一份分配唯一编码成非递减的盘子编号序列，对应 [Python combinations_with_replacement 的计数公式](https://docs.python.org/3.14/library/itertools.html#itertools.combinations_with_replacement)。例如 m=4、n=2，四种合同分别得到 3、5、16、8，不能混用。

只讨论“相同苹果、相同盘子”时，令 `f(a,b)` 表示 a 个苹果放进至多 b 个非空盘子的方案数。a=0 时有一种空安排；a>0、b=0 时无解。b>a 时最多也只用 a 个非空盘，可缩为 `f(a,a)`。其余情况按是否用满 b 个非空盘分成互斥且穷尽的两类：少用一个盘得到 `f(a,b-1)`；每盘至少一个时先各拿走一个，剩余得到 `f(a-b,b)`。后者允许拿走后出现空盘，逆操作是补齐到 b 盘后每盘加一个，因而不会漏计或重复。

$$
f(a,b)=f(a,b-1)+f(a-b,b)\quad(a\ge b>0)
$$

下面是 Python 3.9+ 的记忆化教学实现；[functools.cache](https://docs.python.org/3.14/library/functools.html#functools.cache)按完整参数缓存子问题，避免重复展开。返回方案数，不输出每一种分配。

```python
from functools import cache

def count_identical_placements(m, n):
    if type(m) is not int or type(n) is not int or m < 0 or n < 0:
        raise ValueError("m and n must be nonnegative integers")

    @cache
    def count(a, b):
        if a == 0:
            return 1
        if b == 0:
            return 0
        if b > a:
            return count(a, a)
        return count(a, b - 1) + count(a - b, b)

    return count(m, min(m, n))
```

`count_identical_placements(4,2)` 为 3，对应 `[4,0]`、`[3,1]`、`[2,2]`；`(7,3)` 为 8。这里把 `(0,0)` 定义为一种空安排，零盘但有苹果则为 0。状态数至多 O(m·min(m,n))，缓存空间同阶；加法成本还取决于方案数的位数。递归深度随参数增长，受 [Python 解释器递归上限](https://docs.python.org/3.14/library/sys.html#sys.getrecursionlimit)约束，大输入可按同一依赖改写为迭代表，不能只增加缓存就宣称没有栈风险。

## 从字符串推断 Tensor Shape：子数组必须返回相同结构

给定序列化为字符串的多维数组，维度数量未知，返回每一维的元素个数。例如输入字符串 `"[[[7,7,7],[8,8,8]]]"`，其最外层有 1 个数组，下一层有 2 个数组，最内层各有 3 个数，所以 shape 为 `[1,2,3]`，维数为 `len(shape) = 3`。只沿第一个子数组向下数，能得到这个例子的答案，却不能验证其余分支是否也是同样的形状。

原题没有说明序列化格式、空数组、锯齿数组或非法输入如何处理，先与面试官确认。**以下代码作教学约定**：输入使用 JSON 语法，根节点必须是数组，叶子必须是有限数字，各层必须构成矩形。`[]` 记为 `[0]`，`[[],[]]` 记为 `[2,0]`；空数组没有内容，不能从中推断额外的尾部维度。`[[1],[2,3]]`、`[1,[2]]` 则拒绝。这些是本实现的合同，不能当作原题已提供的保证。

[RFC 8259 的数组规则](https://www.rfc-editor.org/rfc/rfc8259.html#section-5)允许同一个 JSON 数组包含不同类型的值，因此“JSON 解析成功”并不等于“矩形数值 Tensor”。用 [`json.loads`](https://docs.python.org/3/library/json.html#json.loads)解析数据，不用 `eval` 执行输入；Python 默认还接受 `NaN` 等扩展常量，下面显式拒绝，并检查数值转换后是否有限。

```python
import json
import math


def tensor_shape(serialized):
    def reject_constant(value):
        raise ValueError("non-JSON numeric constant: " + value)

    root = json.loads(serialized, parse_constant=reject_constant)
    if not isinstance(root, list):
        raise ValueError("root must be an array")

    def visit(node):
        if not isinstance(node, list):
            # bool 是 Python int 的子类；本教学合同不把它当数值叶子。
            if type(node) not in (int, float):
                raise ValueError("leaf must be a number")
            if type(node) is float and not math.isfinite(node):
                raise ValueError("leaf must be finite")
            return ()                    # 标量不增加数组维度
        if not node:
            return (0,)

        child_shape = visit(node[0])
        for index in range(1, len(node)):
            if visit(node[index]) != child_shape:
                raise ValueError("ragged array")
        return (len(node),) + child_shape

    return list(visit(root))


shape = tensor_shape("[[[7,7,7],[8,8,8]]]")
assert shape == [1, 2, 3]
assert len(shape) == 3
assert tensor_shape("[1,2,3]") == [3]
assert tensor_shape("[]") == [0]
assert tensor_shape("[[],[]]") == [2, 0]
```

递归的不变量是：`visit(node)` 要么返回该子树完整且已经过验证的 shape，要么报告输入不符合合同。数字返回空元组；数组先得到第一个子节点的 shape，再验证所有兄弟相同，最后把自己的长度放到前面。对示例，自底向上依次得到 `()` → `(3,)` → `(2,3)` → `(1,2,3)`。若只检查第一个分支，`[[1,2],[3]]` 就会被错误地接受为 `[2,2]`；若只比较兄弟长度，深一层的结构不一致仍可能漏检。

测试时至少覆盖正常矩形、空数组、不同深度、不同长度、混合标量与数组、非法 JSON 和非数值叶子。例如 `[[1],[2,3]]`、`[1,[2]]`、`[[],[1]]`、`{}`、`[true]` 与 `[NaN]` 均应拒绝。若合同允许字符串等叶子，只改叶子验证规则；若允许锯齿数组，就不能再用一个统一的 shape 向量概括所有分支。

设输入长度为 `L`，解析后节点数为 `V`，最大数组深度为 `D`。普通数值输入的解析约为 `O(L)`，但上面实现的 shape 元组拼接与比较并非常数成本：总时间上界为 `O(L + V·D)`。只有一个子数组的深链也会反复复制越来越长的元组，产生 `Θ(D²)` 工作，不能直接声称整段代码是线性的。递归栈为 `O(D)`，返回结果为 `O(D)`；处理后续兄弟时，各祖先帧可能同时保留不同长度的 `child_shape`，最坏辅助空间上界为 `O(D²)`，另有解析树和原始文本的空间。超长数字的转换成本也需要单独计入。

这是便于讲清结构校验的递归实现，未承诺处理任意深度输入。解析器和 `visit` 都可能碰到资源或递归限制；面对不可信输入，应先限制字节数，并根据所用解析器落实嵌套深度与节点预算。改成显式栈可以避免遍历时的 Python 调用栈限制，但不会自动消除解析阶段的资源风险。[Python JSON 的实现限制](https://docs.python.org/3/library/json.html#implementation-limitations)也提醒应限制不可信输入所消耗的资源。

## 手写 JSON 深合并：先约定冲突规则，再写递归

「把两个多层嵌套的 JSON 深度合并，类型冲突怎么办」没有标准答案。[RFC 8259](https://www.rfc-editor.org/rfc/rfc8259.html)只定义 JSON 的值、对象与数组，不规定怎样合并，所以动手前先说清规则。这里约定：

- 两侧都是对象才递归合并；
- 数组、标量、null，以及类型不一致，一律用右侧的值替换；
- 只在一侧出现的键，深拷贝后保留；
- null 是普通值，不表示删除。

最后一条容易和 [RFC 7396 JSON Merge Patch](https://www.rfc-editor.org/rfc/rfc7396) 混淆。Merge Patch 的对象补丁里，成员值为 null 表示删除目标中的同名键。如果整个补丁就是 null，结果是把整个目标换成 null。

```json
{
  "left": {
    "scope": {"tenant": "A", "filters": {"status": "paid", "exclude_refunded": true}},
    "channels": ["web"],
    "limit": 20,
    "note": "old"
  },
  "right": {
    "scope": {"filters": {"exclude_refunded": false}},
    "channels": {"primary": "app"},
    "limit": {"soft": 10},
    "note": null
  }
}
```

`scope` 两侧都是对象，继续进入 `filters`：`status` 只在左侧，保留；`exclude_refunded` 取右侧的 false。`channels` 是数组遇到对象，`limit` 是数字遇到对象，都整体替换；`note` 变为 null。结果是：

```json
{
  "scope": {"tenant": "A", "filters": {"status": "paid", "exclude_refunded": false}},
  "channels": {"primary": "app"},
  "limit": {"soft": 10},
  "note": null
}
```

```javascript
const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const BLOCKED = new Set(['__proto__', 'constructor', 'prototype']);

function cloneJson(v, depth = 0) {
  if (depth > 100) throw new RangeError('too deep');
  if (Array.isArray(v)) return v.map(x => cloneJson(x, depth + 1));
  if (!isObject(v)) return v;
  const out = {};
  for (const k of Object.keys(v)) {
    if (BLOCKED.has(k)) throw new TypeError(`blocked key: ${k}`);
    out[k] = cloneJson(v[k], depth + 1);
  }
  return out;
}

function mergeJson(left, right, depth = 0) {
  if (depth > 100) throw new RangeError('too deep');
  if (!isObject(left) || !isObject(right)) return cloneJson(right, depth);
  const out = {};
  for (const k of new Set([...Object.keys(left), ...Object.keys(right)])) {
    if (BLOCKED.has(k)) throw new TypeError(`blocked key: ${k}`);
    const inL = Object.hasOwn(left, k), inR = Object.hasOwn(right, k);
    out[k] = inL && inR ? mergeJson(left[k], right[k], depth + 1)
      : cloneJson(inL ? left[k] : right[k], depth + 1);
  }
  return out;
}
```

输入按 `JSON.parse` 得到的普通数据理解，不处理 Date、Map 或循环引用。写的时候要能说清四点：

1. **为什么会终止**：每次递归都进入更小的子树。两个空对象没有键可遍历，直接得到空对象。遇到要整体替换的值，就按右侧内容做拷贝。
2. **为什么要深拷贝**：只出现在一侧的子树如果直接引用，改结果就会改到输入。
3. **复杂度**：按键查找平均常数时间计，时间和输出空间以左右两棵输入树的节点总数为上界，递归栈随访问深度增长。代码从深度 0 算起，走到超过 100 的节点就拒绝。被整体替换的旧子树可能根本不访问，这个检查不能代替输入校验。
4. **危险键**：来自外部的 `__proto__` 等键可能造成[原型污染](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution)，示例遇到禁用键就拒绝。也可以用 `Object.create(null)` 或 Map 存结果。

业务若要按元素 ID 合并数组，必须另定去重、顺序和冲突规则，不能偷偷拼接。授权、租户这类服务端字段也不该走通用合并，否则请求里的值会覆盖它们。测试至少覆盖空对象、null、三种类型冲突、单侧子树、危险键、超深输入，以及合并后修改结果不影响输入。

## 2×n 瓷砖铺地：按最左侧分成互斥情况

假设地板是完整的 `2×n` 矩形，只有相同的 `2×1` 瓷砖，允许旋转，不重叠也不留空，问不同覆盖方式的数量。先把条件讲清，若有障碍、瓷砖可区分或不能旋转，就得重新判断有哪些可行摆法。

设 `f(n)` 为铺满前 n 列的数量。从最左侧看：若放一块竖砖，它恰好占一列，剩余有 `f(n−1)` 种；若左上角放横砖，左下角也必须放一块横砖，二者占两列，剩余有 `f(n−2)` 种。这两类不重叠，且涵盖全部可能，因此：

`f(0)=1，f(1)=1；f(n)=f(n−1)+f(n−2)（n≥2）`。

![铺满 2×n 地板时，最左侧竖放一块砖留下 2×(n−1)，或横放两块砖留下 2×(n−2)；两类互斥且穷尽，因此方案数相加。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/domino-tiling-recurrence-v1.dark.png)
*观察最左侧如何被填满：横砖必须成对，才能留下一个更小的完整矩形。*

空地板的 1 种表示“不放任何砖”这一种完整方案，使 `f(2)=2` 的边界也成立。

```js
function countTilings(n) {
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('n 必须为非负安全整数');
  let prev = 1n, curr = 1n;
  for (let width = 2; width <= n; width++) {
    [prev, curr] = [curr, prev + curr];
  }
  return n === 0 ? prev : curr;
}
console.log(countTilings(10).toString()); // 89
```

从 `n=0` 到 `10` 的序列为 `1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89`。这是由上述边界和递推得到的结果；递归展开会重复计算相同宽度，滚动动态规划只需 O(n) 次加法和常数个状态。示例使用 BigInt 避免 JavaScript Number 整数精度问题，数字变大后的位运算成本不能忽略。

## 练一练

### 高频考点题 1：递归正确性

保证递归正确，下面哪项不是必须的？

- A. 有 base case
- B. 每次调用严格接近 base case
- C. 子问题结果能组合成当前答案
- D. 递归深度必须小于 10

**答案：D。** 数学上的递归正确性不要求深度小于10，但实际运行仍受栈空间限制。

### 高频考点题 2：分治的复杂度

分治算法的复杂度主要来自什么？

- A. 是否使用了递归这种写法
- B. 递归树的拆分与合并成本
- C. 代码行数
- D. 变量的个数

**答案：B。** 要合计递归树各层的所有子问题工作和叶子成本。快速排序各层划分均近似平衡时为 O(n log n)，持续选择极端 pivot 会退化到 O(n²)。

### 高频考点题 3：memoization 适用场景

记忆化（memoization）最适合哪种递归？

- A. 子问题彼此独立、不重复
- B. 存在大量重叠子问题
- C. 没有返回值的递归
- D. 递归深度为 1

**答案：B。** 比如斐波那契，缓存键包含完整状态、缓存不提前淘汰且单个状态的处理、加法与查表均按 O(1) 成本计算时，斐波那契的 O(n) 个不同状态总时间为 O(n)。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [阿里云 Agent Infra 一面：SGX、吞吐与日志写入](../../../interview/alibaba/ai/alibaba-ai-8.md)
- [字节全栈一面：RAG、Java 与线程池](../../../interview/bytedance/base/bytedance-base-37.md)
- [字节全栈：多智能体导购、客户端与系统评测](../../../interview/bytedance/base/bytedance-base-43.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [快手商业化效果营销一面：多 Agent 协作、Netty 与限流](../../../interview/kuaishou/ai/kuaishou-ai-4.md)
- [快手电商一面：RAG、技能验收与编排（2026 年 9 月）](../../../interview/kuaishou/ai/kuaishou-ai-27.md)
- [字节全栈二、三面：幂等、索引与字符串匹配](../../../interview/bytedance/base/bytedance-base-32.md)
- [字节 Agent 开发一面：上下文工程、协作与编程基础（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-19.md)
- [字节红果后端日常实习二面：多渠道、记忆与 ReAct](../../../interview/bytedance/base/bytedance-base-92.md)
- [字节二面：MySQL 索引、最大乘积子数组与推送重连](../../../interview/bytedance/base/bytedance-base-75.md)
- [字节财经保险 AI 全栈实习一面：项目设计、AI Coding 与 Diff](../../../interview/bytedance/base/bytedance-base-34.md)
- [腾讯混元 AI 后台开发暑期实习一面：数据安全、OpenClaw 与并发手写](../../../interview/tencent/ai/tencent-ai-27.md)
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
- [字节抖音电商 Agent 一面：分层、上下文与 GRPO](../../../interview/bytedance/base/bytedance-base-21.md)
- [腾讯云智武汉多轮：运行时、索引、锁与消息消费](../../../interview/tencent/base/tencent-base-4.md)
- [快手主站 SRE 一二三面：Agent Skill、性能排障与数据链路](../../../interview/kuaishou/ai/kuaishou-ai-5.md)
- [小红书 AI 研发一面：观测回放、多智能体与数据库](../../../interview/redbook/ai/redbook-ai-21.md)
- [字节搜广推引擎架构一面：JSON 输出、并发与系统基础](../../../interview/bytedance/base/bytedance-base-74.md)
<!-- interview-source-history:end -->

## 参考资料

- [NIST Dictionary of Algorithms and Data Structures: recursion](https://xlinux.nist.gov/dads/HTML/recursion.html)
- [NIST Dictionary of Algorithms and Data Structures: backtracking](https://xlinux.nist.gov/dads/HTML/backtrack.html)
- [NIST Dictionary of Algorithms and Data Structures: memoization](https://xlinux.nist.gov/dads/HTML/memoize.html)
- [RFC 8259：JSON](https://www.rfc-editor.org/rfc/rfc8259.html)
- [RFC 7396：JSON Merge Patch](https://www.rfc-editor.org/rfc/rfc7396)
- [MDN：Prototype pollution](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Prototype_pollution)
- [NIST DLMF §26.9：限制部分个数的整数划分](https://dlmf.nist.gov/26.9)
- [NIST DLMF §26.8：集合划分与第二类 Stirling 数](https://dlmf.nist.gov/26.8)
- [Python 3.14：combinations_with_replacement](https://docs.python.org/3.14/library/itertools.html#itertools.combinations_with_replacement)
- [Python 3.14：functools.cache](https://docs.python.org/3.14/library/functools.html#functools.cache)
- [Python 3.14：解释器递归上限](https://docs.python.org/3.14/library/sys.html#sys.getrecursionlimit)
