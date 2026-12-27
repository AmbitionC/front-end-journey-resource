## 实习与数据分析 Agent

美团后端开发一面。开场从实习做过什么问起，接着追问数据分析 Agent 和招聘助手，后半段转到 Java、操作系统、网络、数据库和手写题。记录只列了问题。下面的短答是练习示例，提到的产品形态、数据流和排障办法都要按自己的实际经历核对。

<details data-binding-status="pending_semantic_verification">
<summary>（1）实习期间具体做了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑一项自己从头跟到尾的任务，先说谁提的需求，再说具体改了哪个环节。最后拿交付物和验收记录说明哪些事是我做的，哪些靠同事配合。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（2）数据从哪里产生，主要分析什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>从一条数据的产生讲起。比如看交易转化，要说清是页面点击、下单还是支付成功，分别由谁记录，再说明按用户还是按订单统计、观察多长时间。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（3）部门是开发数据分析 Agent 这个产品，还是由数据部门自己挖掘数据？</summary>
<p>关联知识点待核实。</p>
</details>
<p>看实际交付给谁、交付什么。交付能让别人反复使用的工具，重点讲产品能力。交付一次业务分析，重点讲怎么得出结论。两种都做过就分开说各自的负责人。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（4）这个数据产品具体有哪些功能？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会沿着一次真实使用来讲。用户交给它什么，过程中能做哪些选择，最后拿到表格、图还是文字结论，每一步都要能在产品里指出来。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（5）它实际上是怎么做的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿一次分析请求走一遍，说明谁把问题转成查询条件、谁真正取数、谁检查计算结果。比如模型只负责组织答案，就把数值从哪一步算出来讲清楚。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）是不是做了能力适配，让业务团队能直接使用大模型？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先说业务用户能直接操作什么。假如他们只需说出指标和日期，系统代为匹配指标定义、验证访问权限再查数，这些就是具体的适配工作。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（7）内置的 MCP 做了哪些事，让数据分析 Agent 表现更好？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会举一个实际接入的工具，讲清它接收哪些参数、返回哪些证据。比如能查到指标定义，就拿容易混淆的同名指标做对照，看看接入前后选错指标的次数有没有减少。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（8）在设计过程中，你具体参与了哪些事？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一个自己参与决策的地方，说清当时有哪些选项、担心什么、最后凭什么取舍。能拿出自己写的接口定义或测试样例，就顺着它讲清负责范围。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（9）意图识别这块，你具体做了什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以用一句有歧义的输入说明工作。比如用户说“看上个月的增长”，先辨认想比较变化，再确认是哪个指标、和哪个月比，最后说自己做了其中哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）识别意图后，针对深度分析等场景怎么适配？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把查一个数和解释一次变化分开。前者把指标和时间对齐就能取数，后者还要选比较基准、按维度拆解，可加总的指标还要和总量核对。找到相关变化时，还要说明是否有证据支持因果关系。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）主要是装配 Skill 和 MCP 吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>得看实际调用过程。Skill 可以写分析步骤和验收标准，通过 MCP 接入的工具可以取数。还要看谁控制执行顺序、谁校验数据权限，以及结果对不上时怎么停下来。</p>

<details data-knowledge-key="context-engineering">
<summary>（12）除了 Skill、MCP 和思考强度限制，还有什么办法让模型在特定场景下表现更好？</summary>
</details>
<p>可以先查模型每次答错时看到了什么。比如它老把旧的指标定义当成新的，就让检索按生效时间筛选，给出来源，再拿同一批跨版本问题重测。这样能判断改动有没有减少混用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）生产环境那个实例挂掉，是通过数据分析 Agent 做的吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认对方问的是哪一步，发现异常、收集现场，还是判断原因。接着沿时间线说清哪一步确实调过 Agent，它拿到了什么，最后又用什么独立证据确认。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（14）你是怎么分析 dump 文件的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>先确认是哪种转储和采集时间。如果是 Java 堆转储，就看占用大的对象被哪条引用链留住。如果是线程转储，就对照几次采样，看哪些线程持续卡在同一处，再和同期日志核对。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）这个产品有页面让不同业务线的用户上传文件、数据或文档做分析吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按实际开放的入口回答。能选已有数据集和能上传新文件是两种能力，还要讲清不同业务线能上传什么、能看到谁的结果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）底层怎么实现？</summary>
<p>关联知识点待核实。</p>
</details>
<p>如果支持上传，我会先按用户和业务线校验权限，限制文件大小和类型，再隔离解析任务。文件、分析结果和下载入口都得检查归属，换一个业务线的账号还要验证确实读不到。</p>

