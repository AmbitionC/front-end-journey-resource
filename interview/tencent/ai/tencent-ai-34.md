公司：腾讯；岗位：游戏安全后台开发；轮次：一面。原文未明确面试年份，因此不补年份。

本文按原帖带时间戳的46个问组记录可见文字；配图内容未能核验。DCI、Pi 及自研 Harness 的项目细节保留待补。以下回答思路由编辑整理，不代表当事人的现场作答或实验结果。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）A 开场：确认身份、现在时间是否方便。</summary>
<p>关联知识点待核实。</p>
</details>

如实确认沟通安排和身份，无需在公开备面页补写个人身份信息。

<details data-binding-status="pending_semantic_verification">
<summary>（2）做一下自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

按本人实际背景、实习和项目贡献准备简洁可证的介绍，不编现场内容。

<details data-binding-status="pending_semantic_verification">
<summary>（3）现在还在实习，还是回学校了？</summary>
<p>关联知识点待核实。</p>
</details>

按本人当前真实状态回答，原帖未披露实际答案。

<details data-binding-status="pending_semantic_verification">
<summary>（4）后面实习时间如何安排，何时开始、能持续多久？</summary>
<p>关联知识点待核实。</p>
</details>

按真实可到岗日期、时长与课程约束说明，不代作承诺。

<details data-binding-status="pending_semantic_verification">
<summary>（5）学校还有课吗，需要回校上课吗？</summary>
<p>关联知识点待核实。</p>
</details>

以真实课程安排和学校要求作答，原帖未披露回答。

<details data-binding-status="pending_semantic_verification">
<summary>（6）简历主要 Java/Python，对岗位语言要求怎么看？</summary>
<p>关联知识点待核实。</p>
</details>

按真实语言掌握与岗位任务说明迁移能力、学习成本及已有代码证据；不替原作者表态。

<details data-binding-status="pending_semantic_verification">
<summary>（7）新项目是 Python 开发的吗（确认）？</summary>
<p>关联知识点待核实。</p>
</details>

核对项目实际语言和模块职责，不由问题的确认语气推断现场答案。

<details data-knowledge-key="os-process-thread">
<summary>（8）B 语言运行：启动一个 .py 脚本，在操作系统里具体怎样执行？</summary>
</details>

<p>以普通命令行启动为例，操作系统装入 Python 解释器或 Java 启动器，运行时在该进程内执行脚本或业务字节码；业务代码不天然另占一个进程。Linux/POSIX 的经典启动路径可由父进程 fork 后在子进程 exec 装入运行时，exec 替换映像且保持 PID。Python 解析执行、JVM 类加载与执行属于用户态运行时机制，进程创建、装载和调度则属于操作系统层面的解释。</p>

<details data-knowledge-key="os-process-thread">
<summary>（9）Python 解释器与程序一起执行吗（从 OS 进程角度）？</summary>
</details>

通常 shell 启动解释器可执行文件，OS 建立进程地址空间、载入程序，解释器读取脚本并解释或编译执行；脚本和解释器不是天然两个进程，具体取决于启动方式与额外子进程。

<details data-knowledge-key="os-process-thread">
<summary>（10）JVM 与 Java 程序从进程角度是什么关系？</summary>
</details>

通常启动 java launcher 加载 JVM 运行时，类加载与 Java 字节码执行在同一进程地址空间内开展；JIT、GC 等线程由实现管理，不等于每个 Java 对象独立进程。

<details data-knowledge-key="os-process-thread">
<summary>（11）按 OS 知识推断 JVM 怎么工作？</summary>
</details>

OS 负责进程/线程调度、内存映射与系统调用，JVM 在进程内管理类加载、字节码解释/JIT、堆与线程等；JVM 不取代 OS 的资源管理和进程隔离。

<details data-binding-status="pending_semantic_verification">
<summary>（12）如果设计一种类似的运行机制，怎么设计？</summary>
<p>关联知识点待核实。</p>
</details>

明确入口、可执行格式/脚本、解析和执行机制、内存/异常管理、与 OS 交互、权限和调试接口；先形成可执行最小实现，再增加编译、缓存或垃圾回收。

<details data-knowledge-key="os-process-thread">
<summary>（13）追问：不是问原理特性，而是它怎么在 OS 里跑起来。</summary>
</details>

