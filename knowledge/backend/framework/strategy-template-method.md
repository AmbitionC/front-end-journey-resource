策略模式把一项可替换行为交给协作对象，模板方法把一套固定流程留在基类中，让子类补充受控步骤。两者都能复用代码，区别在于变化点放在哪里、谁控制步骤顺序。下面用独立教学示例解释设计取舍，不把示例当作某个面试项目的真实实现。

## 先问：要替换算法，还是保留骨架

假设导出业务有“读取、转换、写出”三个步骤。若流程不变，只是转换算法随请求变化，可以把转换抽成一个策略合同，由导出器持有并调用选定实现。若多类导出器必须遵守相同顺序，只允许覆盖读取或转换步骤，可以在基类写模板方法，由子类实现指定钩子。

| 比较项 | 策略 | 模板方法 |
|---|---|---|
| 核心变化点 | 同一职责的不同算法 | 固定流程里的部分步骤 |
| 典型组织方式 | 组合：调用方依赖行为合同 | 继承：子类补充基类指定的方法 |
| 流程控制者 | 使用策略的上下文对象 | 定义模板方法的基类 |
| 替换方式 | 可通过构造或配置选择协作者；是否允许运行中替换由设计决定 | 由所创建的子类决定步骤实现，不是随时给现有对象换继承关系 |
| 主要成本 | 多一层协作和合同管理 | 子类与基类流程、钩子和生命周期耦合 |

“策略一定能随时热切换”不是模式自动提供的能力。若上下文不可变或持有共享状态，切换可能要求创建新对象、重新校验或并发交接；模板方法也不是所有继承的统称，必须有明确的流程骨架与覆盖点。

![策略由上下文委派给选定行为对象；模板方法由基类固定流程并在规定位置调用子类钩子，两种扩展点可以组合](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/strategy-template-method-extension-points-v1.dark.png)
*图：比较的是控制权与扩展点，不表示同一个请求必须走两套模式。*

## 策略：让调用方依赖可替换合同

Java 21 的 Comparator 是一个直接例子：调用方把比较规则传给排序方法，排序负责安排元素，比较器负责回答两项的顺序；可以改用年龄或姓名规则，无需给每种排序都继承一个新 List 类。[Comparator 官方 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)说明调用者可以显式控制排序顺序。这里把它作为策略式协作的教学例子，不声称 JDK 文档强制采用某一模式命名。

自定义策略时，合同除了方法签名，还应包含输入前提、结果含义、失败和副作用边界。若某个“转换策略”偷偷提交事务，另一个仅返回数据，两者就未必能安全替换。lambda 可用来提供简单行为，但写了 lambda 或 interface 不等于已经完成好的策略设计。

## 模板方法：基类留下哪些可覆盖步骤

以下 Java 教学片段用 final 固定入口顺序；未在本环境编译运行：

```java
abstract class ExportJob {
    public final String export() {
        String raw = read();
        String result = transform(raw);
        write(result);
        return result;
    }
    protected abstract String read();
    protected abstract String transform(String raw);
    protected abstract void write(String result);
}
```

子类决定每个钩子的实现，基类决定先后顺序。final 是本例选择的约束，用来防止子类绕过骨架；不是说所有实际模板方法都必须声明 final。基类还应定义前一步失败后是否继续、哪些资源由谁关闭、钩子可否重复调用，以及构造期间能否安全调用覆盖方法。

JDK 的骨架实现提供了相近的官方机制例子：Java 21 AbstractList 文档说明，子类实现 get 和 size 后，可以复用基类建立在这些方法之上的迭代等功能；需要修改能力时还要覆盖相应修改操作。这展示了继承扩展点与默认流程协作，但不意味着 AbstractList 的所有方法不可覆盖，也不表示每个抽象类都是模板方法模式。[AbstractList 官方 API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html)

## 两者可以组合，但别重复控制同一件事

导出基类可在固定流程中的 transform 步骤委派给一个转换策略：骨架管顺序，策略管一项算法。只有当两类变化都实际存在时，这种组合才有价值；步骤少、规则稳定时，普通函数与条件判断也能保持清楚。

责任链关注的是请求怎样经过处理器、谁决定继续或终止；工厂关注对象怎样创建。它们和“替换一种算法”“在骨架内覆盖步骤”分工不同，更多边界见[责任链与业务校验](chain-of-responsibility-validation.md)。不要根据类名含 Strategy、Template 或 Handler 就判断模式成立，应画出真实调用关系并说明变化点。

## 练一练

按用户选择切换折扣算法，而结算流程不变，优先考虑策略合同。多个导入器都必须按“读入、校验、写入”顺序执行，只允许补充校验步骤，可以考虑模板方法；仍要明确失败处理和事务边界。若两项变化都存在，可以组合，但不能让策略和子类各自暗中改写整个流程。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
<!-- interview-source-history:end -->

## 参考资料

- [Java SE 21：Comparator 作为可替换比较行为的官方机制](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html)
- [Java SE 21：AbstractList 的骨架实现及子类覆盖点](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html)
