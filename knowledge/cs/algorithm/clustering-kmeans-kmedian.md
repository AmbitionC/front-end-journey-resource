K-Means 和 K-Median 都把样本分成 K 组，做法都是“分配样本—更新中心”两步交替，直到分配不再变化。两者的区别在于距离和中心：K-Means 用平方欧氏距离，中心取簇内均值；K-Median 用曼哈顿距离，中心取簇内每一维的中位数。笔试和面试里，这类题最常丢分的地方不是循环本身，而是“中心到底怎么更新”和空簇、距离相同、迭代上限这些边界规则。

## 为什么需要聚类

聚类是无监督的分组：没有标签，只按样本之间的距离把相近的放在一起。它常用于用户分群、文本或向量的主题归并、异常点发现，也是很多检索和压缩方法的一步。K-Means 一族算法实现简单、速度快，所以经常作为笔试编程题出现。

需要先说清一点：聚类结果取决于你选的距离、K 值和初始化方式。换一种距离，“最近的中心”就可能不同，分出来的组也会不同，所以题目给定的规则必须严格照做。

## 核心流程：分配与更新交替

两种算法都遵循同一个框架（也叫 Lloyd 迭代）：

1. **初始化**：选出 K 个初始中心。笔试题常规定“取前 K 个样本”；实际工程常用随机或 k-means++ 初始化。
2. **分配**：对每个样本，计算它到 K 个中心的距离，归到最近的那个簇。
3. **更新**：对每个簇，用簇内样本重新计算中心。
4. **停止判断**：如果所有样本的归属都没有变化，或者中心不再移动，或者达到最大迭代次数，就停止；否则回到第 2 步。

在中心更新和空簇处理均不增目标、距离相同与中位数选择有稳定规则时，两步交替使目标不增。采用确定性的收敛判据并设迭代上限；到达稳定分配时得到一个局部稳定解（不保证全局最优），结果依赖初始中心。若只因预算用尽而停止，则还不保证达到稳定解。

## 中心怎么更新：均值与中位数

“中心”的定义要和距离配套：它应该是让簇内距离之和最小的那个点。

| 算法 | 距离 | 最小化的目标 | 中心的更新方式 |
| --- | --- | --- | --- |
| K-Means | 平方欧氏距离 | 簇内平方距离之和 | 每一维取均值 |
| K-Median | 曼哈顿距离（L1） | 簇内 L1 距离之和 | 每一维取中位数 |
| K-Medoids | 任意距离 | 簇内距离之和 | 从簇内样本中选一个真实样本当中心 |

为什么曼哈顿距离对应中位数？曼哈顿距离是各维绝对差之和，各维之间互不影响，可以逐维单独求最小。一维上，让 `Σ|x_i − c|` 最小的 c 正是这组数的中位数：c 往左或往右移动时，只要两侧样本数量不相等，距离和就会在多数那一侧增加。所以 K-Median 的新中心是“每一维各自取中位数”，它不一定是簇里某个真实样本。

中位数还带来一个实际好处：对离群点不敏感。比如一个簇里 x 坐标为 8、8、9、50，均值是 18.75，被 50 拉偏了很多；中位数是 8.5，仍然落在主体附近。

偶数个样本时中位数不唯一，中间两个数之间的任意值都能让距离和最小。常见约定是取两者的平均值，也有题目要求取较小的那个，必须按题意实现。

## 边界规则：实现前先问清楚

这些细节题目不说清，结果就可能对不上：

- **距离相同**：一个样本到两个中心的距离相等时归到哪一个？常见约定是取编号较小的中心。实现时用严格小于比较，就自然保留先出现的中心。
- **空簇**：某个中心一个样本都没分到时怎么办？可以保留原中心不动、重新选一个离当前中心最远的样本，或者直接报错。不处理的话，对空数组求均值或中位数会出错。
- **初始中心重复**：前 K 个样本里有完全相同的点时，两个中心会重合，按“编号较小优先”规则，其中一个会一直分不到样本。
- **停止条件**：以“归属不变”判断比“中心不变”更稳，因为浮点误差可能让中心有极小抖动；同时一定要设最大迭代次数兜底。
- **K 的范围**：K 必须在 1 到样本数之间。

## 示例实现

下面是按“前 K 个样本初始化、曼哈顿距离、逐维中位数、空簇保留原中心、距离相同取编号小的中心”实现的 K-Median：