入口通过 shell 或程序发起创建/执行进程；OS 分配虚拟地址空间、映射可执行文件和动态库、初始化栈/参数，调度线程到 CPU；运行时初始化后加载脚本/类并调用入口，I/O通过系统接口。

<details data-binding-status="pending_semantic_verification">
<summary>（14）C 关键词意图：从实习和两个项目选最能体现技术深度的介绍。</summary>
<p>关联知识点待核实。</p>
</details>

用本人实际需求、职责、技术难点、测量和边界讲完整链路；不把提问暗示写成作者已实现。

<details data-knowledge-key="agent-intent-clarification">
<summary>（15）关键词规则怎么描述，新增修改如何维护？</summary>
</details>

<p>先界定精确命令、子串或正则等匹配方式，再把规则标识、优先级、目标意图和版本一起管理，回归否定、多意图及冲突样本。边界清楚的请求可用规则提出候选，模糊请求再进入模型或澄清，但任何路径都要保留权限和槽位检查。命中比例应按固定时间窗、版本与请求去重口径实测，并另查命中后正确性；原文没有给出实际方法或比例，不能替项目补一个数字。</p>

<details data-knowledge-key="agent-intent-clarification">
<summary>（16）为什么加关键词命中逻辑，不全部用大模型？</summary>
</details>

确定性高置信短路可降低延迟、成本和不确定性，但需控制误命中、覆盖不足和歧义；不确定时回退模型/澄清，在固定样本比较质量和开销后才主张收益。

<details data-binding-status="pending_semantic_verification">
<summary>（17）有无真实统计，多少比例命中规则？</summary>
<p>关联知识点待核实。</p>
</details>

定义命中分母（实际符合条件的请求或有效路由），分开覆盖率与准确率，按时间/版本统计；原帖没有披露数值。

<details data-knowledge-key="agent-intent-clarification">
<summary>（18）关键词命中什么方法，是正则还是别的？</summary>
</details>

可评估精确字符串/词典、多模式匹配、归一化或正则，按业务边界处理冲突、优先级与误命中；原帖没有公开实际实现，不替作者指定算法。

<details data-binding-status="pending_semantic_verification">
<summary>（19）D DCI 问答如何实现？</summary>
<p>关联知识点待核实。</p>
</details>

<p>原文未展开 DCI 的含义、输入输出与系统边界，无法据此补写实现。保留原题，待关键定义与实际过程补齐后再关联知识点。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）具体怎样实现 DCI 问答（追问）？</summary>
<p>关联知识点待核实。</p>
</details>

DCI 术语及项目合同原文未明确。先说明实际输入、证据、流程、输出及失败处理，并展示源码或实测；不凭缩写杜撰模块。

<details data-binding-status="pending_semantic_verification">
<summary>（21）Agent 是否未改动，只在 Python 代码里调用 Pi 进程？</summary>
<p>关联知识点待核实。</p>
</details>

<p>这是原文中的确认式提问，未记录当事人的确认回答。Pi 对应产品、仓库、版本及实际改动均未说明，不能推定具体实现。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）自研 Harness 与消融实验做了什么？</summary>
<p>关联知识点待核实。</p>
</details>

<p>原文没有给出 Harness 实现、对照变量、数据、指标或真实实验结果。保留追问，不能把面试官提出的假设写成实验结论，也暂不据此关联知识点。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）是否能得出 Agent 能力无需很强而工具好即可的结论？</summary>
<p>关联知识点待核实。</p>
</details>

工具质量重要，但消融只支持固定任务、模型和工具配置下的观察；控制变量，比较工具/模型/策略及交互项，报告误差和失败类别，不能外推普遍结论。

<details data-knowledge-key="agent-architecture">
<summary>（24）E Agent 原理：结合项目讲 AI Agent 如何工作。</summary>
</details>

<p>沿目标与观察、状态更新、模型决策、受控工具执行、结果校验和继续或停止的循环说明各模块职责。模型负责提出下一步，宿主负责工具、权限、预算和状态；一次工具返回成功也不等于任务已经完成。项目陈述应展示真实轨迹和自己的改动，不能把框架名称当成实现证明。</p>

<details data-knowledge-key="function-calling">
<summary>（25）执行外部工具在哪里，是在大模型那边吗？</summary>
</details>

<p>应用向模型提供当前允许的工具名称、用途和参数 Schema，模型据此提出带调用标识的结构化请求。宿主完成参数、业务与权限校验后，在实际工具服务或受控执行环境中调用，再把结果与原调用关联回传。自定义工具不会因为模型生成了名称就自动在模型内部执行，也不能用工具描述替代服务端授权。</p>

