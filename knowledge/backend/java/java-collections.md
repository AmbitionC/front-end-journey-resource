Java 集合选型先回答两件事：存的是一组元素，还是 key 到 value 的映射；最重要的操作是按位置访问、判断成员是否存在，还是取出下一项。接口表达这些语义，ArrayList、HashSet、HashMap 等实现类再决定具体的数据结构和成本。

## “集合的三个类型”应先确认分类口径

常见口述会用 List、Set、Map 概括“序列、去重成员、键值映射”。这个分组便于入门，但不是 Java 集合框架完整的接口继承图：**Map 不继承 Collection**；讨论 Collection 体系时，还必须认识 Queue，以及支持双端操作的 Deque。不能因为题目说了“三个”，就把 Queue 排除，或把 Map 说成 Collection 的子接口。[Oracle 集合接口教程](https://docs.oracle.com/javase/tutorial/collections/interfaces/index.html)明确把 Collection 和 Map 分成两个体系。

下面按常用操作说明角色，不声称只有这些接口。Java 21 还提供 SequencedCollection、SequencedSet、SequencedMap 等表示明确遍历顺序的接口，完整声明应查所用版本的 [java.util API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html)。

| 角色 | 保存的内容与主要语义 | 应先说明的需求 |
|---|---|---|
| List | 元素序列，通常允许重复，可按位置访问 | 第几个元素是否有意义，是否保留重复 |
| Set | 不含重复元素的成员集合 | 怎样判断同一成员，是否需要明确遍历顺序 |
| Queue | 等待处理的元素，提供队首查看、取出等操作 | 由什么规则决定下一项 |
| Deque | 可在两端插入、查看和移除元素；属于 Queue 体系 | 从哪端放、从哪端取，采用 FIFO 还是 LIFO |
| Map | key 到 value 的映射，一个 key 至多对应一个 value | key 的唯一性，以及重复 key 的更新规则 |

List 的“有序”主要指元素位置和遍历顺序，不等于按数值自动排序。Queue 也不保证一律先进先出，优先队列就是重要反例：下一项由优先级规则决定。Set 不重复，并不意味着所有 Set 都没有明确遍历顺序。这些差异先于实现类名称。[Oracle 接口说明](https://docs.oracle.com/javase/tutorial/collections/interfaces/index.html)分别限定了 List、Set、Queue、Deque 和 Map 的语义。

## 从操作需求走到实现类

先选择接口角色，再检查顺序、可修改性、null、并发与规模等约束。下面是选型过程，不是完整继承图；同一个业务可能同时需要序列和索引，而不是强行只选一个容器。

![集合选型先问是否按 key 查值，是就选不继承 Collection 的 Map；否则按元素怎么用选：要去重选 Set，按位置或顺序访问选 List，排队待处理选 Queue 或 Deque，每类下面列出常用实现](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/java-collections-choose-v1.dark.png)
*图：这是逐步选定接口合同的过程，不表示 List、Set、Map 在运行中相互转化。*

ArrayList 是可变长数组实现的 List；LinkedList 同时实现 List 和 Deque。因此“它是链表”与“它提供 List 或 Deque 接口”是两个维度。HashSet 用哈希结构实现成员集合；LinkedHashSet 提供明确遍历顺序；HashMap 与 LinkedHashMap 同样要区分映射能力和遍历顺序。[Java 21 java.util 包说明](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html)列出了这些接口与实现的职责。

选实现时也不能只背“数组查询快、链表插入快”。按下标找到链表插入位置本身可能需要遍历；已有位置、连续扫描、内存占用和真实负载都会影响成本。哈希查找与 HashMap 冲突、树化、扩容的细节见[哈希表、缓存与去重](../../data-structure/algorithm/algorithm-hash.md)，这里不重复推导。

## 用同一份输入分清三个结果

以下是教学推演，不是来自某个项目的实现，也不是已编译运行的 Java 示例。输入依次为 `A、B、A`：

```text
需要保留每次出现的位置：List 保存 A、B、A，元素数为 3。
只问出现过哪些成员：Set 保存成员 A 和 B，成员数为 2；遍历顺序看实现。
按编码保存一份最新值：Map 先写 A→旧值，再写 A→新值，A 仍只有一项映射。
```

Map 的 value 可以重复，例如 A 和 B 都映射到同一个分类；“key 不重复”不等于“value 也不重复”。如果同一 key 必须保留多条记录，就应显式设计 `Map<K, List<V>>` 等结构，并定义追加、更新和删除的规则，而不是期待一次 put 自动保存历史。

另一类需求是待处理任务：用 Deque 的一端入、另一端出表达 FIFO；同端入、同端出可以表达栈式 LIFO。换成按优先级选择下一项的 Queue 时，语义已经改变，不能仍把插入顺序当成处理顺序。

## 选好容器之后仍须核对什么

接口不保证所有实现都允许修改，某些修改操作可以抛出 UnsupportedOperationException；Collection 与 Collections 也不同，后者是提供集合工具方法的类。null 支持、迭代顺序、线程安全和迭代时能否修改，都要检查具体实现，不能由 List、Set、Map 这几个名字推出。[集合接口教程](https://docs.oracle.com/javase/tutorial/collections/interfaces/index.html)说明了可选修改操作；[Java 21 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html)分别列出工具类和实现类。

普通容器不会因为放进 singleton 服务就自动线程安全；采用并发容器也不自动使多次调用构成一个原子业务动作。若问题真正关心多个线程同时更新，应进一步说明一致性协议，而不是把“选择 Map”当作并发设计的完成。

## List 放自定义对象，怎样定义排序

先确定排序规则由谁拥有。对象有明确且通用的**自然顺序**时，可以实现 [`Comparable<T>` 的 `compareTo`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)；同一对象需要按年龄、姓名等不同规则排序时，传入外部 `Comparator<T>` 更合适，不必为了每种页面排序改对象类。`list.sort(comparator)` 按比较器重排当前列表；传 `null` 表示使用元素的自然顺序。这里固定使用 [Java 21 List.sort 合同](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))，不是要求 List 自己知道业务上的“大于”。

下面是 Java 21 教学示例，假设每个 Person 的 name 非空，年龄为 int；未在本环境编译运行。它先按年龄升序，同年龄再按姓名；列表中的空元素放到最后。

```java
record Person(String name, int age) {}

List<Person> people = new ArrayList<>();
people.add(new Person("Bo", 20));
people.add(new Person("An", 20));
people.add(null);
people.add(new Person("Yu", 18));

Comparator<Person> byAgeThenName = Comparator
    .comparingInt(Person::age)
    .thenComparing(Person::name);
people.sort(Comparator.nullsLast(byAgeThenName));
// 按规则推演：Yu(18), An(20), Bo(20), null
```

`thenComparing` 只在前一规则认为相等时继续比较；外层 `nullsLast` 处理的是 **Person 本身为 null**，不会自动处理 `person.name()` 为 null。若姓名也允许空，要为姓名提取器另外提供空值规则。降序时还要注意 `reversed()` 的作用范围：反转整个 `nullsLast` 比较器也会把 null 移到前面。[Comparator API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)定义了这些组合行为。

若确实选择自然顺序，类声明可写 `implements Comparable<Person>`，在 `compareTo` 中用 `Integer.compare(this.age, other.age)` 等实现约定规则，再调用 `people.sort(null)`；这条路线要求元素满足自然比较的前提，不能直接套到上面含 null 的输入。不要用 `this.age - other.age` 代替整数比较，极端值可能溢出而颠倒顺序。比较器还必须满足符号对称性、传递性与相等比较的一致性，排序期间不能随意改变参与比较的字段。

`List.sort` 保证稳定：比较结果为 0 的元素保留原相对顺序。它修改列表，列表须支持相应修改，但不要求可增删；若输入不可修改或需要保留原序列，先 `new ArrayList<>(input)` 再排序。稳定性保留的是“比较为相等”的顺序，不等于按 `equals` 去重，也不是给业务自动补第二排序键。排序的通用原理见[排序算法与稳定性](../../cs/algorithm/algorithm-sorting.md)。

## 面试口述怎样保持准确

可以先说：“若按常见用途分，List 保存序列，Set 表达不重复成员，Map 表达键值映射；但 Map 不属于 Collection 继承体系。Collection 还包括 Queue，Deque 则支持双端操作。接着根据位置、唯一性、处理顺序、可修改性和并发需求选择实现。”

这段回答交代分类口径，也给追问留下清楚路径。问 HashMap 时转向哈希结构，问队列时说明队首规则，问‘有序’时澄清位置、遍历顺序与排序，避免把不同问题塞进同一张口诀表。

## 练一练

### 高频考点题 1：Map 在哪个体系

关于 Java 集合框架的继承关系，下面说法正确的是？

- A. Map 继承自 Collection
- B. Set 继承自 List，只是去掉了重复元素
- C. Queue 不属于 Collection 体系
- D. Map 不继承 Collection

**答案：D。** List、Set、Map 是常见的入门分组，但 Map 不属于 Collection 继承体系；Collection 还包括 Queue，Deque 支持双端操作。

### 高频考点题 2：List 的有序

说"List 是有序的"，这里的"有序"指什么？

- A. 元素会按数值大小自动排序
- B. 元素按哈希值排列，所以查找快
- C. 元素按插入时间倒序排列
- D. 元素有位置，遍历顺序确定

**答案：D。** 有序指位置和遍历顺序，不等于自动排序；Queue 也不一律先进先出，优先队列就是反例。

### 高频考点题 3：同一个 key 存多条

业务要求同一个 key 下保留多条记录，用 Map 应该怎样设计？

- A. 直接 put 多次，Map 会自动保留全部
- B. 改用 Set，它能按 key 存多条
- C. 让 value 存一个 List
- D. 把 key 和 value 拼成一个字符串，再存进 List

**答案：C。** 一个 key 至多对应一个 value，重复 put 会覆盖；value 可以重复，但 key 不会。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
- [商盟支付 Java 开发实习一面：交易去重、并发与消息](../../../interview/shangmeng/ai/shangmeng-ai-1.md)
- [华为 AI 应用一面：Agent 与幻觉治理、K-Median 与滑动窗口](../../../interview/huawei/ai/huawei-ai-6.md)
<!-- interview-source-history:end -->

## 参考资料

- [Java SE 21：List.sort 的稳定性、自然顺序与可修改要求](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator))
- [Java SE 21：Comparable 的自然顺序与 compareTo 合同](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html)
- [Java SE 21：Comparator 的比较合同、复合排序与 null 规则](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
- [Oracle Java Tutorials：集合接口体系及 Map、Collection 的区别](https://docs.oracle.com/javase/tutorial/collections/interfaces/index.html)（教程基于 JDK 8，本文只采用其基础接口语义）
- [Java SE 21 java.util：接口、实现类与 Sequenced 集合 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/package-summary.html)（2026-11-06 核验，版本固定为 Java 21）
