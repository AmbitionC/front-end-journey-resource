字符串算法首先要定义“字符”和“相等”，再选择扫描、窗口或模式匹配。直接套用 `split('')`、正则或反转数组，常会在 Unicode、转义和复杂度上产生隐藏错误。

![KMP 失配回退示意。文本是 ABABAC，模式串是 ABAC，前缀表 lps 为 0、0、1、0。第一步：前三位 ABA 都对上，在 text[3]=B 与 pattern[3]=C 处失配。第二步：文本指针 i 保持在 3 不动，模式指针 j 退到 lps[2]=1，相当于模式串右移两格，因为已匹配的 ABA 前后缀都是 A，开头的 A 不用再比，接着比较 text[3]=B 和 pattern[1]=B。文本指针从不回退，建表 O(m)、搜索 O(n)。下方提醒字符有三个层次：JavaScript 的 length 和下标按 UTF-16 code unit 计，for...of 按 code point 走，用户看到的字符是 grapheme cluster，可能由多个 code point 组成](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/string-kmp-prefix-fallback-v2.dark.png)
*图：失配时文本指针 i 不动，模式指针 j 按前缀表退到 lps[j-1]；下方提醒「用户看到的字符」不一定等于一个索引单位。*

---

## “字符”有三个常见层次

JavaScript 字符串按 UTF-16 code unit 存储，`length` 与下标统计 code unit。迭代器 `for...of` 按 Unicode code point 前进，但一个用户感知的 grapheme cluster 仍可能由多个 code point 组成，例如字母加组合标记、肤色修饰或家庭 emoji。