<details data-knowledge-key="function-calling">
<summary>（26）模型如何知道有哪些工具可调用？</summary>
</details>

应用把可用工具的名称、描述、参数 Schema 等作为当前请求的一部分，模型提出结构化调用；运行时仍需要校验权限、参数、风险与结果，模型不是自动执行者。

<details data-knowledge-key="transformer-arch">
<summary>（27）模型收到请求后内部怎样根据输入产生输出？</summary>
</details>

<p>以常见自回归 Transformer 为例，输入经分词和多层计算后得到词表上的 logits，再由解码器贪心选择或按调整后的分布采样一个 token，追加到前缀继续预测。在训练数据用 EOS 标记结束边界、且该位置参与训练目标时，模型会学习预测这一特殊 token ID；推理选出它后，生成循环按配置停止。达到长度上限、命中停止串等条件也能结束输出，所以不能把每次停止都解释成生成了 EOS。</p>

<details data-knowledge-key="transformer-arch">
<summary>（28）怎样决定下一个 token 生成什么？</summary>
</details>

输入 token 经模型得到下一 token 的 logits，结合掩码、温度、采样或贪心策略形成分布并取样，输出 token 再进上下文；具体参数和服务策略需核对。

<details data-knowledge-key="transformer-arch">
<summary>（29）一直生成 token，什么时候结束？</summary>
</details>

可生成训练中定义的 EOS，或因 stop 条件、输出上限、预算、取消、工具调用/服务协议边界而结束；应用要区分完成与被截断。

<details data-knowledge-key="transformer-arch">
<summary>（30）EOS 标识符怎么产生？</summary>
</details>

EOS 是词表中的特殊 token，训练时学习在合适位置预测该 token；推理时采样/选择到 EOS 触发相应终止（具体模型可能多个结束标记及外部停止机制），不是每次手工拼入输出。

<details data-knowledge-key="llm-token-context">
<summary>（31）QKV 中常说的 KV Cache 是干什么的？</summary>
</details>

<p>KV Cache 保存各层已处理位置的 K/V，让 Decode 只计算新位置的 Q/K/V，并读取历史缓存，避免重算整个前缀。自回归预测以前缀为条件，较早的词也可能决定后续内容，所以只输入最新 token 时仍需相应历史缓存。标准全量因果注意力可读取此前未被屏蔽的位置，但这不表示每个位置同等重要；滑动窗口、分块等注意力的可见范围和缓存上限不同，不能说所有模型每步都必须读取全部历史。</p>

<details data-knowledge-key="llm-token-context">
<summary>（32）为什么生成新 token 要看前面所有 token？</summary>
</details>

典型自回归 Transformer 的因果注意力让当前位置查询可访问此前可见位置，结合历史生成下一 token；窗口、局部/稀疏注意力、缓存裁剪等实现可能限制可见范围，并非必然全历史。

<details data-knowledge-key="function-calling">
<summary>（33）单次请求无状态，Agent loop 为何能记住前文稳定产出？</summary>
</details>

<p>循环的宿主保存消息、工具调用与结果，每轮把所需历史重新组装给模型，或按具体提供方协议引用服务端保存的会话状态。延续的是应用管理的上下文，不是一次请求自动修改了模型权重；文件或数据库里有记录，也不表示模型这一轮已经读到它。还要控制历史预算、校验新旧状态和停止条件，不能仅凭“记得前文”保证稳定产出。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（34）有没有看过 Pi 实现？</summary>
<p>关联知识点待核实。</p>
</details>

<p>原文未给出 Pi 的确切标识、版本、代码路径或候选人的回答。待对象及实现证据明确后再核对，暂不推断某个同名项目。</p>

<details data-knowledge-key="os-process-thread">
<summary>（35）F 操作系统：进程如何启动、怎么工作？</summary>
</details>

<p>以 Linux/POSIX 为例，创建进程与装入程序是不同步骤：fork 创建新 PID 的子进程，exec 在同一 PID 下替换程序映像，具体启动器也可能采用 posix_spawn。装载与用户态初始化后，可运行执行流由内核调度，等待 I/O 时可能阻塞并在条件满足后被唤醒。程序退出后父进程可通过等待接口取得退出状态，不能把“有资源”当作完整启动过程。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（36）计算机基础哪一块掌握较好？</summary>
<p>关联知识点待核实。</p>
</details>

