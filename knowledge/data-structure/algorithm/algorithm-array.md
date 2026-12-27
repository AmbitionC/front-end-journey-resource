在排好序的 `[1,3,4,6,8,11]` 里找两个数，和要等于 10。先试最小的 1 和最大的 11，和是 12。11 加最小的数都超了，换个搭档只会更大，所以可以排除 11。接着 `1+8=9`，1 加当前最大的 8 也不够，这回可以排除 1。这两步都依赖数组有序。

![有序数组 1 3 4 6 8 11 找两数之和 10：left 和 right 从两端向中间移动，每一步都排除一个不可能的数，第五步找到 4 和 6；下方滑动窗口在出现重复字符时收缩左边界](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-array-two-pointers-anim.dark.png)
*图：上方两端的和依次是 12、9、11、9、10。最后一次是 4 加 6。下方处理连续子串，左端何时移动取决于窗口里有没有重复字符。*

---

## 算法之前：先确认数组容器与视图的合同

只问“vector 与 slice 有什么区别”还不足以确定语言、库和版本；`slice` 可能是类型、视图或操作名，不能自动把它认作 C++ `span`、Go slice 或 Rust slice。应先澄清，再比较存储所有权、是否复制、可变性、长度/容量、扩容、生命周期和越界合同。下面**仅以 C++20 `std::vector<int>` 与 `std::span<int>` 作为教学假设**，并非替未说明语言的题目补出定义；后文 JavaScript 数组算法仍按各自接口阅读。

