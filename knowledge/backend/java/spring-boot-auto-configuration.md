Spring Boot 自动配置把常见基础设施的 Bean 装配写成一组带条件的配置：应用引入相关类库、提供必要配置且没有自定义替代 Bean 时，框架才注册默认实现。它减少重复配置，同时给业务保留显式覆盖入口。

## 先区分依赖、配置候选和 Bean

Starter 是方便组合依赖的入口，不等于运行时服务，也不保证每个相关 Bean 都会创建。自动配置类是候选配方，条件满足后才参与容器装配；最终 Bean 的生命周期仍由 [Spring 容器](./spring-container.md)管理。

以 JDBC 为例：classpath 中存在数据库相关 API，只能说明有使用它的可能；是否启用数据源配置、是否已有业务定义的数据源、所需参数能否绑定成功，还需要分别判断。不能把“引了 starter”理解成“数据库一定连接成功”。

## 候选如何进入容器

以下以 [Spring Boot 3.5 的自定义自动配置合同](https://docs.spring.io/spring-boot/3.5/reference/features/developing-auto-configuration.html)为基准：

1. 应用通过 `@SpringBootApplication` 间接启用 `@EnableAutoConfiguration`；自动配置导入机制发现候选。
2. 库把候选类的全限定名逐行写入 `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`。候选通常使用 `@AutoConfiguration`，不依赖业务包的组件扫描偶然扫到。
3. 框架结合排除项、排序及条件判断处理这些候选，并向容器注册满足条件的 Bean 定义；随后容器按正常刷新流程创建所需实例。

老版本教程常讨论 `spring.factories`，不能把不同版本的候选注册位置混用。阅读源码时先固定 Boot 版本，再顺着自动配置导入器和条件评估看调用链。

![Spring Boot 从 AutoConfiguration.imports 发现自动配置候选，再评估类路径、属性及已有 Bean 等条件，匹配时注册默认 Bean 定义，不匹配则跳过。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/spring-boot-conditions-v1.dark.png)
*先区分候选发现、条件判断和实例创建；有候选不等于一定有默认 Bean。*

## 条件让默认值可用，也让用户能接管

| 条件 | 它回答的问题 | 常见误解 |
| --- | --- | --- |
| `@ConditionalOnClass` | 所需类型是否在 classpath | 有类不表示依赖服务已健康 |
| `@ConditionalOnMissingBean` | 容器是否尚无指定类型等匹配的 Bean | 不是每次调用前检查，而是装配时评估 |
| `@ConditionalOnProperty` | 配置项是否满足指定值及缺省策略 | 不写配置与显式 false 是否相同取决于条件声明 |
| Web、资源等条件 | 当前应用类型或运行环境是否适配 | 同一个 starter 在所有应用中不一定生效 |

例如一个可复用 SDK 可以提供如下默认 Bean。该示例假设 `NoticeClient` 类型已由依赖提供，重点是装配合同：

```java
@AutoConfiguration
@ConditionalOnClass(NoticeClient.class)
public class NoticeAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean(NoticeClient.class)
    NoticeClient noticeClient() {
        return new NoticeClient();
    }
}
```

业务自己声明一个 `NoticeClient` Bean 后，默认实现会退让。属性应通过 `@ConfigurationProperties` 等机制绑定到配置对象，再显式传给 Bean；自动配置发现与[外部配置优先级](./spring-external-config.md)是两个相关但不同的问题。

### 加一个用户定义的 Bean，观察默认值退让

只读条件注解，很容易以为多个 `NoticeClient` 会先被创建，再由 Spring 选出一个。事实上默认 Bean 的定义就可能没有注册。可以用 `ApplicationContextRunner` 单独拉起一个很小的 Spring 容器，看看究竟注册了什么。

为了区分两个客户端，把前面示例中的 `NoticeClient` 加一个 `origin` 字段，默认配置返回 `sdk-default`，用户配置返回 `business`。先预测下面三个容器里会留下哪一个 Bean。

| 场景 | 容器结果 |
| --- | --- |
| 有类、无业务 Bean | 1 个客户端，标记为 `sdk-default`。默认 Bean 正常注册。 |
| 已有业务 Bean | 1 个客户端，标记为 `business`，无 `noticeClient` Bean。默认定义被跳过。 |
| 缺目标类 | 容器不报错，无 `noticeClient` Bean。类路径条件不满足。 |

前两个场景的目标类型都可见。第三个场景用 `FilteredClassLoader` 模拟该类型不在 classpath；第二个场景中没有创建两个客户端再选其中一个。

这里的 `AutoConfigurations.of(...)` 直接把候选交给测试容器，所以这个实验只能证明条件装配行为，不能证明 jar 中 `AutoConfiguration.imports` 能被实际应用发现，更不能证明客户端连接的真实远端服务健康。排查实际项目时，还需检查打包产物、条件报告和服务连通状态。

#### 实际运行方法

在一个空目录中准备下面三个 Java 文件和 Maven 的 `pom.xml`，不需要真实数据库、网络客户端或项目服务器。

`src/main/java/edu/aj/NoticeClient.java`：

```java
package edu.aj;
public record NoticeClient(String origin) {}
```

`src/main/java/edu/aj/NoticeAutoConfiguration.java`：

```java
package edu.aj;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;

@AutoConfiguration
@ConditionalOnClass(NoticeClient.class)
public class NoticeAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean(NoticeClient.class)
    NoticeClient noticeClient() {
        return new NoticeClient("sdk-default");
    }
}
```

`src/test/java/edu/aj/NoticeAutoConfigurationTest.java`：

```java
package edu.aj;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import static org.assertj.core.api.Assertions.assertThat;

class NoticeAutoConfigurationTest {
    private final ApplicationContextRunner contextRunner =
        new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(NoticeAutoConfiguration.class));

    @Test void defaultsWhenClassExistsAndNoReplacement() {
        contextRunner.run(context -> {
            assertThat(context).hasSingleBean(NoticeClient.class);
            assertThat(context.getBean(NoticeClient.class).origin()).isEqualTo("sdk-default");
        });
    }

    @Test void userBeanMakesDefaultBackOff() {
        contextRunner.withUserConfiguration(UserConfig.class).run(context -> {
            assertThat(context).hasSingleBean(NoticeClient.class);
            assertThat(context.getBean(NoticeClient.class).origin()).isEqualTo("business");
            assertThat(context).doesNotHaveBean("noticeClient");
        });
    }

    @Test void missingClassSkipsAutoConfiguration() {
        contextRunner.withClassLoader(new FilteredClassLoader(NoticeClient.class)).run(context -> {
            assertThat(context).hasNotFailed();
            assertThat(context).doesNotHaveBean("noticeClient");
        });
    }

    @Configuration(proxyBeanMethods = false)
    static class UserConfig {
        @Bean NoticeClient businessClient() {
            return new NoticeClient("business");
        }
    }
}
```

`pom.xml`（Java 17、Spring Boot 3.5.16）：

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-parent</artifactId>
    <version>3.5.16</version><relativePath/>
  </parent>
  <groupId>edu.aj</groupId><artifactId>notice-conditions</artifactId><version>1.0-SNAPSHOT</version>
  <properties><java.version>17</java.version></properties>
  <dependencies>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-autoconfigure</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-test</artifactId><scope>test</scope></dependency>
  </dependencies>
</project>
```

执行 `mvn test`。以 Java 17、Spring Boot 3.5.16 在本地运行，三个测试均通过（3 tests, 0 failures, 0 errors）。再把 `UserConfig` 去掉并预测测试里会留下哪个客户端；可观察的证据是 Bean 的数量、名称和 `origin`，而不是 starter 是否已经引入。

## 顺序与覆盖的边界

`before`、`after` 或相应排序注解用于控制自动配置的处理顺序，不能替代 Bean 的实际依赖关系。若一个 Bean 真正依赖另一个，应通过构造器或工厂方法参数表达。`@ConditionalOnMissingBean` 还受已处理的 Bean 定义影响，因此不要把它随意放进需要依赖偶然扫描顺序的普通配置中。

“约定优于配置”并不等于业务可以忽略条件。缺少配置、声明了替代 Bean、应用类型不同或显式排除，都可能使预期的默认 Bean 不存在；Bean 已存在也不意味着远端基础设施可用。

## 不生效时如何定位

先核对版本与实际依赖，再确认 imports 文件是否随 jar 打包、类名是否正确；随后检查条件报告，区分候选未被发现、条件不匹配和 Bean 创建失败。可在本地以 `--debug` 启动查看条件评估信息；如启用 Actuator 的 conditions 端点，应按运行环境限制暴露范围。显式排除不需要的自动配置有时是合理选择，但不能用排除掩盖真实的依赖或配置错误。

## 练一练

引入 starter 后没有拿到默认客户端，应该先改扫描路径吗？先查候选注册与条件报告，再确认业务是否已提供同类型 Bean。只有确定它本来是业务组件而不是自动配置候选时，扫描边界才是对应问题。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯微信支付暑期一面：短链、后端基础与 Agentic RAG](../../../interview/tencent/base/tencent-base-41.md)
<!-- interview-source-history:end -->

## 参考资料

- [Spring Boot 3.5：Creating Your Own Auto-configuration](https://docs.spring.io/spring-boot/3.5/reference/features/developing-auto-configuration.html)