以本人真实掌握领域、练习与项目证据作答；原帖未披露具体答案。

<details data-binding-status="pending_semantic_verification">
<summary>（37）用 Python FastAPI 做过 Web 开发吗（确认）？</summary>
<p>关联知识点待核实。</p>
</details>

如实说明本人实现的接口、版本、鉴权、数据校验、异步等待与测试，不将面试官确认当实际证据。

<details data-knowledge-key="fastapi-basics">
<summary>（38）介绍 FastAPI，主要做什么？</summary>
</details>

<p>FastAPI 是用于构建 Python API 的 Web 框架，基于 Starlette 的 ASGI 能力，并用 Python 类型声明与 Pydantic 支持数据校验和序列化。它提供路由、依赖注入以及基于 OpenAPI 的自动接口文档，常用于把业务逻辑或模型调用包装成 HTTP 服务。async 路由适合配合非阻塞 I/O，但同步阻塞调用和 CPU 密集工作仍需按执行模型处理，框架不会自动把所有任务变成并行计算。</p>

<details data-knowledge-key="spring-mvc-request-routing">
<summary>（39）Spring Boot 中一个 HTTP 请求如何从客户端到业务代码？</summary>
</details>

<p>Servlet 容器先接收请求，经适用的 Filter 链后交给 DispatcherServlet；后者用 HandlerMapping 找到处理器，再选择 HandlerAdapter 解析参数并调用控制器方法。注解式控制器通过 RequestMapping/GetMapping 等声明路径、HTTP 方法和其他匹配条件，返回值再按消息转换或视图协议处理。若设计简化分派器，应分开注册元数据、匹配条件、参数绑定与适配调用；哈希找类只是局部手段，注解路由并不要求每个业务控制器继承统一基类。</p>

<details data-knowledge-key="spring-mvc-request-routing">
<summary>（40）Web 服务不同接口怎样分到相应代码？</summary>
</details>

框架按请求方法、路径模式、参数/头或媒体类型等条件匹配已注册 Handler，而非仅匹配 URL 字符串；过滤器/拦截器、参数绑定、异常、返回值处理各有阶段。

<details data-knowledge-key="spring-mvc-request-routing">
<summary>（41）不同请求路径具体怎样经 Spring Boot 找到业务代码？</summary>
</details>

限定 Servlet Spring MVC：DispatcherServlet 调 HandlerMapping 查 HandlerMethod，HandlerAdapter 调用并完成参数解析，返回经合适处理器/转换器写入响应；Boot 自动配置不等同于路由实现。

<details data-knowledge-key="spring-mvc-request-routing">
<summary>（42）如果自己实现该分派功能，怎么实现？</summary>
</details>

启动时扫描注解或由显式注册建立 method/path-pattern 到 handler 的有序表，处理路径变量、冲突和方法不允许；运行时匹配后完成参数解析、调用和异常/响应转换，保持线程安全与访问控制。

<details data-knowledge-key="spring-mvc-request-routing">
<summary>（43）假设用哈希找到对应类，怎样让框架通用？</summary>
</details>

精确路径哈希可做快速索引，但动态路由需要模式匹配与优先规则；注册 Handler 描述符包含对象/方法、参数解析、返回值与异常策略，经通用适配器调用，不写每条业务 if-else。

<details data-knowledge-key="spring-mvc-request-routing">
<summary>（44）Spring Boot 业务代码有继承什么类吗？</summary>
</details>

常见 Spring MVC Controller 使用 @Controller/@RestController 与映射注解，不要求自定义类继承统一业务基类；框架互操作可通过接口、注解/反射、适配器及依赖注入。

<details data-knowledge-key="spring-mvc-request-routing">
<summary>（45）连续追问：方案是否基类+继承？每个 path 的业务逻辑必须继承吗？</summary>
</details>

继承可做模板实现，但不是框架识别业务 Handler 的必要条件。组合、注解注册与统一 HandlerAdapter 可支持不同业务对象/方法并保持通用调用；以实际业务控制器证据为准。

<details data-binding-status="pending_semantic_verification">
<summary>（46）G 收尾：是否有内容补充或问题讨论？</summary>
<p>关联知识点待核实。</p>
</details>

按真实情况补充重要证据或向面试官询问岗位与合作方式，原帖未披露具体补充。