`vector<int>` 是管理自身元素存储的连续序列容器，可以增删元素；其末尾插入具有摊还常数复杂度，中间插入/删除一般需要线性移动。`span<int>` 是对其他对象所拥有连续序列的非拥有视图，复制视图不复制整批元素，也不会延长底层存储的生命周期。`span` 自身不提供容器式扩容，且可写视图能修改原元素；`span<const int>` 则通过该视图限制元素修改。[C++20 vector 概览](https://timsong-cpp.github.io/cppwp/n4861/vector.overview)、[span 概览](https://timsong-cpp.github.io/cppwp/n4861/span.overview)

| 要确认的问题 | C++20 `vector<int>` 示例 | C++20 `span<int>` 示例 |
| --- | --- | --- |
| 谁管理元素存储 | 容器管理分配、元素与释放 | 底层拥有者负责，视图借用一个有效范围 |
| 长度与容量 | `size()` 是现有元素数，`capacity()` 是无需重分配可容纳的数量 | 表示固定的当前视图范围，没有 vector 式的可增长容量 |
| 复制意味着什么 | 普通复制产生另一份元素存储 | 复制同一底层范围的视图，修改元素可能影响其他使用者 |
| 失效与越界 | 重分配、插入/删除等各有失效规则；访问须满足接口前提 | 拥有者销毁或底层范围失效后不可继续访问；视图不自动兜底生命周期 |

举一个不运行越界访问的教学过程：先在存活的 `vector<int>` 上建立可写 `span<int>`，通过视图修改首元素时，容器看到的是同一个元素。随后若 `vector` 成功重分配，其旧元素地址、引用与迭代器失效，原视图也不能继续指向旧存储；应在新存储上重新建立有效视图。`reserve` 只调整容量安排、不增加 `size()`，不能预留容量后就索引尚不存在的元素，也不能假定扩容倍数由标准固定。[C++20：vector capacity 与失效规则](https://timsong-cpp.github.io/cppwp/n4861/vector.capacity)

使用标准库时，把需求写成合同：数据是否必须独立保存，函数是否只借用输入，是否跨异步边界保存引用，能否接受重分配、复制和分配失败，以及是否会并发修改。算法的不变量还依赖有序性、索引范围与元素稳定性；即使复杂度合适，悬空视图或无保护并发读写仍会破坏正确性。先按实际语言和版本核对这些保证，再用代表性输入测量性能；“标准库”不是自动线程安全或所有输入都更快的承诺。

#### 1. 查找数组中的最大值

[ECMAScript Array Objects](https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array-objects) 定义数组索引属性、`length` 与数组方法的标准语义；算法复杂度仍取决于具体操作和输入规模。下文 JavaScript 代码块各自独立运行。数值例子默认用没有空槽的普通数组，求和与比较用可精确表示的数值，调用期间没有其他代码修改输入。

**问题**：找出数组中的最大元素。  
**解法**：对小型非空数值数组，可以用 `Math.max` 和扩展运算符。空数组展开后结果是 `-Infinity`，并没有找到一个实际元素。很长的数组可能超过[调用参数数量限制](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/max)，可改为逐项扫描。

```javascript
const arr = [1, 3, 2, 8, 7];
const maxVal = Math.max(...arr);
console.log(maxVal); // 8
```



#### 2. 数组去重
**问题**：移除数组中的重复元素。  
**解法**：用 `Set` 保留第一次出现的值。两个内容相同但分开创建的对象是两个引用，都会留下。

```javascript
const arr = [1, 2, 2, 3, 4, 4];
const uniqueArr = [...new Set(arr)];
console.log(uniqueArr); // [1, 2, 3, 4]
```



#### 3. 两个升序数组归并成降序数组

两个输入数组各自升序，尾部就是当前未处理部分的最大值。每次取两个尾部的较大者追加到输出，并仅移动它的指针；不变量是“输出已经降序，且已输出值不小于所有未处理值”。一个数组耗尽后，另一个也要从尾部逐个追加，不能把其升序余段直接拼接。[NIST 的归并定义](https://xlinux.nist.gov/dads/HTML/merge.html)要求保留两边的全部元素。另见[Princeton：归并使用有序子序列](https://algs4.cs.princeton.edu/22mergesort/)。

```javascript
function mergeDescending(arr1, arr2) {
  const result = [];
  let i = arr1.length - 1;
  let j = arr2.length - 1;
  while (i >= 0 && j >= 0) {
    if (arr1[i] > arr2[j]) result.push(arr1[i--]);
    else result.push(arr2[j--]);
  }
  while (i >= 0) result.push(arr1[i--]);
  while (j >= 0) result.push(arr2[j--]);
  return result;
}

console.log(mergeDescending([1, 3, 5], [6])); // [6, 5, 3, 1]
console.log(mergeDescending([1, 3], [2, 3])); // [3, 3, 2, 1]
```

重复元素按原输入保留；不修改输入。每步消耗一个元素，时间 O(n+m)，输出空间 O(n+m)。若题目要求升序输出，改为从两头部选较小者；若要求在预留容量的输入数组原地合并，则使用第 10 节从尾部填入较大值的写法，不能混用追加方向。

#### 3.1 两个升序序列的交集

两个指针从头开始。值不相等时移动较小者，它不可能与另一侧当前或更大的未处理值相等。相等时输出并同时移动。例如 `[5]` 与 `[1,2,3,5]` 求交，左侧的 5 要和右侧四个值逐个比较。线性的原因是**每轮至少有一个指针前进，两个指针都不回退**。总时间 O(n+m)，除输出外空间 O(1)。这依赖两个输入都有序。

```javascript
function intersectSorted(a, b) {
  const result = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] < b[j]) i += 1;
    else if (a[i] > b[j]) j += 1;
    else { result.push(a[i]); i += 1; j += 1; }
  }
  return result;
}
```

这段实现是多重集合交集：`[1,1,2]` 与 `[1,2,2]` 得 `[1,2]`，重复次数取两侧最小值。若要求唯一集合，应在命中后跳过双方相同值；不要在未确认题目契约时悄悄去重。
#### 4. 找出数组中第K大的元素
**问题**：找出数组中第K大的元素。  
**解法**：使用快速选择算法（类似于快速排序）。`k` 必须是 `1..arr.length` 内的整数；重复元素分别占一个名次。这段实现会原地调整数组，若需保留原数组，应传入副本。

```javascript
const partition = (arr, low, high) => {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] >= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
};

const quickSelect = (arr, k) => {
  if (!Number.isInteger(k) || k < 1 || k > arr.length) {
    throw new RangeError('k must be an integer between 1 and arr.length');
  }
  let low = 0;
  let high = arr.length - 1;
  while (true) {
    const pivotIndex = partition(arr, low, high);
    if (pivotIndex === k - 1) {
      return arr[pivotIndex];
    } else if (pivotIndex > k - 1) {
      high = pivotIndex - 1;
    } else {
      low = pivotIndex + 1;
    }
  }
};

const arr = [3, 2, 1, 5, 6, 4];
const k = 2;
console.log(quickSelect(arr, k)); // 5
```




#### 4.1 Quickselect：只保留目标秩所在的一侧

Partition 把枢轴放到它在当前区间的正确秩上；如果目标秩在左侧，只继续左侧，右侧同理，命中则返回。这与完整快排递归处理两侧不同：只要一个顺序统计量，通常不需要得到完整有序数组。常见快速排序在适当随机模型下平均 O(n log n)，连续极端划分最坏 O(n²)，不能把平均复杂度当任意输入保证。[Cornell 课程的 Quickselect 示例](https://people.orie.cornell.edu/vc333/orie5270/lectures/04/)按第 k 小来讲。另见[Princeton 的选择算法说明](https://algs4.cs.princeton.edu/25applications/)。

对照下图时先换算方向。图求 5 个数里的第 4 小，等价于第 `5 - 4 + 1 = 2` 大，所以上面的 `quickSelect` 要传 `k = 2`。图按升序划分，目标下标是 3。代码按降序划分，第一轮得到 `[7,9,5,4,2]`，枢轴也在下标 2，但目标下标是 1，下一轮要保留左边。两种走法都找到 7。

![Quickselect 在 [7,2,9,4,5] 中找下标 3 的元素（第 4 小）：第一次以末元素 5 为枢轴划分得到 [2,4,5,7,9]，枢轴秩 2 小于目标 3，只留右边；第二次在 [7,9] 以 9 为枢轴，秩 4 大于目标，只留左边；剩下下标 3 的 7 即答案](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/algorithm-array-quickselect-steps-v1.dark.png)
*图：每次划分后比较枢轴下标和目标下标，灰掉的一侧不再访问；两次划分后区间只剩下标 3。*

在键互异等适当随机输入模型下，或采用正确处理重复键的随机化选择版本时，Quickselect 的期望时间为 O(n)；连续选到极端枢轴时，工作量可能是 n+(n−1)+…，最坏 O(n²)。上面的代码固定取末元素作枢轴，且把相等值送到同一侧，不能对任意输入承诺线性；有序或大量重复值都需检查退化。随机化或三向划分可缓解部分退化，但不自动给出所有情况下的最坏线性保证。随机枢轴能减轻顺序输入导致的偏斜；若相等键仍集中在同一侧，随机枢轴不能修复这一退化，应考虑三向划分。最坏平方可由上述连续极端划分的工作量求和直接推出；这里不把随机条件下的平均结论当作每次运行的保证。

求中位数前，先约定偶数长度返回较小中位数、较大中位数，还是两个中间值的均值。若需均值，要找两个目标秩并防止整数相加溢出；还能否原地改输入、整数值域、额外空间也要明确。数据已经能放入内存，并不自动说明可以再分配同样大小的副本。这里解释通用选秩方法，不复原缺失的原题合同。

#### 5. 判断数组是否为子数组
**问题**：判断一个数组是否为另一个数组的子数组。  
**解法**：枚举起点，逐项比较候选片段。

```javascript
const isSubArray = (mainArr, subArr) => {
  const n = mainArr.length;
  const m = subArr.length;
  if (m > n) return false;

  for (let i = 0; i < n - m + 1; i++) {
    if (mainArr.slice(i, i + m).every((val, index) => val === subArr[index])) {
      return true;
    }
  }
  return false;
};

const arr1 = [1, 2, 3, 4];
const arr2 = [2, 3];
console.log(isSubArray(arr1, arr2)); // true
```

这里判断的是连续子数组。候选为空时返回 `true`，比主数组长时返回 `false`。设主数组长 n、候选长 m，`1 ≤ m ≤ n` 时，每个起点会复制并比较最多 m 项，最坏时间为 O((n-m+1)m)、临时空间 O(m)。这里用的是稠密数组，`every` 会跳过空槽。


#### 6. 旋转数组
**问题**：将数组向右旋转k步。  
**解法**：约定 k 是非负安全整数，原地向右旋转。空数组直接返回，其余先去掉完整圈数，翻转整个数组，再分别翻转前 k 项和剩余项。时间 O(n)，额外空间 O(1)。

```javascript
const rotate = (nums, k) => {
  if (!Number.isSafeInteger(k) || k < 0) throw new RangeError('non-negative safe integer required');
  if (nums.length === 0) return;
  k = k % nums.length;
  const reverse = (start, end) => {
    while (start < end) {
      [nums[start], nums[end]] = [nums[end], nums[start]];
      start++;
      end--;
    }
  };

  reverse(0, nums.length - 1);
  reverse(0, k - 1);
  reverse(k, nums.length - 1);
};

const nums = [1, 2, 3, 4, 5, 6, 7];
rotate(nums, 3);
console.log(nums); // [5, 6, 7, 1, 2, 3, 4]
```



#### 7. 两数之和
**问题**：给定一个数组和一个目标值，找出数组中和为目标值的两个数。  
**解法**：这次没有承诺有序，还要返回两个不同位置的原下标。对 `[3,2,4]` 找 6，如果因 `3+4` 太大而扔掉 4，就错过了 `2+4`。下面用哈希表记录已见值，先查差值再存当前位置，避免把同一个 3 用两次。找到一对就返回下标，找不到返回 `[]`。按哈希操作平均 O(1) 计算，平均时间 O(n)，额外空间 O(n)。

```javascript
const twoSum = (nums, target) => {
  const map = {};
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map[complement] !== undefined) {
      return [map[complement], i];
    }
    map[nums[i]] = i;
  }
  return [];
};

const nums = [2, 7, 11, 15];
const target = 9;
console.log(twoSum(nums, target)); // [0, 1]
```



#### 8. 移动元素到数组末尾
**问题**：给定一个数组，将所有的零移动到数组的末尾，同时保持非零元素的顺序。  
**解法**：用快指针 `i` 依次读，慢指针 `j` 指向下一个非零元素要写的位置。`j` 不会超过 `i`，所以不会覆盖还没读的值。最后把剩余位置补零。

```javascript
const moveZeroes = (nums) => {
  let j = 0; // 非零元素的索引
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== 0) {
      nums[j++] = nums[i];
    }
  }
  while (j < nums.length) {
    nums[j++] = 0;
  }
  return nums;
};

const nums = [0, 1, 0, 3, 12];
moveZeroes(nums);
console.log(nums); // [1, 3, 12, 0, 0]
```



#### 9. 验证回文字符串
**问题**：判断一个字符串是否是回文结构。  
**解法**：本例只保留 ASCII 字母和数字，忽略大小写，再从两端比较。过滤后为空也返回 `true`，因此不能直接拿它判断中文回文。

```javascript
const isPalindrome = (s) => {
  const cleanStr = s.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  let left = 0;
  let right = cleanStr.length - 1;

  while (left < right) {
    if (cleanStr[left] !== cleanStr[right]) {
      return false;
    }
    left++;
    right--;
  }
  return true;
};

const str = "A man, a plan, a canal: Panama";
console.log(isPalindrome(str)); // true
```



#### 10. 合并两个有序数组

这次仍用两个指针，关键是解释为什么不会覆盖尚未读出的元素。相关材料见 [Princeton COS 226 双指针材料](https://www.cs.princeton.edu/courses/archive/spring26/cos226/precepts/advanced-precept5.pdf)。

**问题**：`nums1` 的前 m 项和 `nums2` 的 n 项各自非降序，`nums1.length` 恰好为 `m+n`。把结果按非降序写回 `nums1`，末尾 n 个位置只作预留。
**解法**：从后向前填入较大的元素。只要第二个数组还有值待写，写指针 `k = i + j + 1` 就在 `i` 右边，不会覆盖第一段未读的元素。时间 O(m+n)，额外空间 O(1)。

```javascript
const merge = (nums1, m, nums2, n) => {
  let i = m - 1;
  let j = n - 1;
  let k = nums1.length - 1;

  while (i >= 0 && j >= 0) {
    if (nums1[i] > nums2[j]) {
      nums1[k--] = nums1[i--];
    } else {
      nums1[k--] = nums2[j--];
    }
  }

  // 如果nums2中还有剩余，直接复制到nums1前面
  while (j >= 0) {
    nums1[k--] = nums2[j--];
  }
};

const nums1 = [1, 2, 3, 0, 0, 0];
const nums2 = [2, 5, 6];
merge(nums1, 3, nums2, 3);
console.log(nums1); // [1, 2, 2, 3, 5, 6]
```

#### 11. 三数之和

**问题**：返回数组中所有和为目标值的、不重复的三元组。

先排序，枚举第一个位置，再用左右指针在剩余区间寻找另外两个数。固定值与命中后的左右值都要跳过重复元素。下例直接扫描。如果要减少无效比较，还可以用当前固定值和可选的最小两项求和，已经超过目标就结束。若与最大两项相加仍小于目标，则跳过该固定值。

```javascript
function threeSum(nums, target = 0) {
  nums.sort((a, b) => a - b);
  const result = [];

  for (let i = 0; i < nums.length - 2; i += 1) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;

    let left = i + 1;
    let right = nums.length - 1;
    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];
      if (sum < target) {
        left += 1;
      } else if (sum > target) {
        right -= 1;
      } else {
        result.push([nums[i], nums[left], nums[right]]);
        const leftValue = nums[left];
        const rightValue = nums[right];
        while (left < right && nums[left] === leftValue) left += 1;
        while (left < right && nums[right] === rightValue) right -= 1;
      }
    }
  }

  return result;
}
```

代码会把输入数组原地排序。若[排序实现](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)耗时 `O(n log n)`，再加上枚举和双指针的 `O(n²)`，总时间为 `O(n²)`。JavaScript 没有统一规定 `sort` 的时间和空间复杂度，空间还要算上返回的结果。

#### 12. 两张图像差异的最小包围矩形

若输入是两张同尺寸图像，并要求一个矩形覆盖全部差异像素，只需扫描全部像素并维护四个边界：

```javascript
function diffBounds(imageA, imageB, isDifferent) {
  const height = imageA.length;
  const width = height === 0 ? 0 : imageA[0].length;
  let minRow = height;
  let maxRow = -1;
  let minCol = width;
  let maxCol = -1;

  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      if (!isDifferent(imageA[row][col], imageB[row][col])) continue;
      minRow = Math.min(minRow, row);
      maxRow = Math.max(maxRow, row);
      minCol = Math.min(minCol, col);
      maxCol = Math.max(maxCol, col);
    }
  }

  return maxRow === -1
    ? null
    : {top: minRow, left: minCol, bottom: maxRow, right: maxCol};
}
```

这里返回的四个边界都包含在矩形内，无差异返回 `null`。当一次 `isDifferent` 比较只用常数时间和空间时，扫描的时间复杂度为 `O(HW)`，除返回值外空间为 `O(1)`。编码前应确认逐通道精确比较还是允许误差、边界采用闭区间还是半开区间，以及多个不连通差异是共用一个总包围框还是分别求连通分量。

#### 13. 无重复字符的最长子串：可变窗口

子串要求连续，不能通过删除中间字符得到。维护一个不含重复字符的窗口 `[left, right]`：每读到字符，查询它上一次出现的位置；如果仍在当前窗口中，就把左边界移到上次位置之后。左边界只能前进，不能退回。例如 `abba` 处理最后一个 `a` 时，旧位置已经在窗口外，不能把 `left` 从 2 改回 1。

以下教学接口返回按 Unicode 码点计的长度，不是完整原题的输入输出约定。[ECMAScript 的字符串迭代器](https://tc39.es/ecma262/multipage/text-processing.html#sec-string.prototype-@@iterator)按码点迭代；码点也不一定等于用户看到的一个字素，例如组合音标或连字 emoji。若题目按字节、UTF-16 码元或字素计数，应统一遍历与结果单位。

```javascript
function longestUniqueSubstringLength(text) {
  const lastSeen = new Map();
  let left = 0, right = 0, best = 0;
  for (const char of text) {
    const previous = lastSeen.get(char);
    if (previous !== undefined) left = Math.max(left, previous + 1);
    lastSeen.set(char, right);
    best = Math.max(best, right - left + 1);
    right += 1;
  }
  return best;
}
```

空字符串返回 0，全部相同字符返回 1，`abba` 返回 2，`😀a😀` 按码点计返回 2。若需要实际子串，再记录最优区间并用同一字符单位截取。在抽象哈希表操作平均 O(1) 的模型下，时间 O(n)、空间 O(min(n, 字符种类数))；每个位置只推进一次，不需要为每个起点重新扫描。

#### 13.1 至多 K 个不同字符：维护频次，而不只是上次位置

“没有重复字符”与“至多 K 种字符”是不同约束。后者允许同一字符出现多次，需要知道移走左端字符后，它是否仍存在于窗口中。用频次表维护窗口 `[left,right]`，每次扩张后，只要不同字符数超过 K 就继续收缩；频次降为零时删除该键。

```javascript
function longestAtMostKDistinct(text, k) {
  if (!Number.isInteger(k) || k < 0) throw new RangeError('k must be non-negative');
  if (k === 0) return 0;
  const chars = Array.from(text);
  const counts = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < chars.length; right++) {
    const ch = chars[right];
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
    while (counts.size > k) {
      const leaving = chars[left++];
      const remaining = counts.get(leaving) - 1;
      if (remaining === 0) counts.delete(leaving);
      else counts.set(leaving, remaining);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

在固定右端点下，收缩结束后的左端点是维持合法性所需的最小位置，因此得到以该右端结尾的最长合法窗口。左右指针都只前进，抽象哈希操作平均 $O(1)$ 时总时间 $O(n)$；频次表最多暂存 K+1 种字符。代码为统一 Unicode 码点而显式生成 `chars`，**整体额外空间为 $O(n)$**，不能只按频次表宣称 $O(K)$。码点仍不等于字素，字符单位须与题目一致。

`eceba`、K=2 得 3，`aa`、K=1 得 2；空串或 K=0 得 0。要求“恰好 K 种”时，还需只在种类数等于 K 时更新答案，不能直接把两种题意混成一个返回合同。

能不能只往右移动左端，要看**已经排除的起点以后还有没有用**。字符种类一旦太多，再往右加字符也不会让种类变少，所以可以丢掉那些起点。

换成“找和至少为 3 的最短非空连续子数组”。元素非负时，向右扩张不会使和变小，去掉左端也不会让和变大。每次达标就记长度、收左端，直到不达标。对 `[2,1,3]`，先找到 `[2,1]`，最后能缩到 `[3]`，答案是 1。

只把 1 换成 -1。对 `[2,-1,3]`，整段和为 4，记下长度 3。去掉 2 后和是 2，照旧规则就停了。可再去掉 -1，和反而回到 3，最短的 `[3]` 被漏掉了。失效的是这条按和收缩的规则，前面按字符频次收缩的依据仍然成立。

#### 14. 有序数组中 target 的首末位置：两个二分边界

先确认排序方向和返回合同。下面的教学接口约定：数组按非降序排列，元素与 target 是可精确比较的有限数值；返回从0开始的闭区间索引，不存在时返回 `[-1, -1]`，不修改输入。调用期间输入不发生并发修改。它不负责先扫描验证整数组是否有序；若增加该校验，要把 O(n) 成本计入总流程。

[Python bisect 官方文档](https://docs.python.org/3/library/bisect.html)把两个边界定义为插入位置：lower bound 左侧都小于 target、右侧都大于等于；upper bound 左侧都小于等于 target、右侧都大于。它们即使在 target 不存在时仍返回合法插入点，因此必须另外检查是否命中。

搜索维护元素区间 `[lo, hi)`，最终插入点可以落在其端点。查 lower 时，`[0, lo)` 已知 `< target`，`[hi, n)` 已知 `>= target`；查 upper 时，分别改为 `<= target` 和 `> target`。有序性保证中点可以排除整段，且每轮区间严格缩小，最后 lo 等于 hi 就是边界。

```javascript
function orderedBound(nums, target, upper) {
  let lo = 0, hi = nums.length;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (nums[mid] < target || (upper && nums[mid] === target)) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

function findTargetRange(nums, target) {
  const first = orderedBound(nums, target, false);
  if (first === nums.length || nums[first] !== target) return [-1, -1];
  return [first, orderedBound(nums, target, true) - 1];
}

console.log(findTargetRange([1, 2, 2, 2, 4], 2)); // [1, 3]
console.log(findTargetRange([], 2));              // [-1, -1]
console.log(findTargetRange([1, 3], 2));          // [-1, -1]
```

不能找到任意一个相等元素后就返回，也不要用 `target + 1` 替代 upper bound，这对最大整数或非整数合同并不可靠。中点按索引计算，避免把 JS 位运算的32位截断引入大数组索引。单次查找时间 O(log n)、额外空间 O(1)；输入无序或比较规则不稳定时，上述不变量不成立。

#### 14.1 平方根保留两位：先规定舍入，再规定搜索精度

对实数近似求根时，非负输入可以从 `[0,max(1,x)]` 二分：中点平方小于 x 就抬高下界，否则降低上界。不能总把上界设成 x，因为 `0<x<1` 时平方根反而大于 x。负数在实数合同中应拒绝，零单独处理。

“两位小数”还需要区分截断、四舍五入与只要求绝对误差。搜索到区间宽度小于 0.001，再对任意端点调用 `toFixed(2)`，并不能保证所有舍入分界附近都得到正确的两位结果。下面选一个明确合同：**输入为非负十进制字符串，输出平方根按十进制四舍五入（中点向上）保留两位**；使用 BigInt 精确比较，避免把字符串先转成浮点数而改变输入值。

设输入是 $u/10^s$。先求整数 $c=\lfloor100\sqrt{x}\rfloor$，等价于找最大的非负整数使 $c^2 10^s\le10000u$。再比较真值与相邻“分”之间的中点：当 $40000u\ge(2c+1)^2 10^s$ 时向上舍入。负数、科学计数法、前导零等不属于下面接口；长度上限用于限制大整数计算规模。

```javascript
function sqrtTwoDecimals(decimal) {
  if (typeof decimal !== 'string' || decimal.length > 80 ||
      !/^(0|[1-9]\d*)(\.\d+)?$/.test(decimal)) {
    throw new RangeError('non-negative plain decimal string required');
  }
  const [whole, fraction = ''] = decimal.split('.');
  const u = BigInt(whole + fraction);
  const scale = 10n ** BigInt(fraction.length);
  const numerator = 10000n * u;
  const n = numerator / scale;
  // 不变量：lo^2 <= n，hi^2 > n；最终 lo 是整数平方根。
  let lo = 0n, hi = n + 1n;
  while (hi - lo > 1n) {
    const mid = lo + (hi - lo) / 2n;
    if (mid * mid <= n) lo = mid;
    else hi = mid;
  }
  let cents = lo;
  const midpoint = 2n * cents + 1n;
  if (4n * numerator >= midpoint * midpoint * scale) cents++;
  return `${cents / 100n}.${(cents % 100n).toString().padStart(2, '0')}`;
}

console.log(sqrtTwoDecimals('2'));        // '1.41'
console.log(sqrtTwoDecimals('0.25'));     // '0.50'
console.log(sqrtTwoDecimals('0.000025')); // '0.01'，真值恰为 0.005
console.log(sqrtTwoDecimals('0'));        // '0.00'
```

对 `n` 的二分需要 $O(\log(n+1))$ 次比较；每次大整数乘除的成本随位数增长，不能把它们当无限精度的常数时间操作。若题目明确只要求浮点绝对误差，可以使用前述实数区间法，并返回误差界；不要把近似误差合同和精确十进制舍入合同混在一起。

#### 15. 每项替换为右侧最大值：先写结果，再纳入当前项

要求右侧不含当前位置，最后一项固定填 -1。下面的教学接口接受有限整数数组、返回新数组，不修改输入；负数也允许，因此不能把运行中的最大值初始化为 -1。

从右向左维护 `rightMax`，在处理 i 之前，它恰好等于严格右侧后缀的最大值。先把它写入结果，再用原来的 `nums[i]` 更新后缀状态，避免把当前值误算进答案。

```javascript
function replaceWithRightMaximum(nums) {
  const result = new Array(nums.length);
  let rightMax = -Infinity;
  for (let i = nums.length - 1; i >= 0; i--) {
    result[i] = i === nums.length - 1 ? -1 : rightMax;
    rightMax = Math.max(rightMax, nums[i]);
  }
  return result;
}

console.log(replaceWithRightMaximum([17, 18, 5, 4, 6, 1])); // [18, 6, 6, 6, 1, -1]
console.log(replaceWithRightMaximum([-3, -5]));              // [-5, -1]
console.log(replaceWithRightMaximum([]));                    // []
```

| 处理 `[-3,-5]` 的位置 | 写入前的严格右侧最大值 | 输出 | 纳入原值后的状态 |
| --- | --- | --- | --- |
| i=1，原值 -5 | 右侧为空 | 题目约定的 -1 | -5 |
| i=0，原值 -3 | -5 | -5 | -3 |

每个元素只扫描一次，时间 O(n)；除返回数组外仅用常数状态。若改为原地写入，必须先暂存原元素，不能拿已经替换后的值更新后缀最大值。这里的 -1 是末项的输出合同，不是所有后缀最大值的下界。

#### 16. 根据 I/D 构造排列：保留一个连续的未使用区间

给定长度 N 的 I/D 字符串，用 `0..N` 每个整数恰好一次构造排列；I 要求当前位置小于下一项，D 要求大于下一项。这里只求任意合法解，**没有额外要求字典序最小**。

维护尚未使用的整数区间 `[low,high]`。遇 I 就取当前最小值 low，因为之后任意未使用值都更大；遇 D 就取最大值 high，因为之后任意未使用值都更小。取走一个端点后，未用集合仍是连续区间，最后只剩一个值。

```javascript
function constructIDPermutation(pattern) {
  let low = 0, high = pattern.length;
  const result = [];
  for (const relation of pattern) {
    if (relation === 'I') result.push(low++);
    else if (relation === 'D') result.push(high--);
    else throw new RangeError('pattern must contain only I or D');
  }
  result.push(low);
  return result;
}

console.log(constructIDPermutation('IDID')); // [0, 4, 1, 3, 2]
console.log(constructIDPermutation('DDD'));  // [3, 2, 1, 0]
console.log(constructIDPermutation(''));     // [0]
```

例如 `IDID` 的未用区间依次为 `[0,4] → [1,4] → [1,3] → [2,3] → [2,2]`。每步只取一个尚未使用的端点，保证无重复；当前端点与下一步任何可选值的关系又保证相邻不等式。时间 O(N)，除输出外空间 O(1)。若另加字典序最小等目标，需要重新设计和证明，不能把本解法的任意合法解冒称最优解。

#### 17. 接雨水：一侧较矮的最大值决定水位

输入是非负整数数组 `height`，每个柱子宽度为 1，求下雨后能接住的总水量。位置 i 上方的水面高度取决于两边的“挡板”：它等于 `min(左侧含自身的最大高度, 右侧含自身的最大高度)`，再减去 `height[i]` 就是这一格的水量。最直接的做法是预先算出前缀最大值和后缀最大值两个数组，时间 O(n)、空间 O(n)。

双指针从两端向中间走，用 `leftMax` 和 `rightMax` 记录各自走过的最高柱，额外空间 O(1)。当 `height[left] <= height[right]` 时，先更新 `leftMax`，再结算左边。关键是右边一定有一根柱子至少和这个 `leftMax` 一样高。

如果最高值刚在左端更新，当前右端就够高。如果最高值来自之前走过的左柱，当时能结算那根柱子，说明当时的右端至少和它一样高。右指针后来即使移过那根挡板，柱子仍在当前位置的右侧。因此这一格可以直接加上 `leftMax - height[left]`。右端较矮时同理。每轮结算一格，总时间 O(n)。

```javascript
function trapRainWater(height) {
  let left = 0, right = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (left < right) {
    if (height[left] <= height[right]) {
      leftMax = Math.max(leftMax, height[left]);
      water += leftMax - height[left];
      left++;
    } else {
      rightMax = Math.max(rightMax, height[right]);
      water += rightMax - height[right];
      right--;
    }
  }
  return water;
}

console.log(trapRainWater([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1])); // 6
console.log(trapRainWater([4, 2, 0, 3, 2, 5]));                   // 9
console.log(trapRainWater([]));                                   // 0
```

| 处理 `[4,2,0,3,2,5]` | 比较 | 结算位置 | 当前侧最大值 | 本格水量 | 累计 |
| --- | --- | --- | --- | --- | --- |
| left=0，right=5 | 4 ≤ 5 | 左 0 | 4 | 0 | 0 |
| left=1，right=5 | 2 ≤ 5 | 左 1 | 4 | 2 | 2 |
| left=2，right=5 | 0 ≤ 5 | 左 2 | 4 | 4 | 6 |
| left=3，right=5 | 3 ≤ 5 | 左 3 | 4 | 1 | 7 |
| left=4，right=5 | 2 ≤ 5 | 左 4 | 4 | 2 | 9 |

另一种写法是单调栈：栈里保存对应高度从栈底到栈顶不递增的下标，相等的高度可以同时留在栈里。遇到更高的柱子时弹出栈顶作为“凹槽底”，与新的栈顶和当前柱子组成左右挡板，按 `宽度 × (较矮挡板 − 槽底)` 一层层累加。它按横向水层计算，双指针按每一列计算，两者结果相同、时间都是 O(n)；单调栈额外占 O(n) 空间，但同样的思路可以推广到“柱状图中最大矩形”等题。

```javascript
function trapByStack(height) {
  const stack = [];
  let water = 0;
  for (let i = 0; i < height.length; i++) {
    while (stack.length && height[i] > height[stack[stack.length - 1]]) {
      const bottom = stack.pop();
      if (!stack.length) break; // 左边没有挡板，这一层接不住水
      const leftIndex = stack[stack.length - 1];
      const width = i - leftIndex - 1;
      const level = Math.min(height[leftIndex], height[i]) - height[bottom];
      water += width * level;
    }
    stack.push(i);
  }
  return water;
}
```

写完后可以用暴力解做对拍：对每个位置分别向左、向右扫描求最大值，O(n²) 但不易写错，随机生成小数组比较两种结果。二维版本（矩阵接雨水）不能直接套用左右双指针，需要从边界用最小堆向内扩展，见[堆、优先队列与 Top-K](../../cs/algorithm/algorithm-heap.md)。

## 练一练

### 高频考点题 1：数组去重

JavaScript 里最简洁的数组去重写法是？

- A. 双重 for 循环逐个比较
- B. `arr.reverse()`
- C. `arr.sort()` 后再删相邻项
- D. `[...new Set(arr)]`

**答案：D。** Set 按 SameValueZero 判断相等，对象元素按引用去重。

### 高频考点题 2：vector 和 slice

C++ 的 `vector` 和 Go 的 slice，先要确认的是什么？

- A. 独立持有还是共享视图
- B. 哪个名字更好听
- C. 哪个语言更流行
- D. 两者完全一样，不用区分语言差异

**答案：A。** slice 可能和别的 slice 共享底层数组，修改会互相影响。

### 高频考点题 3：两个升序数组合并

两个升序数组合并成一个降序数组，最高效的做法是？

- A. 拼接到一起后再整体排序
- B. 随机打乱后排序
- C. 每次插入都重新排序
- D. 双指针从末尾向前比较

**答案：D。** 从末尾取较大者依次放入，O(m+n)。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent 一面：会话记忆、并发更新与算法](../../../interview/bytedance/base/bytedance-base-29.md)
- [小红书 AI 应用一面：RAG 评测、Skill 与平方根](../../../interview/redbook/ai/redbook-ai-20.md)
- [字节 AI 平台一面：Agent 评测、框架与数据结构](../../../interview/bytedance/base/bytedance-base-33.md)
- [腾讯 WXG 一面：跨语言 RAG、消息幂等与算法](../../../interview/tencent/base/tencent-base-3.md)
- [字节 Agent：幻觉、任务恢复与 Java 基础](../../../interview/bytedance/base/bytedance-base-50.md)
- [快手大模型应用算法社招一面：Diffusion 与二分基础](../../../interview/kuaishou/ai/kuaishou-ai-19.md)
- [拼多多服务器开发一面：模型网关、动态鉴权与 Tool 授权](../../../interview/pinduoduo/ai/pinduoduo-ai-4.md)
- [字节全栈二、三面：幂等、索引与字符串匹配](../../../interview/bytedance/base/bytedance-base-32.md)
- [腾讯云 CSIG 后台一面：Skill 边界与有序查找](../../../interview/tencent/ai/tencent-ai-23.md)
- [阿里云后端与 Agent 二面：领域建模、训练并行与 Java 基础](../../../interview/alibaba/ai/alibaba-ai-28.md)
- [字节 Agent 开发社招一面：运行时、取消、Harness 与接雨水](../../../interview/bytedance/base/bytedance-base-87.md)
- [百度后端一面：延迟诊断、工具恢复与滑动窗口](../../../interview/baidu/ai/baidu-ai-10.md)
- [腾讯 CDG 金融科技二面：Agent 评估、协程与存储基础](../../../interview/tencent/ai/tencent-ai-29.md)
- [腾讯后台开发暑期一面：Java 内存、并发与检索](../../../interview/tencent/ai/tencent-ai-31.md)
- [蚂蚁机器学习实习一面：RAG 数据、幻觉与热点识别](../../../interview/antfin/ai/antfin-ai-15.md)
<!-- interview-source-history:end -->

## 参考资料

- [C++20 N4861：vector overview](https://timsong-cpp.github.io/cppwp/n4861/vector.overview)
- [C++20 N4861：vector capacity](https://timsong-cpp.github.io/cppwp/n4861/vector.capacity)
- [C++20 N4861：span overview](https://timsong-cpp.github.io/cppwp/n4861/span.overview)
- [ECMAScript Array Objects](https://tc39.es/ecma262/multipage/indexed-collections.html#sec-array-objects)
- [Introduction to Competitive Programming — Purdue University](https://www.cs.purdue.edu/homes/ninghui/courses/390_Fall19/lectures.html)
- [COS 226 Advanced Precept 5 Instructor Notes — Princeton University](https://www.cs.princeton.edu/courses/archive/spring26/cos226/precepts/advanced-precept5.pdf)
- [ECMAScript：String Iterator](https://tc39.es/ecma262/multipage/text-processing.html#sec-string.prototype-@@iterator)
- [Python：bisect 的左右插入边界](https://docs.python.org/3/library/bisect.html)