## 招聘助手与渠道

<details data-binding-status="pending_semantic_verification">
<summary>（17）招聘助手做了渠道适配和消息路由，最后呈现给用户的产品是什么样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会从用户第一次打开它讲起，演示在哪设置需求、哪里能看到消息、点开后能做什么。再指出是哪一步按渠道选了消息去向。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）是浏览器插件，还是别的形态？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以从用户需不需要安装扩展、在哪打开界面说起。如果插件只是入口，实际处理交给服务端，也要把这两部分拆开讲。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（19）是在本地启动服务、本地打开页面吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>浏览器在本机显示页面，服务却可能跑在远端。我会讲清页面文件从哪里加载、接口请求发到哪里，以及关掉本地进程后哪些功能还在。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（20）不同渠道都需要打通实际的招聘平台吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>取决于这条渠道做什么。只展示用户自己导入的岗位，未必需要接平台。要同步平台上的投递状态，就得先确认平台有没有允许使用的接口和相应授权。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（21）这里说的渠道具体指什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会在一条消息上标出三件事，岗位从哪儿来、用户从哪儿提需求、结果往哪儿发。再看项目里换一个渠道标识究竟会改变哪一步。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（22）岗位数据是从哪里来的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>挑一条岗位追到原始记录，说清是谁提供的、允许怎么用、最后更新时间在哪里看。同一岗位有多个来源时，还得解释怎么识别重复和处理下架。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（23）招聘助手具体帮用户做什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>可以拿用户原本要手动完成的一步来讲。比如只帮忙筛掉地点不符的岗位，就说明它帮用户省去了哪一步，再交代最终谁来决定是否投递。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（24）是从招聘平台取信息，再在本地页面按渠道分发到社交平台吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会逐段核对数据来源、本地页面的操作和真正的发送方。页面只生成预览、用户手动分享、服务自动发布是三种行为，最后一种还得有平台和用户两边的授权。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（25）怎么帮用户找到合适的岗位？</summary>
<p>关联知识点待核实。</p>
</details>
<p>一种做法是先筛掉不符合硬条件的岗位，再按用户在意的技能和工作内容排序。把匹配依据和还不确定的条件列出来，方便用户纠正偏好。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）一定需要爬取数据吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>不一定。先看已授权的岗位接口或用户导入的文件能不能覆盖需要的字段和更新频率，满足要求就可以直接用。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（27）项目里有爬虫吗？</summary>
<p>关联知识点待核实。</p>
</details>
<p>按项目实际情况回答，说明岗位记录最初由谁取回。自己的服务只是接收上游推送，就把这段职责说清，不能据此判断上游有没有爬虫。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（28）具体涉及哪些外部招聘平台？</summary>
<p>关联知识点待核实。</p>
</details>
<p>只列真正接过且可以公开的平台，逐个说清拿到了什么权限、实现了什么操作。只能打开岗位原链接的话，就说明只做了跳转。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（29）是爬虫获取，还是用户登录？</summary>
<p>关联知识点待核实。</p>
</details>
<p>这两个问题可以分开回答。登录说明当前是谁、允许访问什么，获取方式则要看数据从获准的接口返回、由用户导入，还是通过别的获准方式取得。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）登录和反爬限制怎么处理？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会走平台允许的登录和授权流程，只申请业务需要的权限。授权失效就暂停同步，请用户重新授权。碰到限流按平台要求等待，明确不允许自动访问就停止，改用获准的导入方式。</p>

## 编程工具与 Agent 架构

