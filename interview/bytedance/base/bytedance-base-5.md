## 面试记录与题序

字节跳动 Agent 开发日常实习，8 月 5 日，约一小时。记录称这是第一次面试。原题按科目重新编号，本页从头连续编号。短答为编辑整理。

## Agent · 原题 1 至 3

<details data-knowledge-key="llm-token-context">
<summary>（1）什么是 Token？</summary>
</details>
<p>Token 是分词器把输入切分后交给模型处理的单位，可以是一个字、一个词的一部分，也可能包含标点。不同分词器切法不同，计算上下文预算时要用对应模型的分词规则。实际模型接收对应的 Token ID，再通过嵌入层映射为向量；Token 数影响上下文、输入输出成本及 KV Cache 规模。</p>

延伸阅读：[Token、Context Window 与 KV Cache](../../../knowledge/llm/basics/llm-token-context.md)。

<details data-knowledge-key="agent-workflow-state">
<summary>（2）项目中 LangGraph 起什么作用？</summary>
</details>
<p>可以用一次需要分支的任务说明。节点负责调用模型或工具，边根据状态决定继续、重试还是结束。需要跨请求恢复时，再配检查点存储和稳定的会话标识。</p>

<details data-knowledge-key="agent-workflow-state">
<summary>（3）LangGraph 的 State 保存了哪些字段？</summary>
</details>
<p>业务字段由图的定义决定。比如把目标、消息列表、工具结果和重试次数放进去，让下个节点知道还缺什么。并发更新同一个字段时要定义合并方式，检查点的调度信息也要和业务字段区分开。大文件、连接等不可序列化资源保留引用；并行节点同时更新同一键且未定义 reducer 时，LangGraph 可能报 InvalidUpdateError，可在图定义中分键或指定合并方式。以下只作类型示意，并非完整可运行工程。</p>

```python
class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    user_goal: str
    plan: list[str]
    current_step: int
    tool_results: dict[str, object]
    retry_count: int
    approval: Literal["pending", "approved", "rejected"]
    error: str | None
```

延伸阅读：[工作流状态、检查点与断点续跑](../../../knowledge/llm/agent/agent-workflow-state.md)。

## Java · 原题 1 至 3

<details data-binding-status="pending_semantic_verification">
<summary>（4）JVM 为什么要有新生代和老年代？</summary>
<p>关联知识点待核实。</p>
</details>
<p>很多对象很快就不再使用，把新分配的对象集中起来，就可以更频繁地回收这一部分，少扫描长期存活的对象。分代也有代价，比如要跟踪跨代引用。具体划分和晋升规则取决于收集器。以 JDK21 G1 为教学例，堆由 region 组成，普通对象从 Eden 分配，存活者可能进入 Survivor 或 Old；humongous 对象可能直接进入 Old，混合收集也可处理部分老年代 region。不同收集器不要套用同一规则。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）这个 Spring Boot 项目的亮点在哪里？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以秒杀请求异步削峰为例，入口先做限流和资格检查，队列让后端按可承受的速度处理。入队只表示受理，真正下单还要原子扣减库存、按业务标识去重，并给用户查询最终结果的途径。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）Java 有哪些锁？常用的是哪些？</summary>
<p>关联知识点待核实。</p>
</details>
<p>常见的有 synchronized 内置锁和 ReentrantLock。简单互斥可以用前者，需要可中断等待或限时尝试时可用后者，拿到锁后在 finally 里释放。需要读共享、写独占时，也可以评估读写锁。还可根据读密集情况评估 StampedLock 的乐观读（它不可重入）；单变量更新可考虑 Atomic/CAS，高竞争会增加重试成本。多进程协调则不是 JVM 内锁能解决的。</p>

## 操作系统 · 原题 1、2

<details data-binding-status="pending_semantic_verification">
<summary>（7）说说操作系统中的分页和分段？</summary>
<p>关联知识点待核实。</p>
</details>
<p>分页把虚拟地址空间划成等大的页，通过页表映射到物理页框。分段按代码、数据等逻辑范围划分，段长可以不同。分页可能浪费页内空间，可变长连续分配的段则可能产生外部碎片。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）分页和分段怎么协作？</summary>
<p>关联知识点待核实。</p>
</details>
<p>以同时启用分段和分页的传统 x86 保护模式为例，先按段选择子找描述符，检查权限和界限，用段基址加偏移得到线性地址。再通过分页机制把线性地址转成物理地址。现代 x86-64 长模式常用平坦地址空间，CS/DS/ES/SS 的段基址不参与普通地址偏移计算，但 FS/GS 基址仍可用于线程局部数据等。</p>

## 计算机网络 · 原文未编号

<details data-binding-status="pending_semantic_verification">
<summary>（9）HTTP 和 HTTPS 有什么区别？</summary>
<p>关联知识点待核实。</p>
</details>
<p>HTTPS 让 HTTP 通信受到 TLS 保护。客户端正确验证证书链和主机名后，可以认证服务端，并保护传输内容的机密性和完整性。它不能代替应用的登录和权限检查。握手协商密钥后用记录层加密和校验数据；TLS 1.3、会话恢复及复用连接能减少常见握手开销，实际延迟仍取决于网络。</p>

## 手写题 · 原文未编号

<details data-binding-status="pending_semantic_verification">
<summary>（10）删除字符串中的重复字符，每种字符只留一次，保持所选字符的相对顺序，怎样让结果的字典序最小？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先统计剩余次数，从左到右读，每次先扣掉当前这一次，栈里已有的字符直接跳过。否则，反复弹出比当前字符大、后面还会出现的栈顶，并清除对应标记，直到不能再弹，然后把当前字符压栈并标记。每个位置最多入栈、出栈各一次，用哈希表计数时平均耗时 O(n)。</p>

```ts
function removeDuplicateLetters(text: string): string {
  const remaining = new Map<string, number>();
  for (const char of text) remaining.set(char, (remaining.get(char) ?? 0) + 1);

  const stack: string[] = [];
  const used = new Set<string>();
  for (const char of text) {
    remaining.set(char, remaining.get(char)! - 1);
    if (used.has(char)) continue;
    while (
      stack.length > 0 &&
      stack.at(-1)! > char &&
      remaining.get(stack.at(-1)!)! > 0
    ) {
      used.delete(stack.pop()!);
    }
    stack.push(char);
    used.add(char);
  }
  return stack.join("");
}
```

## 编辑练习（非面试原题）

- 第 2、3 题。只读查单时，先用已认证的租户身份核对订单归属，再把经过校验的结果交给回答节点。两个并行节点写结果时，可以分键保存，也可以按调用标识合并，冲突时不能随便覆盖。长日志按保留策略存放，活跃上下文只带必要摘要和可回查的引用。
- 第 10 题。输入 cbacdcbc，结果是 acdb。读到最后一个 b 时，栈顶 d 后面不会再出现，所以即使 d 比 b 大也得保留。

## 参考资料

- [Oracle JDK21 G1 Heap Layout / GC Cycle](https://docs.oracle.com/en/java/javase/21/gctuning/garbage-first-g1-garbage-collector1.html)
- [LangGraph 状态 reducer 与并发错误](https://docs.langchain.com/oss/python/langgraph/errors/INVALID_CONCURRENT_GRAPH_UPDATE)
- [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [JavaSE21 locks：锁与条件队列](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/package-summary.html)
- [OSTEP作者教材：Segmentation地址转换与保护](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-segmentation.pdf)
- [RFC8446：TLS1.3握手与记录保护](https://www.rfc-editor.org/rfc/rfc8446)
