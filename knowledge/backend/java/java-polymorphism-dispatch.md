父类引用可以指向子类对象；调用可被重写的实例方法时，运行时按接收对象的实际类型选择实现。理解 Java 多态，应先分开编译期选择的调用合同与运行时选择的方法体。本文以 Java SE 21 的普通方法调用为范围，不把动态绑定等同于反射或动态代理。

## 引用类型和对象类型各管什么

看下面的教学示例，假设类按 Java 21 规则一致编译；未在本环境运行：

```java
class Parent {
    String name() { return "parent"; }
    String choose(Object x) { return "object"; }
}
class Child extends Parent {
    @Override String name() { return "child"; }
    String choose(String x) { return "string"; }
}

Parent p = new Child();
p.name();          // 按规则推演："child"
p.choose("text"); // 按规则推演："object"
```

`p.name()` 在编译期需要 Parent 类型提供可调用的 name 合同；运行时接收者是 Child，且 Child 重写了该方法，因此执行 Child.name。`choose(String)` 却是 Child 新增的重载，不在 Parent 引用的编译期候选中；运行时不会根据实参实际类型再做一次重载选择。[JLS 21 §15.12.2](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.2)规定编译期选择，[§15.12.4.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)规定运行时查找。

## 动态绑定具体选择了什么

先理解接收者：`p` 保存的是一个引用值，被指向对象的实际类型不会因赋给 Parent 变量就变成 Parent。方法调用的运行期步骤求出接收者和实参；对普通虚调用，接收者为 null 时不能进入方法体，会抛 NullPointerException。对象与引用值的区别见[Java 值语义](java-value-semantics.md)。

![编译期按 Parent 引用确定 name 的调用合同；运行时接收者实际为 Child，查找合法重写后执行 Child.name，未重写时沿父类寻找](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/java-polymorphism-dispatch-method-selection-v1.dark.png)
*图：运行时替换的是既定调用合同下的方法实现，不是重新选择任意重载。*

对普通 virtual/interface 调用，JLS 从接收对象的实际类开始寻找合法重写，找不到时继续沿父类和适用接口规则查找。若 Child 没重写某个方法，可以执行继承的实现；“对象是子类”不表示每次都会执行子类自己声明的方法。接口默认方法、访问检查和二进制版本不一致还有各自规则，不能简化成只按方法名搜索。[JLS 21 §15.12.4.4](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4.4)

## 字节码和 VM 实现怎样对应

类文件用方法符号引用、名称和描述符等信息表达调用；常见类实例虚调用使用 invokevirtual，接口调用使用 invokeinterface，静态调用使用 invokestatic，构造器和某些特殊调用使用 invokespecial。指令还各有解析、选择和异常规则，不能只凭一条指令名称断言“所有 Java 方法都一样动态绑定”。[JVMS 21 §6.5 的调用指令](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokevirtual)

“查找”是语义描述，不要求 VM 每次真实逐层扫描类。JLS 明确允许通过按类构建的方法分派表等结构实现这个结果；具体 VM 还可在保持可观察行为的前提下选择优化。因此 vtable 可以作为实现思路，但表布局、槽位和某次调用是否仍通过表，都不是 Java 语言承诺。若要说明某个 HotSpot 的内联缓存或去虚化，必须继续提供指定版本与执行证据；本节不假造一份通用于所有 JVM 的内存布局。

## 哪些边界不能靠多态口诀判断

| 情况 | 应按什么规则理解 |
|---|---|
| 重写实例方法 | 在既定调用合同下按实际接收对象选择实现 |
| 重载方法 | 首先按编译期类型和适用性选择声明，不在运行期凭实参类型重选 |
| static 方法 | 不能被重写；同名声明属于隐藏，按静态调用规则处理 |
| private 方法 | 不提供普通子类重写入口，不能套一般虚方法覆盖规则 |
| final 方法 | 禁止重写；不能据此承诺编译器必定内联 |
| `super.m()` | 有专门的 super 调用规则，不以普通虚调用方式重新选子类覆盖 |

字段访问也不适用实例方法重写规则。面试若把同名字段、static 方法和实例方法放在同一例子中，应逐个写出编译期类型、声明与运行时接收者，再推导结果。动态代理则是生成额外调用入口和拦截逻辑，另见[Java 动态代理](java-dynamic-proxy.md)，不要把所有“运行时决定行为”都叫代理。

## 练一练

若把示例中的 `Child.name` 删除，`p.name()` 会调用 Parent.name。若给 Parent 增加 `choose(String)`，编译期重载选择可能改变；这时应重新检查实际签名及 Child 是否重写，而不是沿用旧例子的结果。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [美团后端一面：Agent 项目追问、Java 与系统基础](../../../interview/meituan/base/meituan-base-2.md)
<!-- interview-source-history:end -->

## 参考资料

- [JLS 21 §15.12：方法调用的编译期与运行期步骤](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12)
- [JVMS 21 §6.5：invokevirtual 及相关方法调用指令](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html#jvms-6.5.invokevirtual)