<details data-binding-status="pending_semantic_verification">
<summary>（31）平时用得多的 AI 编程工具或模型是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>说一个自己确实常用的工具，说明通常拿它补全代码、定位问题还是改多个文件。如果工具会自动选模型，只说能确认的工具和使用方式。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）实际体验怎么样？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会找一次帮上忙的改动和一次需要返工的改动，对比自己花在理解、审查和跑测试上的时间。这样能说清在哪类任务上省了工，在哪类任务上反而要更仔细。</p>

<details data-knowledge-key="context-engineering">
<summary>（33）怎么理解 Prompt Engineering 和 Context Engineering？</summary>
</details>
<p>提示工程关心怎么把目标、示例和输出要求写清楚。上下文工程还要决定这次调用看哪些工具、历史和检索证据，哪些该丢掉。比如要求引用最新规定是一条指令，把有效版本找来并排除旧版则是上下文管理。</p>

<details data-knowledge-key="agent-architecture">
<summary>（34）了解主流的 Agent 架构吗？请简单介绍一下。</summary>
</details>
<p>我会先看下一步由谁决定。步骤已知时，可以用固定工作流。要根据工具结果临时选动作，可以用 ReAct 循环。任务依赖多时，可以先列计划分步执行，让每一步把结果交回去校验，必要时重排后续工作。</p>

<details data-knowledge-key="agent-react">
<summary>（35）为什么说 ReAct 不适合大型复杂项目？</summary>
</details>
<p>问题常出在只靠一轮轮局部决策。任务一长，模型容易跟着最新的工具结果跑，忘掉早先的约束，还可能重复做已经完成的事。我会在外层保存目标、依赖和验收条件，让 ReAct 负责需要边试边看的子任务。</p>

<details data-knowledge-key="agent-planning">
<summary>（36）融合架构整体采用 Plan，初始计划就错了，或中间步骤确认后才发现问题，怎么办？</summary>
</details>
<p>起点就错了，先回到目标和约束重新拆任务。中途才发现错误，就暂停依赖它的步骤，保留仍然有效的结果，只重做受影响的部分。已经发出去的请求要先查执行结果，再决定是否补偿，反复改计划仍没进展就停下来请人确认。</p>

## Java 与设计模式

<details data-knowledge-key="java-collections">
<summary>（37）Java 的 List 里放的是自定义对象，怎么排序？</summary>
</details>
<p>比如按年龄升序，可以给 list.sort 传一个用 Comparator.comparingInt 提取年龄的比较器。年龄相同再按姓名排，就接上 thenComparing。列表如果不能修改，先复制到可修改的列表再排。</p>

<details data-knowledge-key="java-collections">
<summary>（38）自定义对象本身怎么实现排序？</summary>
</details>
<p>有公认的自然顺序时，可以实现 Comparable，在 compareTo 里返回负数、零或正数表示先后。比较整数用 Integer.compare，直接相减可能溢出。规则要传递，按不同业务切换顺序时用外部 Comparator 更方便。比较期间不要修改参与比较的字段；List.sort 的稳定性是比较结果为零的元素保留原相对次序。</p>

<details data-knowledge-key="java-functional-interfaces">
<summary>（39）Lambda 表达式背后的接口是什么？</summary>
</details>
<p>看它要赋给什么类型，目标得是函数式接口。比如在 List.sort 里，两个对象比较先后的 lambda 对应 Comparator 的 compare 方法。换成无参、没有返回值的任务，就可以对应 Runnable。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（40）synchronized 修饰静态方法和实例方法有什么区别？</summary>
</details>
<p>不同实例上的同步方法可以并行。静态同步方法只要声明在同一个类里，就共享这个类的锁。两种方法默认不会因为都写了 synchronized 就互相阻塞。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（41）两种方法分别锁哪个对象？</summary>
</details>
<p>实例方法锁当前接收者 this。静态方法锁声明这个方法的类所对应的 Class 对象，比如方法声明在 A，锁的就是 A.class。看两段代码是否互斥，要看拿的是不是同一个对象的锁。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（42）类作为锁对象时，有对应的实例吗？</summary>
</details>
<p>A.class 本身是 java.lang.Class 的一个实例。即使从来没创建过 A 的业务对象，也可以调用 A 的静态同步方法，锁住这个 Class 对象。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（43）加锁之后，锁标记放在哪儿？</summary>
</details>
<p>要看虚拟机和锁模式。比如 OpenJDK 25 GA 的 HotSpot 轻量级快锁用对象头里的锁位表示状态。锁膨胀后还有 ObjectMonitor 参与管理，不能只看对象头就确定谁持有锁。对象头和监视器的关联方式还会受具体锁模式、monitor-table 配置影响，JLS 只规定监视器语义，不规定物理布局。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（44）怎么保证互斥？</summary>
</details>
<p>同一时刻只能有一个线程持有同一个对象的监视器。拿前面的快锁来说，竞争空闲锁时用原子比较并交换，只有成功的线程能取得锁。持有线程可以重入，全部退出后别人才有机会拿到它。</p>

