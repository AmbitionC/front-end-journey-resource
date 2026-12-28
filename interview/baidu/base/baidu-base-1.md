百度架构实习面试记录：5 月 8 日一面，一个多小时；5 月 9 日二面，约 40 分钟。第一轮围绕项目、C++ 基础和手写题，第二轮继续深挖项目，并问到 MCP、Skill 与 Prompt。下文按原题顺序整理，短答是编辑补充的备考思路，不是作者的现场回答。

## 一面

<details data-binding-status="pending_semantic_verification"><summary>（1）介绍并回答项目追问。</summary><p>关联知识点待核实。</p></details>
<p>按本人真实项目说明目标、职责、关键设计、遇到的问题与验证结果。原文没有具体项目内容或追问，不补造作者的技术方案。</p>

<details data-binding-status="pending_semantic_verification"><summary>（2）解释 C++ 中堆和栈的区别，变量何时分布在堆上或栈上。</summary><p>关联知识点待核实。</p></details>
<p>先区分对象的存储期与实现中的堆栈：普通局部对象常用栈空间，动态创建的对象通常由动态存储管理，静态对象另有静态存储期。指针变量所在位置与它指向的对象所在位置可以不同，C++ 标准不要求所有实现都用同一种堆栈布局。</p>

<details data-binding-status="pending_semantic_verification"><summary>（3）为什么栈通常比堆小？</summary><p>关联知识点待核实。</p></details>
<p>线程栈通常有预设上限，而动态分配可利用更大的进程地址空间；具体大小由操作系统、运行时和配置决定。不能把某个平台的默认栈大小当作 C++ 规定，也不能把虚拟地址空间大小当作可用物理内存。</p>

<details data-binding-status="pending_semantic_verification"><summary>（4）解释 C++ 中指针和引用的区别，为什么有了指针还需要引用。</summary><p>关联知识点待核实。</p></details>
<p>指针是可赋值的对象，可表示空值并参与受约束的指针运算；引用在初始化后表示所绑定对象，赋值会作用到该对象而非重新绑定。引用便于表达别名和参数语义，但仍要防止悬垂，不能把引用当作自动管理生命周期的机制。</p>

<details data-binding-status="pending_semantic_verification"><summary>（5）函数形参用引用与不用引用有什么区别？</summary><p>关联知识点待核实。</p></details>
<p>按值传参通常创建独立的形参对象，引用传参则访问所绑定的实参。需要修改调用方对象时可用非 const 引用，只读大对象可考虑 const 引用；仍应结合复制成本、别名与生命周期选择，不能笼统说引用总更快。</p>

<details data-binding-status="pending_semantic_verification"><summary>（6）解释结构体内存对齐，并计算 struct { char c; int i; } 的 sizeof。</summary><p>关联知识点待核实。</p></details>
<p>成员需要满足各自的对齐要求，因此成员之间以及结构体尾部可能有填充。在 char 为 1 字节、int 为 4 字节且按 4 字节对齐的常见实现中，该结构体通常占 8 字节；准确结果应以目标平台的 sizeof 与 alignof 为准。</p>

<details data-binding-status="pending_semantic_verification"><summary>（7）一个类作为基类时，析构函数为什么常定义为虚函数？</summary><p>关联知识点待核实。</p></details>
<p>如果对象可能通过基类指针以普通 delete 删除，基类的虚析构使派生类析构链能够正确执行。是否需要虚析构取决于多态销毁的设计；不允许通过基类删除时也可以采用受保护的非虚析构，不能说所有基类都必须有虚析构。</p>

<details data-binding-status="pending_semantic_verification"><summary>（8）解释 std::array 与 std::list 的区别。</summary><p>关联知识点待核实。</p></details>
<p>std::array 是固定长度的连续容器，支持常数时间随机访问；std::list 是链式容器，不支持按下标随机访问。list 在已知位置的插入删除与遍历查找成本要分开讨论，选择时还应看内存开销、缓存局部性和迭代器失效规则。</p>

<details data-binding-status="pending_semantic_verification"><summary>（9）解释智能指针的区别与使用场景。</summary><p>关联知识点待核实。</p></details>
<p>unique_ptr 表示独占所有权，shared_ptr 表示共享所有权，weak_ptr 用于观察 shared_ptr 管理的对象而不延长其生命周期。按所有权关系选择，注意循环引用和自定义释放方式；引用计数并不保证被管理对象的并发访问安全。</p>

<details data-binding-status="pending_semantic_verification"><summary>（10）实现简单的 MyString 类，包含构造、拷贝构造、析构、长度和赋值功能。</summary><p>关联知识点待核实。</p></details>
<p>先明确字符缓冲区所有权和空字符串表示，再实现深拷贝与成对释放。赋值需考虑自赋值和分配失败时的对象有效性；原文没有给出编码、容量与异常保证等细则，不能把自行添加的要求说成原题。</p>

