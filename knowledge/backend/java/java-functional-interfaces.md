Java 的 lambda 表达式要放在一个确定的类型上下文里理解：它描述一段行为，由目标函数式接口规定参数和返回合同。排序时可以是 `Comparator<Person>`，提交无结果任务时可以是 `Runnable`；不存在所有 lambda 共用的某一个“背后接口”。本文按 Java SE 21 语言规范说明类型与求值，不把某个 JDK 的生成类细节当作语言保证。

## 函数式接口的“一个”指什么

函数式接口表达一个抽象方法合同，通常称为单一抽象方法（SAM）。严格规则还涉及继承而来的等价方法签名、返回类型兼容，以及排除与 Object 的 public 实例方法对应的方法；Java 21 中 sealed 接口不属于这一类。`default` 和 `static` 方法不增加需要 lambda 实现的抽象合同。[JLS 21 §9.8](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.8)

例如 Comparator 声明 compare，也声明 equals，但后者对应 Object 的 public 实例方法，因此不妨碍它成为函数式接口。不能只数接口源码中写了几行方法声明。`@FunctionalInterface` 用来让编译器检查设计意图，未写注解也可能满足函数式接口定义；加注解则不能把不合规的接口变成函数式接口。

## 上下文怎样决定 lambda 的类型

以下是 Java 21 教学片段，需要相应的 `java.util`、`java.util.function` 导入；未在本环境编译运行：

```java
Comparator<String> byLength = (a, b) -> Integer.compare(a.length(), b.length());
Runnable job = () -> System.out.println("done");
Function<String, Integer> length = s -> s.length();
Predicate<String> nonempty = s -> !s.isEmpty();
```

左侧目标类型规定各自的函数类型：Comparator 接收两个值并返回比较用的 int；Runnable 无参数、无返回结果；Function 表示转换，Predicate 表示真假判断。参数数量、类型和返回方式都必须兼容目标合同。[JLS 21 §15.27.3](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.3)

![编译器先由赋值或调用上下文确定目标函数式接口，再检查参数返回合同；求值取得对象引用，调用接口方法才执行 lambda 体](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/java-functional-interfaces-target-evaluation-v1.dark.png)
*图：确定类型、求值和执行函数体是不同阶段；只有最后一步执行行为。*

`var f = x -> x + 1` 缺少目标类型，不能靠 lambda 自己推导出一个任意函数接口。一个方法有多个函数式接口重载时，lambda 还可能造成歧义，需要补显式类型、转换或调整 API。`list.sort((a, b) -> ...)` 则由 sort 的参数合同提供 Comparator 目标；完整对象排序例子见[Java 集合](java-collections.md)。

## 求值不是马上执行函数体

给变量赋一个 lambda 时，程序取得一个实现目标接口合同的对象引用；只有调用对应方法，例如 `job.run()`，才执行函数体。语言规范允许求值时分配新对象，也允许复用已有实例，因此不能依赖两次 lambda 求值得到的对象身份，也不应把 lambda 对象当作固定身份的业务锁。[JLS 21 §15.27.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.4)

编译器和 VM 可以采用适合它们的生成与链接策略。面试中可以进一步研究某个 JDK 的 invokedynamic、LambdaMetafactory 或隐藏类，但这些需要绑定实现与版本；“lambda 就是匿名内部类的固定语法展开”“每次一定 new 一个隐藏类实例”都超出了上述规范合同。

## 捕获了变量，为什么仍须考虑并发

lambda 使用外层局部变量时，局部变量必须是 final 或 effectively final。约束的是被捕获局部变量的重新赋值，不会把它引用的对象变成不可变对象。例如捕获一个 List 引用后，List 的内容仍可能变化；多个线程访问它仍须建立一致性协议。[JLS 21 §15.27.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27.2)

lambda 的 `this` 沿用外层上下文，不像匿名类那样引入自己的 this。写回调时，要分别判断捕获的数据、被引用对象的生命周期、执行线程，以及失败由谁观察；类型合法不代表线程安全。

## 怎样回答“背后的接口是什么”

先回答“是上下文要求的函数式接口”，再看具体调用：List.sort 的比较 lambda 是 Comparator，某个无参无返回任务可以是 Runnable，同样语法形状还可能匹配自定义函数式接口。若题目继续问运行时生成物，才转向指定 JDK 的编译与链接实现。这能把接口合同与实现细节分开。

## 练一练

`Comparator<T>` 还有 default 方法，是否仍可接收 lambda？可以；default 方法不增加抽象函数合同。把捕获的局部变量声明成 final，是否意味着引用对象的字段都线程安全？不意味着；引用不重绑与对象不变是两个问题。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
<!-- interview-source-history:end -->

## 参考资料

- [JLS 21 §9.8：函数式接口的精确定义](https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.8)
- [JLS 21 §15.27：lambda 的类型、捕获与运行时求值](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.27)
- [Java SE 21：Comparator 的接口合同](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