<details data-knowledge-key="os-thread-sync">
<summary>（45）实例方法用了 synchronized，实例已被当前线程持有的信息具体存在哪里？</summary>
</details>
<p>在 OpenJDK 25 GA 的 HotSpot 轻量级快锁路径里，对象头表示已锁，持有线程还会把这个对象记在自己的 LockStack 里。锁膨胀后由 ObjectMonitor 管理持有者和重入等信息。别把锁状态位直接当成线程 ID。</p>

<details data-knowledge-key="java-polymorphism-dispatch">
<summary>（46）父类引用指向子类实例时，Java 怎么通过动态绑定执行子类的行为？</summary>
</details>
<p>编译器先根据引用类型和参数确定调用哪个方法签名。普通虚调用执行时，再按实际接收对象的类型选择对应的重写方法，子类没重写就可以沿用继承的实现。虚拟机可以用方法分派表加快查找，运行时不会再按实参类型重新选一遍重载。</p>

<details data-knowledge-key="java-thread-pool">
<summary>（47）Java 线程池里用 execute 和 submit 提交任务有什么区别？</summary>
</details>
<p>execute 接收 Runnable，不返回结果。submit 也能接收 Callable，会返回 Future。以 ThreadPoolExecutor 为例，默认 submit 把任务异常保存在 Future 里，用 get 就能发现。两者都可能被拒绝。JDK21 的默认 submit 路径会把任务包装成 FutureTask 再调用 execute，任务异常由 Future.get 以 ExecutionException 报告；直接 execute 的未捕获异常可由 afterExecute 或线程异常处理器观察。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（48）从你了解的层次讲讲 volatile 的实现原理。</summary>
</details>
<p>对同一 volatile 变量的写和后续读建立了同步关系。比如只有一个写者，先写数据，再把标志从假改为真，此后不再修改。读者看到这个 volatile 标志为真，就能看到此前写的数据。但自增分好几步，还需要额外保证原子性。JMM 把这种同步关系与程序顺序结合成 happens-before，保证相应可见性及有序性，不是把全部内存变量都刷新一遍。</p>

<details data-knowledge-key="java-runtime-memory">
<summary>（49）volatile 的这些功能，JVM 和操作系统分别怎么支持？</summary>
</details>
<p>JVM 要限制会破坏读写顺序的优化，再按目标处理器的内存顺序选择指令和必要的屏障。操作系统提供线程调度和地址空间，普通的 volatile 访问不需要每次进内核，也不能靠线程切换保证可见性。具体机器指令依 JDK 后端及 CPU 而异，例如 x86 与 AArch64 的内存顺序和所需屏障并不相同，不能用一种固定指令解释所有实现。</p>

<details data-knowledge-key="strategy-template-method">
<summary>（50）策略模式和模板方法模式有什么区别？</summary>
</details>
<p>比如导出文件时，只想换一种转换算法，可以把转换器当作策略传进去，由导出流程调用。要固定读取、转换、写出的顺序，只让子类改其中几步，可以在基类定义模板方法。前者主要靠组合，后者主要靠继承。</p>

## 操作系统

