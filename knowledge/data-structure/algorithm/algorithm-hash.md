先存 `apple → 2`，再存 `grape → 3`。假设两个键都被分到 5 号桶，最后把 `apple` 更新成 9。现在查 `grape`，应该得到 3。**桶号只告诉你去哪里找，更新前还得比较键本身。**

哈希表先算出键（key）的哈希值，再用它定位到数组中的一个桶（bucket）。不同键落到同一位置就发生了碰撞。看图时注意，第二个键存在哪儿，查找时就得沿同样的规则去找它。

![可逐步播放：动画用 cat、owl 等示意键展示哈希取模、同桶拉链及本例从 8 扩到 16；静态回退用 apple、grape 演示同桶拉链与开放寻址。负载 0.75 是本例扩容条件，单链桶最坏查找 O(n)。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-hash-buckets-resize-anim-v2.dark.png)
*图：静态图用 `apple` 和 `grape` 对比两种做法。拉链法把它们留在同一个桶，线性探测则让 `grape` 找到空槽 6。动画另用 `cat` 和 `owl` 演示扩容。两组哈希值都是教学设定，静态图右下角是直接落桶的独立占用示意，不是左侧线性探测的迁移，也不按格子顺序配对；逐键迁移按下文计算。*

---

## 从 key 到 bucket