<details data-binding-status="pending_semantic_verification"><summary>（11）如何判断两个字符串是否互为字符重排（anagram）？</summary><p>关联知识点待核实。</p></details>
<p>先确认字符单位、大小写和空白是否参与比较，再检查长度与各字符出现次数是否一致。字符集固定时可用计数数组，一般字符集可用映射；原文未给编码和约束，不默认按英文小写字母处理。</p>

<details data-binding-status="pending_semantic_verification"><summary>（12）链表反转（完整题面未记录）。</summary><p>关联知识点待核实。</p></details>
<p>原文只给出题名，未说明单链表或双链表、反转范围及输入输出。保留题名，补齐条件后再确定具体算法，不把自拟题面当成原题。</p>

<details data-binding-status="pending_semantic_verification"><summary>（13）平时写代码和做项目会边查边写吗？使用 AI 辅助编程吗？</summary><p>关联知识点待核实。</p></details>
<p>结合本人实际经历说明何时查资料、如何核对依据，以及怎样审查 AI 生成的代码和验证结果。原文未记录作者的工具选择与使用效果，不代写个人习惯或收益。</p>

<details data-binding-status="pending_semantic_verification"><summary>（14）平时在 Linux 环境下开发吗？熟悉哪些常用命令？</summary><p>关联知识点待核实。</p></details>
<p>按真实使用经历介绍文件与权限、进程、日志或网络检查中用过的命令，并说明解决过什么问题。原文没有列出作者回答的命令或故障案例，不编造其熟练度。</p>

<details data-binding-status="pending_semantic_verification"><summary>（15）会使用 SSH 远程登录和操作吗？</summary><p>关联知识点待核实。</p></details>
<p>应说明本人实际使用过的连接、身份验证和远程操作，并注意主机身份与最小权限。原文只记录提问，没有登录环境或具体操作要求，不推断作者的配置。</p>

<details data-binding-status="pending_semantic_verification"><summary>（16）项目中用过 Redis、MySQL 等缓存和数据库技术吗？</summary><p>关联知识点待核实。</p></details>
<p>以本人真实项目说明使用位置、数据职责和验证方式。原文没有缓存策略、表结构或追问细节，不能擅自扩成缓存一致性、索引优化等具体题。</p>

## 二面

<details data-binding-status="pending_semantic_verification"><summary>（17）深入介绍项目的技术细节。</summary><p>关联知识点待核实。</p></details>
<p>围绕真实项目解释关键设计、替代方案、失败处理与验证依据。原文没有项目细节，不补写作者的架构或性能指标。</p>

<details data-knowledge-key="mcp-protocol"><summary>（18）MCP、Skill 这些 AI 能力分别是什么？</summary></details>
<p>MCP 定义应用与外部能力服务的交互合同，Skill 组织一类任务可复用的步骤和资料，两者可以配合。MCP 中还要分清宿主、客户端与服务端；具体通信方式按实际协议版本核对，能发现工具并不代表有权调用或任务已完成。</p>

<details data-knowledge-key="agent-skill-design"><summary>（19）Skill 解决什么问题？</summary></details>
<p>Skill 将反复执行的任务做法、参考资料和验收标准组织起来，供 Agent 按需加载，减少每次从头描述流程的重复。它仍需要正确触发、可靠工具与实际结果检查，安装说明书不等于已经完成任务或获得操作权限。</p>

<details data-knowledge-key="prompt-basics"><summary>（20）对 Prompt 的编写有什么认识？</summary></details>
<p>先明确目标和成功标准，再给必要上下文、输入边界、约束与输出合同，必要时补充示例。用实际样本检查失败并回归；分隔符帮助区分数据与指令，但不能代替权限控制或结果验证。</p>

<details data-binding-status="pending_semantic_verification"><summary>（21）聊 Code Review 的经验，以及个人生活中遇到过的棘手问题。</summary><p>关联知识点待核实。</p></details>
<p>根据本人经历说明问题、判断依据、采取的行动与结果；Code Review 可介绍实际发现与验证的问题。原文未披露具体事件或回答，不代写个人经历。</p>

<details data-binding-status="pending_semantic_verification"><summary>（22）手写二叉树遍历（具体遍历方式未记录）。</summary><p>关联知识点待核实。</p></details>
<p>原文未说明前序、中序、后序或层序，也没有输入输出与约束。保留题目范围，待补齐条件后再给对应实现，不猜定某一种遍历。</p>

## 相关知识

- [MCP 协议与外部能力接入](../../../knowledge/llm/agent/mcp-protocol.md)
- [Skill 的做法沉淀与按需加载](../../../knowledge/llm/agent/agent-skill-design.md)
- [Prompt 的目标、约束与输出合同](../../../knowledge/llm/prompt/prompt-basics.md)