<details data-knowledge-key="os-virtual-memory">
<summary>（51）进程申请的内存远超过物理内存，操作系统会怎么处理？</summary>
</details>
<p>以 Linux 为例，申请可能因资源上限或内存承诺策略被拒绝，也可能先拿到虚拟地址，写入时再分配物理页。内存紧张时系统会尝试回收，有交换空间时还可能换出。仍然不够就可能分配失败，甚至触发 OOM 处理。</p>

<details data-knowledge-key="os-user-kernel-mode">
<summary>（52）以读文件为例，一次系统调用会经过什么流程？</summary>
</details>
<p>以 Linux 的普通同步读取为例，应用传入调用号和参数，通过专用入口进入内核。内核保存必要的现场，找到文件并检查能不能读，再把数据交回用户缓冲区，返回实际字节数。缓存命中时可能不用等磁盘，进内核也不一定切换线程。</p>

<details data-knowledge-key="os-user-kernel-mode">
<summary>（53）进入内核以及返回时，内核怎么和应用交互？</summary>
</details>
<p>应用按调用约定传文件描述符、缓冲区地址和长度。内核要安全地访问用户内存，成功时应用只读取返回字节数对应的那段数据，可能比请求的少。出错时常见的 libc 包装函数会返回负一，并设置 errno。</p>

<details data-knowledge-key="os-user-kernel-mode">
<summary>（54）像 read 这样带参数的系统调用，内核怎么知道要读哪个文件？</summary>
</details>
<p>read 的第一个参数是文件描述符 fd。内核用它在当前进程的描述符表里找到对应的打开文件对象，对普通文件还能从中取得当前位置，所以不用每读一次就重新传路径。</p>

<details data-knowledge-key="os-user-kernel-mode">
<summary>（55）返回后，怎么回到应用程序的下一行继续执行？</summary>
</details>
<p>正常返回时，系统按处理器的规定恢复用户态的指令地址、栈指针等现场，从用户态发起调用的指令之后继续执行。包装函数再返回给应用。编译器可能把一行源码变成多条机器指令，所以未必正好跳到下一行源码。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（56）保存上下文的表具体在哪里？存在哪儿？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认要找的是系统调用时保存的寄存器，还是调度器切换线程时保存的状态。前者可能在当前线程的内核栈帧中，后者还可能涉及线程管理结构。具体要看系统和处理器，没法只凭一个“表”字确定地址。</p>

## 网络

<details data-knowledge-key="tcp-handshake">
<summary>（57）TCP 第四次挥手时，第四个包丢了会怎样？</summary>
</details>
<p>按常见的四报文关闭过程，丢的是最后那个 ACK。主动关闭的一方发完它已经进入 TIME-WAIT，被动关闭的一方还在 LAST-ACK 等自己的 FIN 被确认。等不到确认，后者就会超时重传 FIN。</p>

<details data-knowledge-key="tcp-handshake">
<summary>（58）最后结论是什么？哪一方需要做什么？</summary>
</details>
<p>先动的是还在等确认的被动关闭方，它超时后重传 FIN。主动关闭方在 TIME-WAIT 收到重复的 FIN，就再回一个 ACK，重新开始等 2MSL。被动关闭方收到有效确认就能关闭。</p>

<details data-knowledge-key="tcp-handshake">
<summary>（59）重发的是第三次挥手吗？</summary>
</details>
<p>按刚才的画法，是第三步那个没得到确认的 FIN。这次再回 ACK 是因为收到了重复的 FIN，纯 ACK 本身没有超时重传定时器。抓包时中间两步还可能合并，所以要看标志和序列号。</p>

<details data-knowledge-key="tcp-udp">
<summary>（60）怎么用 UDP 实现 TCP 那样的可靠传输？</summary>
</details>
<p>如果要有序字节流，我会给数据标偏移量，接收端去重、按序拼接并确认已经收到的范围。发送端根据确认和计时器判断丢失，重传缺口并退避，还要按接收窗口和网络拥塞情况限制发送速度。工程里可以用 QUIC 的可靠流，网络长期中断时仍要报告失败。还要确定连接身份、关闭语义和 MTU，避免数据报分片等因素破坏可靠传输设计。</p>