[NIST 的 hash table 定义](https://xlinux.nist.gov/dads/HTML/hashtab.html)包含 table、bucket、hash function 与 collision resolution。一个典型位置计算为：

```text
hashCode = hash(key)
index = normalize(hashCode) mod bucketCount
```

在同一张表中，按相等规则判为相同的键必须有相同的哈希值，作为键期间还要保持稳定。反过来，哈希值相同也可能是两个不同的键。甚至哈希值不同，取余后也可能同桶。

## 两类冲突处理

拉链法让每个 bucket 指向一个小集合，碰撞项存入链表、数组或树；开放寻址则把所有元素放在表内，发生碰撞后按线性、二次或双重哈希探测其他槽位。

负载因子 `α = 条目数 / 桶数`，同桶两个不同的键也要算两条。在分布和冲突策略相近时，负载升高通常使链或探测序列变长。动画约定放入第 6 条就扩容，`6 / 8 = 0.75` 变为 `6 / 16 = 0.375`。具体阈值和触发时机由实现决定。

动画中 `cat` 的哈希值是 13，`owl` 是 21。除以 8 余数都是 5，改为除以 16 后分别余 13 和 5。**重新定位不等于每个键都要搬家。** 如果把 21 换成 29，29 除以 16 也余 13，扩容后两者仍然同桶。

最坏情况下，大量 key 落入同一桶，查找可退化到 O(n)。面对不可信输入还要考虑碰撞攻击；运行时可能随机化字符串哈希或把长链转成平衡结构，但应用不能依赖未公开实现细节。

## 正确的最小映射

把下面整段放进支持 ES2020 的 JavaScript 环境。用 8 个桶，先放 `cat` 和 `apple`，再更新 `apple`。这次桶号由代码实际计算。先猜最后剩几条记录。

```javascript
class HashMap {
  constructor(size = 16) {
    if (!Number.isInteger(size) || size <= 0) {
      throw new RangeError('桶数必须是正整数');
    }
    this.buckets = Array.from({ length: size }, () => []);
    this.count = 0;
  }

  indexFor(key) {
    let hash = 2166136261;
    for (const char of String(key)) {
      hash ^= char.codePointAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) % this.buckets.length;
  }

  set(key, value) {
    const bucket = this.buckets[this.indexFor(key)];
    const pair = bucket.find(([storedKey]) => Object.is(storedKey, key));
    if (pair) {
      pair[1] = value;
      return;
    }
    bucket.push([key, value]);
    this.count += 1;
  }

  get(key) {
    const bucket = this.buckets[this.indexFor(key)];
    return bucket.find(([storedKey]) => Object.is(storedKey, key))?.[1];
  }
}

const table = new HashMap(8);
table.set('cat', 2);
table.set('apple', 3);
table.set('apple', 9);
console.log(table.indexFor('cat'), table.indexFor('apple')); // 7 7
console.log(table.count, table.get('cat'), table.get('apple')); // 2 2 9
```

第二次写 `apple` 时，`find` 先跳过同桶的 `cat`，再找到原来的 `apple`，改值就返回。只有新键才会执行 `push` 和 `count += 1`。只把第三次的键改成 `bee`，它也在 7 号桶，记录数会增到 3，`apple` 仍为 3。

示例只适合小表和字符串表示稳定的简单键，省略了扩容、删除和迭代顺序。计算字符串哈希要读完整个键。这里用 `Object.is` 比较，`+0` 和 `-0` 能各占一条。原生 `Map` 把它们看作同一个键。

## 用不变量解题

哈希题的关键是定义 key、value 与写入时机。

两数之和中，key 是已见过的数，value 是索引。假设整数和计算出的补数都在 JavaScript 的安全整数范围内。用 `twoSum([3], 6)` 试，答案应为 `null`，再加一个 3 才得到 `[0, 1]`。先查补数再写当前数，保证不会重复使用同一位置。

```javascript
function twoSum(nums, target) {
  const indexByValue = new Map();
  for (let i = 0; i < nums.length; i += 1) {
    const need = target - nums[i];
    if (indexByValue.has(need)) return [indexByValue.get(need), i];
    indexByValue.set(nums[i], i);
  }
  return null;
}
```

计数问题的 value 是频次；分组问题的 key 是规范化签名；去重只关心成员关系，使用 Set 更直接。若问题要求稳定输出、全部配对或保留重复位置，value 就可能是数组而不是单个索引。

## 字母异位词分组：把等价关系变成规范化 key

字母异位词要求每种字符出现的次数相同，字符顺序可以不同。分组时，key 不能是字符集合：`"ab"` 与 `"aab"` 的集合相同，次数却不同；字符编码之和也可能碰撞。应构造满足“签名相同，当且仅当两串互为异位词”的表示，再把原字符串追加到该签名对应的列表。

最直接的签名是排序后的字符序列：排序只改变位置，保留所有字符及其次数；两个序列排序后相同，意味着每种字符的次数都相同，反过来也成立。

| 原字符串 | 排序签名 | 归入的组 |
| --- | --- | --- |
| `eat` | `a,e,t` | 与 `tea`、`ate` 同组 |
| `tea` | `a,e,t` | 与 `eat`、`ate` 同组 |
| `tan` | `a,n,t` | 与 `nat` 同组 |

下面的 Python 示例用不可变元组作字典 key，保留原字符串，不把排序结果当作输出；[`sorted`](https://docs.python.org/3/library/functions.html#sorted)返回排序后的新列表，[字典 key 的可哈希要求](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)决定这里不能直接用列表作 key。

```python
def group_anagrams(words):
    groups = {}
    for word in words:
        signature = tuple(sorted(word))
        groups.setdefault(signature, []).append(word)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
# [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
```

扫描到第 i 个字符串后，每个已处理字符串恰好出现在自己签名的列表里，这是循环不变量。追加不会删除重复项；空字符串的签名是空元组，所以多个空串也能正确成组。组与组之间的顺序通常不影响分组正确性，若业务要求特定顺序，再单独定义排序规则。

设字符串数为 N、各串长度为 mᵢ、总字符数为 T、最长串长度为 L。在字典操作的平均性能模型下，排序、构造和哈希签名的总时间为 O(N + Σ mᵢ log(mᵢ + 1))，可上界为 O(N + T log(L + 1))；不能只说 O(N)，因为 key 也要构造和读取。唯一签名最坏保存 O(T) 个字符引用，返回的分组列表保存 O(N) 个原字符串引用，再加至多 O(L) 的当前排序临时空间，总额外空间上界为 O(N + T)，不复制输入字符串内容。

原题若只记录“字母异位词分组”，不能自行补上字符集条件。本例按 Unicode 码点处理并区分大小写，不把视觉相同但编码不同的字符自动合并；若需求按用户感知字符、忽略大小写或做 Unicode 规范化，应先约定这些规则。[LeetCode 49 的公开题面](https://leetcode.com/problems/group-anagrams/description/)明确限定小写英文字母，在这个额外前提下才可用固定 26 维计数元组作 key，把时间降为 O(T + 26N)。计数签名仍须保留各维边界，不能把数字直接无分隔拼接；字符集不固定时，排序签名更容易解释和验证。

## 前缀和：为什么保存最早位置

求和为 `k` 的最长连续子数组时，定义 `prefix[i]` 为下标 `0..i` 的和。若之前位置 `j` 的前缀和等于 `prefix[i] - k`，则 `j+1..i` 的和为 `k`。哈希表的 key 是前缀和，value 应保留它第一次出现的位置：对同一右端点，越早的左边界产生越长区间。

先放入 `0 → -1`，这样从数组第0项开始的解也能用同一规则处理。先查询再记录当前前缀和；相同前缀和不覆盖旧位置。下面的 Number 示例假设输入值、`k` 和所有前缀和均为安全整数；超出范围应改用一致的精确整数表示。

```javascript
function longestSubarraySum(nums, k) {
  const earliest = new Map([[0, -1]]);
  let sum = 0;
  let longest = 0;
  for (let i = 0; i < nums.length; i += 1) {
    sum += nums[i];
    if (earliest.has(sum - k)) {
      longest = Math.max(longest, i - earliest.get(sum - k));
    }
    if (!earliest.has(sum)) earliest.set(sum, i);
  }
  return longest;
}
```

例如 `[1, -1, 5, -2, 3]`、`k=3`，处理到下标3时前缀和为3，匹配初始的 `0 → -1`，得到长度4。负数让区间和无法按窗口长度单调变化，因此不能无条件套只适用于正数等约束的滑动窗口。哈希操作平均常数时间时，总时间为O(n)、额外空间为O(n)；没有非空解时返回0。

## 和为 K 的子数组：要保存频次，不能只保存最早位置

上节求最长长度，所以记录最早位置；[力扣 560](https://leetcode.com/problems/subarray-sum-equals-k/description/) 则要求**连续子数组个数**。同一个前缀和值出现多次，代表多个不同左边界，必须全部计数。定义 $P_0=0$、$P_j=\sum_{i=0}^{j-1}nums_i$，区间 $[i,j)$ 的和为 $P_j-P_i$；固定右边界 j，答案增量就是此前 $P_i=P_j-k$ 的次数。

```javascript
function subarraySum(nums, k) {
  const frequency = new Map([[0, 1]]);
  let prefix = 0, count = 0;
  for (const value of nums) {
    prefix += value;
    count += frequency.get(prefix - k) ?? 0;
    frequency.set(prefix, (frequency.get(prefix) ?? 0) + 1);
  }
  return count;
}

console.log(subarraySum([1, 1, 1], 2)); // 2
console.log(subarraySum([1, 2, 3], 3)); // 2
console.log(subarraySum([0, 0], 0));    // 3
console.log(subarraySum([1, -1, 1], 1)); // 3
```

扫描 `[1,2,3]`、k=3 时，初始表为 `{0:1}`；前缀1查询 -2 不命中，前缀3查询0增加1，前缀6查询3再增加1，对应 `[1,2]` 和 `[3]`。零前缀的初始一次表示空前缀，让从下标0开始的非空区间也被统计；它不是把空子数组算作答案。

每轮查询时，表只包含**当前右边界之前**的前缀。必须先查再写，否则 k=0 时会把当前前缀与自身配对，错误增加长度0的区间。`[0,0]` 有三个非空区间，也说明 value 不能是布尔值或一个最早索引。负数会破坏“窗口扩大则和增加”的单调性，一般整数输入不能无条件使用滑动窗口。

哈希操作平均常数时间的模型下，时间 O(n)、额外空间 O(n)。这份 JavaScript 示例要求输入、k、前缀和及结果计数都在 Number 的安全整数范围内；若超出，需要一致改用精确整数。空数组返回0。以上推导和边界由前缀和不变量给出。

## 无序流、Bitmap 与空间边界

有限无序输入可把较小一侧放入哈希集合，再扫描另一侧查成员；需要多重集合交集时，保存计数并在命中后扣减。若流没有结束标记，就不能声称已得到完整交集：未来元素仍可能与过去匹配。面对无界值域和无界历史，精确成员判断需要保留区分已见集合的信息，固定内存不能无条件处理任意增长的唯一元素。

Bitmap 以整数值对应位下标，已知有限值域 `[0,U)` 时用 U 位表达成员，空间约为 U/8 字节（另有结构开销），而不是只与已出现数量有关。Java `BitSet` 可增长，但容量增长仍要分配空间；这种 API 不会把巨大稀疏值域变成固定空间。[Java 21：BitSet 的下标与容量](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/BitSet.html)。

因此先确认值域、是否有序、窗口、是否可外存和何时算完成。可用哈希集合适应稀疏值，或在明确有限窗口内计算交集；分批需要持久保存跨批匹配信息，不能凭“每批很小”证明总空间有界。近似成员结构可能给出误报，若要求精确结果还需回查；不要把近似方案冒充精确交集。

## JavaScript Map、Set 与 Object

JavaScript 的 [Map 与 Set](https://tc39.es/ecma262/multipage/keyed-collections.html) 用 SameValueZero 判断键或成员是否相同。`Map` 接受任意值作键，提供 `has`、`size` 和插入顺序迭代。`Set` 只保留唯一成员。规范要求平均访问时间随元素数量的增长低于线性，没有指定必须采用某一种哈希表。[Python 字典](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)要求键可哈希，自 Python 3.7 起保证插入顺序。

普通 JavaScript 对象适合固定字段记录；属性 key 是字符串或 Symbol，还涉及原型链。把用户输入当字典 key 时使用 Map 或无原型对象，避免继承属性和 prototype pollution。内存中的 Map/Object 不具有持久化能力，不能“模拟 localStorage 持久化”；进程或页面结束后内容会消失。

## 复杂度与验证

若哈希计算和判等成本有界、分布良好、负载受控，通常按平均 O(1) 分析查找、插入和删除。按倍数扩容且迁移 n 个条目共花 O(n) 时，这笔开销摊到多次插入上为每次 O(1)。遍历还要看实现。例如 Java `HashMap` 的集合视图要扫桶，时间与桶数加条目数成正比。桶数远大于条目数时，只数条目会低估代价。

测试先查命中、未命中、同键更新、同桶不同键和特殊值判等。对支持删除、扩容的实现，再检查删除后重新插入和扩容后全部键可查。

如果任务只需要几十个固定字段，数组或对象可能更简单；需要有序范围查询时，树结构更合适。哈希表擅长精确 key lookup，不天然支持前缀、最小值或区间扫描。

## JDK 8 的 HashMap：结构、树化与扩容分别回答

题目明确问 JDK 8 时，应单独核对该版本，不能拿较新 JDK 的实现当历史证据。以下限定 **OpenJDK 8u402-b06**：`HashMap` 用桶数组保存映射，普通桶以链表连接冲突节点，满足条件的桶可改用红黑树。JDK 8 的 [JEP 180](https://openjdk.org/jeps/180)将高冲突桶转为平衡树作为实现改进，目的是缓解长冲突链的查找代价；它没有改变 `Map` 接口，也没有承诺迭代顺序或并发安全。

读这版的 [`hash`、`putVal`、`resize` 和 `treeifyBin` 源码](https://github.com/openjdk/jdk8u/blob/jdk8u402-b06/jdk/src/share/classes/java/util/HashMap.java)，先看定位。非空 key 的 `hashCode()` 记作 `h`，扰动后得到 `hash = h ^ (h >>> 16)`。容量为 2 的幂，桶号用 `(capacity - 1) & hash` 计算。同桶仍须判等。

再看普通 `put` 走 `putVal` 的链尾追加分支。`TREEIFY_THRESHOLD = 8`，计数从 0 开始。原链有 8 个不同键，追加第 9 个时 `binCount` 为 7，才满足这里的 `>= 8 - 1`。即便走到 `treeifyBin`，容量还小于 `MIN_TREEIFY_CAPACITY = 64` 时也会先尝试扩容。更新已有键会提前返回。另一个扩容判断看全表，插入新映射后条目数**超过**当前阈值才触发。

容量翻倍时，旧桶中的普通链表按 `(node.hash & oldCapacity)` 分为两组，分别留在原下标或移动到“原下标 + 旧容量”，并保留各组相对次序。例如旧容量为 16，扰动后的哈希值 3 与 19 原来都落在桶 3；扩为 32 后分别落在 3 和 19。这里重新确定的是桶位置，不需要为这些节点重新调用 key 的 `hashCode()`；树桶另走拆分逻辑。这个示例解释扩容机制，不是并发正确性证明。

## 历史追问：JDK 7 的并发扩容为什么可能成环

讨论这条历史故障链时，必须注明版本。以下根据 [OpenJDK 7u80-b15 的 HashMap.transfer](https://github.com/openjdk/jdk7u/blob/jdk7u80-b15/jdk/src/share/classes/java/util/HashMap.java)解释一种允许发生的线程交错，不声称本机已复现故障。其迁移循环先保存 `next = e.next`，再把 `e` 头插入新桶；节点本身是共享的，两个线程各自的新数组并不隔离节点的 `next`。

假设旧链为 `A → B → null`，两个节点扩容后仍落在同一新桶。T1 保存 `e=A, next=B` 后暂停；T2 先完成头插迁移，使节点链接变为 `B → A → null`。T1 恢复后，仍从保存的 B 继续，但读取到的 B.next 已被 T2 改为 A；在它自己的新桶中先插 A、再插 B、再处理回到的 A，最后把 A.next 指向 B，于是形成 `A ↔ B`。查找一个映射到该桶、却不存在的 key 时，遍历可能无法结束。是否恰好触发取决于实际交错与桶分布，并非并发写入必然成环。

![JDK7 HashMap 头插扩容的成环交错：旧链 A→B；T1 记下 e=A、next=B 后暂停；T2 完成迁移，链被头插反转成 B→A；T1 恢复后先插 A，再处理 B，读到的 B.next 已是 A，于是又去处理 A，把 A.next 指向 B，最终 A 和 B 互相指向形成环](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-hash-jdk7-cycle-v1.dark.png)
*图：两个线程各有新桶数组，却在搬同一批节点；这是依据旧版源码构造的可能交错，不是 JDK 8 之后的扩容实现。*

前一节的 JDK 8 链表拆分保留组内顺序，不能把上述头插反转机制原样套到 8 或 17。机制改变也不赋予 HashMap 并发安全：共享结构性更新仍须外部同步，或改用满足操作合同的并发容器。线程安全协议与扩容算法要分别说明，不能以“新版不会按这条旧路径成环”推出“新版可放心并发写”。

## Java 底层实现：先限定 JDK，再比较并发控制

下面以 **OpenJDK 25 GA** 源码为例，区分实现细节与公共 API 合同。`HashMap` 使用桶数组，容量为 2 的幂，非空 key 的 `hashCode` 与其高 16 位异或后参与 `(capacity-1) & hash` 定位；同桶还要用 key 相等性判定映射。桶通常是链表，也可转为红黑树；`putVal`、`treeifyBin` 使用链长阈值与最小表容量共同决定树化，源码常量分别为 8 和 64，容量不足时优先扩容，不能简化成“第 8 项一定树化”。扩容按新容量重新分布桶，2 倍扩容时可依据旧容量对应的哈希位把同桶节点分开。参见 [OpenJDK 25 HashMap 源码](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/util/HashMap.java)。

这些结构没有自动提供同步。`HashMap` 的 [Java SE 25 合同](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html)允许 null key/value，但共享的结构修改需要外部同步；树化也不是并发安全开关。容量、负载因子和碰撞质量影响性能，`hashCode`/`equals` 本身的代价也不能忽略。

同版本 `ConcurrentHashMap` 仍是分桶哈希结构，但增加了并发访问协议：空桶首次插入可用 CAS 发布；已有普通链表桶的更新以桶首节点作为 `synchronized` 锁，并在持锁后重新确认它仍是当前桶首；长桶可用专门的树桶结构。扩容通过迁移标记 `ForwardingNode` 指向新表，其他线程可以帮助搬迁，而非无条件把全表操作都串行化。这些是 [OpenJDK 25 ConcurrentHashMap 源码](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/util/concurrent/ConcurrentHashMap.java)的具体设计，不能总结成“所有操作都只用 CAS”。

[ConcurrentHashMap 的公共合同](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html)说明，get 等读取通常不阻塞；对某个 key 的更新与读到该更新结果的非 null 读取之间有 happens-before 关系。它不允许 null key/value，迭代不是全表某一时刻的一致快照，多个方法的组合也不自动原子：先 `containsKey` 再 `put` 应按意图改用 `putIfAbsent`、`compute` 等对应原子 API，多 key 不变量另定协议。容器线程安全也不会自动保护 value 对象内部的任意修改。

历史上，[OpenJDK 7u80 的 ConcurrentHashMap](https://github.com/openjdk/jdk7u/blob/jdk7u80-b15/jdk/src/share/classes/java/util/concurrent/ConcurrentHashMap.java)由多个 `Segment` 管理各自的桶表，`Segment` 继承 `ReentrantLock` 来协调更新。面试中“分段锁”可用于解释这个版本，不能用它替代上述 25 GA 的分桶、CAS、桶级锁和协助扩容机制；先报实现版本，再沿定位、冲突、扩容和并发合同展开即可。

## Java HashMap：遍历删除不是并发协议

HashMap 的集合视图迭代器对结构变化执行尽力而为的 fail-fast 检查；在迭代器建立后直接增删 map，可能触发 ConcurrentModificationException。单线程正确删除应通过迭代器自身 remove，或让集合视图 removeIf 按其契约处理；仅更新已有 key 的 value 与增删映射不是同一类结构修改。[JDK 21 HashMap 契约](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html)同时指出，不能依赖该异常证明程序并发正确。

下面用伪代码展示调用顺序，假设没有其他修改者，迭代器支持删除。

```text
iterator = map.entrySet().iterator()
while iterator.hasNext():
    entry = iterator.next()
    if shouldRemove(entry):
        iterator.remove()  // 删除刚由 next 返回的映射
```

一次 next 后最多删除该项一次，先 remove 或重复 remove 不符合迭代器状态。增强 for 隐含使用迭代器，但循环内直接 map.remove 并不是这个迭代器的 remove。多线程共享 HashMap 还需外部同步或采用具有合适契约的并发集合；“没抛异常”不是线程安全证据。

## 单例服务中的 Map：并发安全与容量是两件事

以 Spring Controller 为教学场景：默认 singleton 是同一容器中同一 bean 定义共享一个实例，并不是每次请求新建对象，也不是跨所有进程唯一。[Spring 7.0.5 的作用域说明](https://github.com/spring-projects/spring-framework/blob/v7.0.5/framework-docs/modules/ROOT/pages/core/beans/factory-scopes.adoc)区分 singleton 与 request 等作用域。因此实例字段中的可变 Map 可能同时被多个请求访问，须先辨认它保存请求临时数据、共享业务状态还是缓存。

临时数据优先放在请求内的局部变量或明确的请求状态中；真正共享的数据应为所有相关读写选择一致的同步协议。普通 HashMap 不提供并发安全，`containsKey` 后再 `put` 的复合判断也不能只凭换一个容器就认定原子。若一个业务不变量涉及多项、外部数据库或多个服务实例，还需对应的锁、事务或权威状态合同；内存 Map 不承担跨进程事实源。

容量另行设计：不断加入新 key、没有淘汰或删除的 Map 会保留可达对象；采用并发容器不等于获得 TTL、容量上限或租户隔离。缓存要明确最大条目/字节预算、过期与失效、热点和拒绝/淘汰策略，并监控条目数、内存和 GC。原始 Controller 代码未给出时，只能按这些方向审查，不能断言已经发生某个具体竞态或给出假装测试过的补丁。[JDK 25 HashMap 契约](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html)说明同步与 fail-fast 的范围；这里的服务设计是教学分析。


## 练一练

### 高频考点题 1：负载因子

采用开放寻址、哈希分布和探测策略相近时，负载因子 α 升高，平均探测通常会怎样？

- A. 冲突增多，探测变长
- B. 查找一定更快
- C. 内存占用一定会随之减少
- D. 不会有任何影响

**答案：A。** 探测冲突通常更频繁，具体扩容由实现按阈值策略决定；本例在 0.75 扩容，并非所有实现都在该数值触发。

### 高频考点题 2：最坏情况

未树化的单链桶内已有 n 个不同键，查找一个不存在的键时，最坏时间复杂度是多少？

- A. O(n)
- B. O(1)
- C. O(log n)
- D. O(n²)

**答案：A。** 需要逐个比较桶内的 n 个键，因此最坏为 O(n)。其他实现可能树化长链或采取不同碰撞处理策略，不能一概而论。

### 高频考点题 3：插入相同 key

实现哈希表 put 时，相同的 key 再次插入应该怎样？

- A. 更新原有的 value
- B. 再新增一条记录
- C. 抛出重复 key 的异常
- D. 忽略新值

**答案：A。** 否则同一个 key 会出现多条记录，查找结果不确定。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent 一面：会话记忆、并发更新与算法](../../../interview/bytedance/base/bytedance-base-29.md)
- [美团容器平台 JAVA 一二面：消息一致性、MCP 权限与代码审查](../../../interview/meituan/ai/meituan-ai-5.md)
- [蚂蚁后端一面：多级缓存、库存容灾与消息选型](../../../interview/antfin/base/antfin-base-1.md)
- [字节全栈一面：RAG、Java 与线程池](../../../interview/bytedance/base/bytedance-base-37.md)
- [字节 Managed Agent 校招一面：评测、运行链路与后端基础](../../../interview/bytedance/base/bytedance-base-26.md)
- [阿里 Java 研发一面：Agent 协作、Kafka 与 Redis](../../../interview/alibaba/ai/alibaba-ai-33.md)
- [字节 Agent 开发一面：上下文工程、协作与编程基础（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-19.md)
- [腾讯混元后台一面：Java 并发、限流与 Agent 工程](../../../interview/tencent/ai/tencent-ai-28.md)
- [字节 Agent Infra 校招：运行时、MySQL 与 LRU](../../../interview/bytedance/base/bytedance-base-25.md)
- [商盟支付 Java 开发实习一面：交易去重、并发与消息](../../../interview/shangmeng/ai/shangmeng-ai-1.md)
- [阿里国际 AI 应用研发一面：JDK 8、消息可靠性与 RAG](../../../interview/alibaba/ai/alibaba-ai-25.md)
- [华为后训练与强化学习实习一面：分类模型、训练并行与排序](../../../interview/huawei/ai/huawei-ai-4.md)
- [松鼠 AI 一面：分片上传、Java 基础与异步大模型链路](../../../interview/songshu/ai/songshu-ai-1.md)
- [腾讯 AI Agent 应用开发一面：上下文、强化学习与系统基础](../../../interview/tencent/ai/tencent-ai-11.md)
- [海康威视 AI Agent 开发一面：可靠工具与任务状态](../../../interview/hikvision/ai/hikvision-ai-1.md)
- [字节 AML / 火山方舟 AI Infra 一面：Agent Runtime、OS 与网络（2026 年 8 月）](../../../interview/bytedance/base/bytedance-base-17.md)
- [阿里国际 AI 开发一面：Agent 恢复、上下文与评测](../../../interview/alibaba/ai/alibaba-ai-41.md)
- [腾讯后台开发暑期一面：Java 内存、并发与检索](../../../interview/tencent/ai/tencent-ai-31.md)
<!-- interview-source-history:end -->

## 参考资料

- [NIST Dictionary of Algorithms and Data Structures: hash table](https://xlinux.nist.gov/dads/HTML/hashtab.html)
- [Python dictionary view objects and mapping types](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)
- [OpenJDK 7u80-b15：HashMap 头插迁移的历史实现](https://github.com/openjdk/jdk7u/blob/jdk7u80-b15/jdk/src/share/classes/java/util/HashMap.java)
- [JEP 180：JDK 8 高冲突 HashMap 桶的平衡树改进](https://openjdk.org/jeps/180)
- [OpenJDK 8u402-b06：HashMap 的哈希、插入、树化与扩容](https://github.com/openjdk/jdk8u/blob/jdk8u402-b06/jdk/src/share/classes/java/util/HashMap.java)

- [JDK 25 — HashMap](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html)
- [JDK 25 — ConcurrentHashMap](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html)
- [OpenJDK 25 GA — HashMap 实现](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/util/HashMap.java)
- [OpenJDK 25 GA — ConcurrentHashMap 实现](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/util/concurrent/ConcurrentHashMap.java)
- [OpenJDK 7u80-b15 — Segment 历史实现](https://github.com/openjdk/jdk7u/blob/jdk7u80-b15/jdk/src/share/classes/java/util/concurrent/ConcurrentHashMap.java)
- [Spring 7.0.5 — Bean scopes](https://github.com/spring-projects/spring-framework/blob/v7.0.5/framework-docs/modules/ROOT/pages/core/beans/factory-scopes.adoc)

- [Python：sorted 与新排序列表](https://docs.python.org/3/library/functions.html#sorted)
- [LeetCode 49：Group Anagrams 题面与字符集约束](https://leetcode.com/problems/group-anagrams/description/)