[Unicode Standard Annex #29](https://unicode.org/reports/tr29/)定义了 grapheme、word 与 sentence 的默认分段算法。面向光标移动、字符上限或 UI 截断时，应使用 `Intl.Segmenter` 或等价实现：

```javascript
const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'grapheme' });
const family = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}'; // 用零宽连接符连成一个家庭表情
const graphemes = [...segmenter.segment('A\u0301' + family)].map(item => item.segment);
```

算法题若明确输入仅为 ASCII，可以按下标处理；产品代码必须把这个假设写进契约。

## 安全的常见变换

字符串没有原地 `reverse()`。按 code point 反转可以写成：

```javascript
const reverseCodePoints = value => [...value].reverse().join('');
```

它仍可能拆开 grapheme cluster；用户可见文本需要先分段。snake_case 转 camelCase 应明确大小写规则并真正删除分隔符：

```javascript
function snakeToCamel(value) {
  return value.toLowerCase().replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase());
}
```

若目标是替换字面量，优先 `replaceAll(search, replacement)`；把用户输入拼进 `new RegExp(search)` 会让 `.`、`[` 等改变模式语义，除非先正确转义且确实需要正则。

## 滑动窗口

连续子串问题常维护一个合法窗口。右指针扩张并更新状态，约束被破坏时移动左指针，直到不变量恢复。最长无重复子串的不变量是“窗口内每个 code point 最多一次”：

```javascript
function longestUnique(text) {
  const lastIndex = new Map();
  let left = 0;
  let best = 0;
  let right = 0;

  for (const char of text) {
    if (lastIndex.has(char)) {
      left = Math.max(left, lastIndex.get(char) + 1);
    }
    lastIndex.set(char, right);
    best = Math.max(best, right - left + 1);
    right += 1;
  }
  return best;
}
```

更新 `left` 时取 max，避免窗口因遇到窗口外的旧字符而向左倒退。若语义是 grapheme cluster，先分段再应用相同窗口。

## 每种字符至少出现 k 次：按低频字符分治

“没有重复字符”与“出现的每种字符都至少重复 k 次”是两份不同的约束。后者不能直接套用“当前窗口不合法，就立即收缩左边界”：例如 k=2 时，`a` 不合法，扩张成 `aa` 后合法，再扩张成 `aab` 又不合法，继续到 `aabb` 又恢复合法。字符尚未达到 k 次，并不意味着它应该立即被移出窗口。

下面采用明确的**教学合同**：输入字符串和正整数 k，返回最长连续子串的长度，要求子串中每个出现的字符都至少出现 k 次；无解或空串返回 0。按 Unicode code point 计数，不做大小写折叠或归一化。这不是对只提供题号、题名的面试记录补写完整输入约束。

[NIST 对分治的定义](https://xlinux.nist.gov/dads/HTML/divideAndConquer.html)强调拆成更小的子问题再组合答案。在此合同下，可以用当前区间内的**低频字符作为分隔点**：

1. 统计当前区间中每种字符的频次。若某字符出现次数小于 k，则当前区间的任何子串也不可能把它增加到 k 次，所以合法子串不能包含它。
2. 按这些字符的所有位置切开，只在剩下的连续片段中继续求解。一个合法子串不可能跨越被排除的位置，因此不会漏掉答案。
3. 每个片段都要重新计数。没有低频字符时，整段已经合法，取整段长度；否则取各子问题答案的最大值。长度小于 k 的片段可直接排除。

![左边 ababbc 在 k 等于 2 时按只出现一次的 c 切开，剩余 ababb 中 a 出现 2 次、b 出现 3 次，答案为 5；右边 aabcabb 在 k 等于 3 时也按 c 切开，但 aab 与 abb 必须重新计数，两段均不合法，答案为 0](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-string-frequency-split-v1.dark.png)
*图：右例中 a、b 在原串各出现 3 次，切开后却都不够；不能把原串频次直接当成子问题的频次。*

下面用显式栈保存待处理区间，避免深层函数调用。区间采用左闭右开 `[lo, hi)`，不复制每段子串：

```javascript
function longestAtLeastK(text, k) {
  if (typeof text !== 'string' || !Number.isSafeInteger(k) || k < 1) {
    throw new TypeError('Expected a string and a positive safe integer');
  }
  const chars = Array.from(text);
  const pending = [[0, chars.length]];
  let best = 0;

  while (pending.length) {
    const [lo, hi] = pending.pop();
    if (hi - lo < k || hi - lo <= best) continue;
    const frequency = new Map();
    for (let i = lo; i < hi; i++) {
      frequency.set(chars[i], (frequency.get(chars[i]) ?? 0) + 1);
    }

    let start = lo;
    let split = false;
    for (let i = lo; i < hi; i++) {
      if (frequency.get(chars[i]) < k) {
        split = true;
        if (i - start >= k) pending.push([start, i]);
        start = i + 1;
      }
    }
    if (!split) best = Math.max(best, hi - lo);
    else if (hi - start >= k) pending.push([start, hi]);
  }
  return best;
}
```

例如 `('ababbc', 2)` 返回 5，`('aabcabb', 3)` 返回 0，`('\u{1F600}\u{1F600}a', 2)` 返回 2。k=1 时整串合法；k 大于字符数时无解。这里的“字符”仍不是 grapheme cluster，需要按用户感知字符处理时，应先按前面的分段合同调整输入。

设长度为 n、不同字符数为 D。同一分治深度的区间互不重叠，总扫描量至多 O(n)；每次继续分割都会从该路径上删除至少一种字符，深度至多 D，因此时间上界为 O(nD)，一般输入最坏可达 O(n²)。字符数组、待处理区间和频次表的存活额外空间合计 O(n)。只有字符集大小被明确固定时，才能把 D 当作常数，不能仅因“用了分治”就声称 O(n log n)。

## 最长回文子串的长度：枚举奇偶中心

回文子串要求一段**连续**字符正反相同，不能跳过中间字符；最长回文子序列是另一个问题。只要求 $O(N^2)$ 时间并返回长度时，可以枚举中心，再向左右扩展，不必先建立整张动态规划表。输入字符范围、最大长度和空串规则仍须先确认，不能从题名补成某道题的约束。

每个非空回文都有一个中心：奇数长度围绕某个字符，偶数长度围绕相邻字符之间的间隙。例如下面按 ASCII 字符说明，索引从 0 开始：

| 文本 | 初始左右端点 | 扩展后覆盖 | 长度 |
|---|---|---|---:|
| `aba` | `(1, 1)`，中心为 `b` | `a b a` | 3 |
| `abba` | `(1, 2)`，中心为两个 `b` 的间隙 | `a b b a` | 4 |

扩展前内部已是回文，只有两个端点相等时，才能把它扩大一层；边界外或端点不同即停止。停止时 `left`、`right` 已分别越过最后一个有效端点，长度为 `right - left - 1`。枚举所有字符中心与间隙中心就覆盖了所有非空回文，取其中最大长度即可。

下面是教学合同：按 Unicode code point 精确比较，空串返回 0，不做大小写折叠或 Unicode 归一化；这不是对原题未给条件的还原。

```javascript
function longestPalindromeLength(text) {
  const chars = Array.from(text);
  let best = 0;

  function expand(left, right) {
    while (left >= 0 && right < chars.length && chars[left] === chars[right]) {
      left -= 1;
      right += 1;
    }
    return right - left - 1;
  }

  for (let i = 0; i < chars.length; i += 1) {
    best = Math.max(best, expand(i, i), expand(i, i + 1));
  }
  return best;
}
```

有 $O(N)$ 个中心，每个最多扩展 $O(N)$ 次，最坏时间 $O(N^2)$，例如全部字符相同的文本。扩展本身只用常数工作空间，但本实现的 `Array.from` 保存字符数组，因此**总额外空间为 $O(N)$**；不能把整个实现称为 $O(1)$ 空间。

按此合同，空串、`a`、`abba`、`abc`、`aaaa`、`'\u{1F600}a\u{1F600}'` 分别返回 0、1、4、1、4、3。JavaScript 的[String 迭代器规范](https://tc39.es/ecma262/multipage/text-processing.html#sec-string.prototype-%symbol.iterator%)按 code point 生成元素；组合字素仍可能由多个 code point 组成。若业务要按用户感知字符计长，应先按前述 Unicode 分段规则得到 grapheme 数组，再采用同一中心扩展不变量，另计分段成本。

## KMP 为什么不回退文本指针

朴素匹配在每个起点重新比较，最坏为 O(nm)。Knuth、Morris 与 Pratt 的[原始论文](https://www.cs.jhu.edu/~misha/ReadingSeminar/Papers/Knuth77.pdf)构造模式串的前缀信息：当已匹配 `pattern[0..j)` 却失配时，最长真前缀与后缀告诉我们哪些字符仍可复用。

```javascript
function buildLps(pattern) {
  const lps = Array(pattern.length).fill(0);
  for (let i = 1, length = 0; i < pattern.length;) {
    if (pattern[i] === pattern[length]) {
      lps[i] = ++length;
      i += 1;
    } else if (length > 0) {
      length = lps[length - 1];
    } else {
      i += 1;
    }
  }
  return lps;
}

function indexOfKmp(text, pattern) {
  if (pattern === '') return 0;
  const lps = buildLps(pattern);
  for (let i = 0, j = 0; i < text.length;) {
    if (text[i] === pattern[j]) {
      i += 1;
      j += 1;
      if (j === pattern.length) return i - j;
    } else if (j > 0) {
      j = lps[j - 1];
    } else {
      i += 1;
    }
  }
  return -1;
}
```

文本指针 i 不因失配回退，构建 lps 为 O(m)，搜索为 O(n)。示例按 UTF-16 code unit 匹配，适合明确的代码单元模式；自然语言等价还可能涉及 normalization、case folding 与 locale。

## 最小编辑距离：比较两个前缀的三种结尾

编辑距离先要约定允许的操作及其代价。这里采用 Levenshtein 距离的教学版本：把字符串 A 变成 B，只允许插入、删除、替换一个字符，每次代价为 1，相同字符保留时为 0；交换两个相邻字符不算一次操作。[NIST 的定义](https://xlinux.nist.gov/dads/HTML/Levenshtein.html)给出这三类编辑；仅有“最小编辑距离”题名时，不能推定字符范围、加权代价或交换规则。

令 `dp[i][j]` 表示 A 的前 i 个字符变成 B 的前 j 个字符的最少编辑次数，前缀长度包含 0。空串变成长为 j 的前缀要插入 j 次，所以 `dp[0][j] = j`；长为 i 的前缀变成空串要删除 i 次，所以 `dp[i][0] = i`。

接下来考察末尾如何对应。删除 A 的末字符，依赖上方 `dp[i-1][j] + 1`；插入 B 的末字符，依赖左方 `dp[i][j-1] + 1`；替换或保留双方末字符，依赖左上方 `dp[i-1][j-1] + cost`，其中相同字符的 cost 为 0，否则为 1。三者取最小，不能只因末字符不同就贪心地选替换。这是 [MIT 6.006 的前缀子问题思路](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/487dc976eabd0f9bcd6a3c385203ea27_MIT6_006S20_r16.pdf)；下表以 `cat` 变成 `cut` 为例，行、列分别表示两串的前缀：

| A 前缀 \ B 前缀 | 空串 | c | cu | cut |
|---|---:|---:|---:|---:|
| 空串 | 0 | 1 | 2 | 3 |
| c | 1 | 0 | 1 | 2 |
| ca | 2 | 1 | 1 | 2 |
| cat | 3 | 2 | 2 | 1 |

`ca` 到 `cu` 的左上方为 0，替换 a 为 u 后得到 1；最后两个 t 相同，沿左上方保留该值，右下角答案就是 1。每个状态只依赖更短前缀，按行填表时依赖都已求出。

```javascript
function editDistance(source, target) {
  const a = Array.from(source), b = Array.from(target);
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[n][m];
}
```

本例用 `Array.from` 按 Unicode code point 迭代，避免把笑脸 `'\u{1F600}'` 的 surrogate pair 拆成两次删除，但仍可能拆开组合字素或家庭 emoji；[字符串迭代器文档](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/Symbol.iterator)与前述 Unicode 分段规则说明了这个区别。这里逐 code point 精确比较，不自动归一化：`editDistance('é', 'e\u0301')` 为 2。若产品要求按用户感知字符计费或比较，应先约定归一化与 grapheme 分段，再对分段数组应用相同递推。

空串到空串为 0，空串到 `abc` 为 3，`ab` 到 `ba` 为 2，不能把交换当成一次编辑。字符长度为 n、m 时，完整表的时间和空间为 $O((n+1)(m+1))$，非空时通常写为 $O(nm)$。只求距离可压缩 DP 工作空间为 $O(\min(n,m)+1)$，字符数组仍占 $O(n+m)$；本例保留完整表以展示状态，但只返回距离，恢复具体操作还需回溯最优前驱。

## 设计与测试边界

先写清返回第一个位置、所有位置还是布尔值；是否允许重叠匹配；空模式如何处理；大小写与 normalization 是否敏感。测试至少包括空串、完全相同、找不到、模式比文本长、重复前后缀、重叠命中、surrogate pair 与组合字符。

短文本的一次搜索通常直接用标准库最清晰。KMP 的价值是理解如何利用已知匹配信息避免回溯，并在需要线性最坏界、流式扫描或大量重复前缀时提供可预测行为。

## 版本号分段比较：不要先转成浮点数

[LeetCode 165](https://leetcode.com/problems/compare-version-numbers/)比较用点分隔的非负整数字段，忽略前导零，缺失段当零；它不是带预发布标签的完整 SemVer。`1.10` 不能按小数与 `1.2` 比较，超长字段也不能直接 parseInt 后假定无溢出。

去掉前导零后，先比较数字字符长度，再比较等长 ASCII 数字串，便可避免整数范围问题。以下实现额外拒绝空字段等非法输入，合法输入下扫描与比较总时间 O(n+m)，拆分数组占 O(n+m) 空间。

```javascript
function compareVersions(a, b) {
  const valid = /^\d+(\.\d+)*$/;
  if (!valid.test(a) || !valid.test(b)) throw new TypeError('Invalid version');
  const x = a.split('.'), y = b.split('.');
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const left = (x[i] ?? '0').replace(/^0+/, '') || '0';
    const right = (y[i] ?? '0').replace(/^0+/, '') || '0';
    if (left.length !== right.length) return left.length < right.length ? -1 : 1;
    if (left !== right) return left < right ? -1 : 1;
  }
  return 0;
}
```

例如 `1.01` 与 `1.001` 相同，`1.0.0` 与 `1` 相同，`1.10` 大于 `1.2`。测试还应覆盖超出安全整数的字段和非法输入，不能只依赖原帖缺失截图。

## 练一练

### 高频考点题 1：length 的含义

JavaScript 里，笑脸用 `'\u{1F600}'` 表示。`'\u{1F600}'.length` 是多少？

- A. 1
- B. 0
- C. 4
- D. 2

**答案：D。** length 按 UTF-16 code unit 计数，这个笑脸占两个码元；用户可见字符还要按字形簇分段。

### 高频考点题 2：滑动窗口更新 left

「无重复字符最长子串」更新 left 时为什么要取 max？

- A. 为了让窗口变大
- B. 防止窗口左边界回退
- C. 为了跳过所有空格
- D. 没有必要，直接把 left 赋值为旧位置加一

**答案：B。** 旧位置可能已在窗口左侧，直接赋值会让 left 回退。

### 高频考点题 3：最长回文子串

中心扩展法求最长回文子串，需要枚举哪些中心？

- A. 每个字符和字符间空隙
- B. 只枚举每个字符
- C. 只枚举字符串中点
- D. 只枚举首尾两个字符作为中心

**答案：A。** 奇数长度以字符为中心，偶数长度以空隙为中心，总共 2n−1 个中心。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AIDP 后端实习二面：多 Agent、RAG 与字符串](../../../interview/bytedance/base/bytedance-base-84.md)
- [字节全栈实习：Session、权限与前端基础](../../../interview/bytedance/base/bytedance-base-46.md)
- [字节全栈与测试：JVM、并发与 SQL 排查](../../../interview/bytedance/base/bytedance-base-56.md)
- [字节中国交易与广告 AI 全栈实习一面：Skill、MCP 与回文](../../../interview/bytedance/base/bytedance-base-79.md)
- [字节 TRAE 后端秋招二面：项目逻辑、工具与编辑距离](../../../interview/bytedance/base/bytedance-base-76.md)
- [华为 AI 应用一面：Agent 与幻觉治理、K-Median 与滑动窗口](../../../interview/huawei/ai/huawei-ai-6.md)
<!-- interview-source-history:end -->

## 参考资料

- [NIST：Divide and conquer](https://xlinux.nist.gov/dads/HTML/divideAndConquer.html)：分治的一般定义；本文频次约束解法在明确的教学合同下给出证明与示例。
- [Fast Pattern Matching in Strings](https://www.cs.jhu.edu/~misha/ReadingSeminar/Papers/Knuth77.pdf)
- [Unicode Standard Annex #29: Text Segmentation](https://unicode.org/reports/tr29/)
- [NIST：Levenshtein distance](https://xlinux.nist.gov/dads/HTML/Levenshtein.html)
- [MIT 6.006：动态规划练习中的编辑距离](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/487dc976eabd0f9bcd6a3c385203ea27_MIT6_006S20_r16.pdf)
- [MDN：String.prototype[Symbol.iterator]()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/Symbol.iterator)
- [ECMAScript：String.prototype[Symbol.iterator]](https://tc39.es/ecma262/multipage/text-processing.html#sec-string.prototype-%symbol.iterator%)：本文中心扩展代码采用的 code point 迭代语义。