## MySQL 与 Redis

<details data-knowledge-key="db-transaction-lock">
<summary>（61）MySQL 和 InnoDB 主要有哪些日志？</summary>
</details>
<p>放在事务提交这个话题里，我会先分两层。InnoDB 里重点看 undo log 和 redo log，MySQL Server 这一层看 binlog。排查慢查询时看的慢日志是另一个用途。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（62）这几种日志各有什么用？</summary>
</details>
<p>undo 用来回滚，也能帮一致性读还原旧版本。redo 用于崩溃恢复，把已经记下但还没写回数据页的修改重做出来。binlog 记录变更事件，用于复制，也可以配合备份做时间点恢复。</p>

<details data-knowledge-key="db-transaction-lock">
<summary>（63）一个事务提交时，redo log、undo log、binlog 按什么顺序落盘？</summary>
</details>
<p>改持久表时就会生成 undo 和 redo，undo 页也有 redo 保护。启用 binlog 且两边都按提交同步日志时，先由引擎准备并持久化必要的 redo，再同步 binlog，最后完成引擎提交。组提交还能合并刷盘，三类日志没有固定的逐笔落盘顺序。</p>

<details data-knowledge-key="redis-cache">
<summary>（64）了解 Redis 的内存淘汰策略吗？</summary>
</details>
<p>触发淘汰时，allkeys 在所有键里挑，volatile 只选设了过期时间的键。两类都有近似 LRU、LFU 和随机策略，volatile-ttl 优先淘汰快过期的键。noeviction 不淘汰，内存不足时相应写入会失败。volatile 策略没有带 TTL 的候选键时，相应写入可能表现得像 noeviction；TTL 过期删除与容量压力下的淘汰是两套机制。</p>

<details data-knowledge-key="redis-cache">
<summary>（65）LRU 和 LFU 各有什么不足？</summary>
</details>
<p>LRU 看最近有没有用过，一次大范围扫描就可能把常用数据挤掉。只累计访问次数的 LFU 容易让过去的热门键长期留下，新热点反倒追不上，还要维护计数。</p>

<details data-knowledge-key="redis-cache">
<summary>（66）怎么优化 LFU？</summary>
</details>
<p>让旧访问的影响随时间变小，新热点就更容易追上来。再用有上限的概率计数压缩分值，从候选样本里挑低分键，可以省去全量排序。代价是可能选不到全局访问最少的键。</p>

<details data-knowledge-key="redis-cache">
<summary>（67）Redis 里的 LFU 怎么实现？</summary>
</details>
<p>以 Redis 7.2.7 为例，它把对象原有的 24 位元数据分成 16 位时间和 8 位频率分值。更新时先按经过的时间衰减，再按概率加分，分值最多到 255。淘汰时从采样候选里比较估算的热度。</p>

<details data-knowledge-key="redis-cache">
<summary>（68）这样会增加开销吗？</summary>
</details>
<p>会有计算成本。复用原来的元数据，能省掉单独维护完整计数表的空间，但访问时要算衰减和加分，淘汰时还要选样。增大样本数可能改善选择，也会多花 CPU，得用同一批请求比较命中率和延迟。</p>

<details data-knowledge-key="redis-cache">
<summary>（69）怎么保证 LFU 计数准确？</summary>
</details>
<p>Redis 的 LFU 分值只能估计热度，访问一次未必加一，过一段时间还会衰减。要看淘汰选得好不好，就重放真实访问序列比较命中率。业务上真要精确次数，得另记事件，处理好重复上报和丢失。</p>

## 手写题

<details data-binding-status="pending_semantic_verification">
<summary>（70）盛最多水的容器（只记了题名）。</summary>
<p>关联知识点待核实。</p>
</details>
<p>假设至少有两条等距竖线，高度非负，要让间距乘较矮高度最大，我会从两端往中间走。保留短边只挪长边，宽度变小，高度上限又不变，所以算完当前面积就能丢掉短边，相等时任选一侧。这样只走一遍，用常数额外空间。</p>