```javascript
function manhattan(a, b) {
  let d = 0;
  for (let j = 0; j < a.length; j++) d += Math.abs(a[j] - b[j]);
  return d;
}

function median(values) {
  const s = [...values].sort((x, y) => x - y);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function kMedian(points, k, maxIter = 100) {
  if (k < 1 || k > points.length) throw new RangeError('k must be in [1, n]');
  let centers = points.slice(0, k).map(p => [...p]);
  let labels = new Array(points.length).fill(-1);
  for (let iter = 0; iter < maxIter; iter++) {
    let changed = false;
    // 分配：严格小于，距离相同时保留编号较小的中心
    labels = labels.map((old, i) => {
      let best = 0;
      for (let c = 1; c < k; c++) {
        if (manhattan(points[i], centers[c]) < manhattan(points[i], centers[best])) best = c;
      }
      if (best !== old) changed = true;
      return best;
    });
    if (!changed) return { centers, labels, iterations: iter, converged: true };
    // 更新：逐维取中位数；空簇保留原中心
    centers = centers.map((center, c) => {
      const members = points.filter((_, i) => labels[i] === c);
      if (!members.length) return center;
      return center.map((_, j) => median(members.map(p => p[j])));
    });
  }
  // 预算用尽：最后一次更新改变了 centers，必须重新分配，避免返回旧标签。
  labels = points.map(p => {
    let best = 0;
    for (let c = 1; c < k; c++) {
      if (manhattan(p, centers[c]) < manhattan(p, centers[best])) best = c;
    }
    return best;
  });
  return { centers, labels, iterations: maxIter, converged: false };
}

const points = [[1, 1], [2, 1], [1, 2], [8, 8], [9, 8], [8, 9], [50, 50]];
console.log(kMedian(points, 2));
// centers: [[1, 1], [8.5, 8.5]]，labels: [0, 0, 0, 1, 1, 1, 1]
```

复杂度：每轮分配要算 n 个样本到 K 个中心的距离，代价 O(n·K·d)；更新时排序求中位数是 O(n·log n·d)（用快速选择可以降到平均线性）。总时间再乘以迭代轮数。

把 `manhattan` 换成平方欧氏距离、`median` 换成均值，就得到 K-Means。注意不能只换距离不换中心：用曼哈顿距离分配却用均值更新，两步优化的就不是同一个目标，迭代过程不再保证目标函数不增，也就失去了收敛的理由。

## 常见误区

- **以为一定能找到全局最优**：Lloyd 迭代到达稳定分配也只得到局部稳定解，不保证全局最优；因预算用尽则可能尚未收敛。工程上通常多次随机初始化取最好结果，或用 k-means++ 选更分散的初始中心。
- **把 K-Median 和 K-Medoids 混为一谈**：K-Median 的中心是逐维中位数，可能不是任何真实样本；K-Medoids 的中心必须是簇里的某个样本，适用于只能算两两距离、没法“求平均”的数据。
- **不做特征缩放**：距离会被数值范围大的维度主导，比如“年收入”和“年龄”放在一起时，年龄几乎不起作用。聚类前通常要标准化。
- **把聚类结果当成“真实类别”**：聚类只说明在当前距离下哪些点相近，分组是否有业务意义需要结合样本和指标去检查。轮廓系数等指标衡量的是分离程度，不是语义正确率。

## 小结

聚类题先确认四件事：用什么距离、中心怎么更新、怎么初始化、何时停止。K-Means 配平方欧氏距离和均值，K-Median 配曼哈顿距离和逐维中位数，两步必须优化同一个目标。实现时补齐空簇、距离相同、偶数个中位数和最大迭代次数这些边界，回答就完整了。

## 练一练

### 高频考点题 1：K-Median 的中心更新

K-Median 用曼哈顿距离分配样本，更新簇中心时应该怎么做？

- A. 对簇内样本每一维分别取均值
- B. 从簇内随机挑一个样本作为新中心
- C. 对簇内样本每一维分别取中位数
- D. 保持初始中心不变，只重新分配样本

**答案：C。** 曼哈顿距离各维可以分开优化，一维上让绝对差之和最小的点是中位数，所以逐维取中位数才能让簇内 L1 距离之和最小。取均值对应的是平方欧氏距离的目标。

### 高频考点题 2：收敛的含义

按分配和更新交替、设置最大迭代次数的 K-Means 一类 Lloyd 迭代，下面哪种说法正确？

- A. 只要迭代足够多轮，一定能得到全局最优的分组
- B. 会在有限轮内停止，但结果可能只是局部最优，并且依赖初始中心
- C. 初始中心怎么选都不影响最终结果
- D. 必须设置最大迭代次数，否则算法永远不会停止

**答案：B。** 最大迭代次数保证在有限轮内停止；若分配已稳定，未必是全局最优，且受初始中心影响。若只是达到预算上限，还可能不是局部稳定解。

### 高频考点题 3：离群点的影响

一个簇里某一维的取值是 8、8、9、50。下面关于这个簇中心在这一维上的说法，哪个正确？

- A. K-Means 的中心约为 18.75，K-Median 的中心为 8.5，后者受离群点影响更小
- B. 两种算法的中心都是 8.5
- C. 两种算法的中心都是 18.75
- D. K-Median 的中心是 50，因为它是距离最远的样本

**答案：A。** 均值会被 50 拉高到 18.75；中位数取中间两个数 8 和 9 的平均值 8.5，基本不受离群点影响。这也是 K-Median 在数据里有异常值时更稳健的原因。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [华为 AI 应用一面：Agent 与幻觉治理、K-Median 与滑动窗口](../../../interview/huawei/ai/huawei-ai-6.md)
<!-- interview-source-history:end -->

## 参考资料

- [scikit-learn：K-means 聚类说明](https://scikit-learn.org/stable/modules/clustering.html#k-means)
- [scikit-learn：KMeans 参数、inertia 与收敛](https://scikit-learn.org/stable/modules/generated/sklearn.cluster.KMeans.html)
- [Wikipedia：K-medians clustering](https://en.wikipedia.org/wiki/K-medians_clustering)
- [Wikipedia：k-medoids](https://en.wikipedia.org/wiki/K-medoids)
