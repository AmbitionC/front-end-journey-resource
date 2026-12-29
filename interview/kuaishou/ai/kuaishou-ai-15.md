### 快手 AI 应用实习面试：模型服务、RAG 与分类评估

同一快手 AI 应用开发日常实习流程下的两份文字记录在此合并。一份自述二面，另一份含二面通知与技术清单，但没有逐题标明轮次；下方分别按两份来源可识别的文字题序记录，不将另篇的全部内容称二面，不把不同发帖日期或相同作者字段推断成同日或具体先后。

面试经历为个人自述，未经企业独立确认。以下短答为编辑整理的回答思路，不代表现场回答或实际系统实现。

本页只整理已核验文字；原帖图片尚未核验，未用于还原题目，记录可能仍有遗漏。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）明确二面｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

据真实岗位相关经历、本人职责与验证结果说明。

<details data-binding-status="pending_semantic_verification">
<summary>（2）明确二面｜实习时间。</summary>
<p>关联知识点待核实。</p>
</details>

只据本人实际安排及学校条件回答。

<details data-binding-status="pending_semantic_verification">
<summary>（3）明确二面｜研究生课题。</summary>
<p>关联知识点待核实。</p>
</details>

按真实研究问题、方法、本人工作及证据回答，不填研究方向。

<details data-binding-status="pending_semantic_verification">
<summary>（4）明确二面｜论文和业务匹配度。</summary>
<p>关联知识点待核实。</p>
</details>

说明真实研究方法能否解决业务的具体目标、数据和约束，需有实际验证，不把论文分数等同业务收益。

<details data-binding-status="pending_semantic_verification">
<summary>（5）明确二面｜虚假评论识别Recall和Accuracy差别大为什么？</summary>
<p>关联知识点待核实。</p>
</details>

Accuracy=(TP+TN)/N；阳性Recall=TP/(TP+FN)。类别失衡、阈值、错误分布可使两者差很大；例如1000样本仅10阳性，全预测阴性准确率99%、阳性Recall0，实际原项目类别比例未知。

<details data-binding-status="pending_semantic_verification">
<summary>（6）明确二面｜部署模型系统架构和量化。</summary>
<p>关联知识点待核实。</p>
</details>

实际输入、预处理、模型推理、后处理、资源、队列及监控；量化以较低位宽表示权重/激活降低存储或算力，需看硬件内核与真实精度/延迟，不补部署结果。

<details data-binding-status="pending_semantic_verification">
<summary>（7）明确二面｜RAG流程。</summary>
<p>关联知识点待核实。</p>
</details>

解析与切块带来源，建索引/Embedding，按任务召回并重排及权限筛选，给模型证据，输出引用及事实核验，更新失效。

<details data-binding-status="pending_semantic_verification">
<summary>（8）明确二面｜RAG存储用什么数据库？</summary>
<p>关联知识点待核实。</p>
</details>

按实际文档元信息、权威存储、向量/关键词搜索和更新权限说明，原帖没给具体库。

<details data-knowledge-key="rag-graph-rag">
<summary>（9）明确二面｜推理查询怎么处理，怎样把文字转成图节点和边？</summary>
</details>

<p>先澄清查询目标和图 Schema。对文本识别实体、消歧并抽取有类型的关系，每条边保留原文证据与版本；查询时限制关系类型、跳数、权限和上下文预算，再沿路径回查证据。抽取出的边仍可能出错，不能把连通性直接当事实结论。原帖未披露具体图数据库或查询实例。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（10）明确二面｜怎样抽象出原始关系？</summary>
<p>关联知识点待核实。</p>
</details>

定义领域实体、关系类型、方向和schema；以真实文本证据抽候选三元组/属性，校验实体ID、时间、否定和来源，冲突保留待核，不能把模型猜测入权威图。

<details data-knowledge-key="rag-latency-cost">
<summary>（11）明确二面｜RAG延迟各环节如何保证？</summary>
</details>

<p>从端到端 SLO 分配改写、召回、重排与生成预算，把排队和网络也计入关键路径并观察长尾。独立检索分支可并行，有依赖的阶段不能盲目并发；设置共同截止时间、背压及有边界的缓存或降级，再检查质量与成本。预算是可测的服务目标，不是每次请求必达的承诺。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）明确二面｜RAG窗口长度和模型上下文如何管理？</summary>
<p>关联知识点待核实。</p>
</details>

分系统/任务、检索证据、历史和输出预算；按实际tokenizer与模型限制动态选择片段，保来源与约束，做延迟/正确性验证，不假定统一固定窗口。

<details data-binding-status="pending_semantic_verification">
<summary>（13）明确二面｜什么存RAG，上下文达到四分之一注意力涣散怎么办？</summary>
<p>关联知识点待核实。</p>
</details>

RAG存索引指向允许使用的外部事实/文档与版本；上下文退化依模型、位置、任务而异，四分之一不是普遍阈值。可重排去噪、保关键证据与结构、摘要/检索及测试长上下文失败。

<details data-binding-status="pending_semantic_verification">
<summary>（14）明确二面｜结构化记忆存储及用户偏好如何选，能遍历所有类型吗？</summary>
<p>关联知识点待核实。</p>
</details>

按来源、用途、主体、版本、有效期建开放可扩展schema，区分稳定偏好和当前限制；不能枚举所有未来偏好，受授权候选、冲突与敏感性检查后写入，不自动抽用户所有属性。

<details data-knowledge-key="rag-evaluation">
<summary>（15）明确二面｜RAG怎样评价系统改进？</summary>
</details>

<p>固定业务查询集、证据标注、语料版本和权限条件，对新旧方案做配对比较。检索看相关证据是否找回与排序，生成看证据忠实度、引用和任务答案质量，同时报告延迟、成本与失败切片。自动评分需人工校准；一次只改变一个主要因素，再测组合效果，不能只用总分上涨证明改进。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）明确二面｜给商家推荐求职者场景题。</summary>
<p>关联知识点待核实。</p>
</details>

先确认岗位相关的合法授权输入、候选条件和输出是推荐而非自动拒绝；按技能/经验等真实要求召回与排序，避免无关敏感属性与代理偏差，保可解释证据、人工复核和公平性/准确评测。原帖未公开具体条件。

<details data-knowledge-key="algorithm-linked-list">
<summary>（17）另篇原题前记｜手撕反转链表。</summary>
</details>

<p>用前驱、当前节点和临时后继逐个反转指针，保持剩余链表可达，最后返回新表头。若改用数组，应另说明 O(n) 额外空间及是否重建节点，不能把它和原地反转混为一谈。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（18）另篇原2｜自我介绍。</summary>
<p>关联知识点待核实。</p>
</details>

根据本人真实职责和方向。

<details data-binding-status="pending_semantic_verification">
<summary>（19）另篇原3｜YOLO模型部署。</summary>
<p>关联知识点待核实。</p>
</details>

<p>先说明实际模型版本、输入输出、运行环境与业务指标，再解释预处理、推理和后处理如何衔接。原文没有给出配置，不能推断推理引擎、精度或硬件。</p>

<details data-knowledge-key="python-model-serving-workers">
<summary>（20）另篇原4｜Flask开启worker多线程，容器多少核？</summary>
</details>

<p>先区分进程、线程和协程，再根据请求中的 CPU、网络与设备等待以及容器实际配额选择并发。通过负载测试检查排队、吞吐和尾延迟，增加 worker 不保证更快。</p>

<details data-knowledge-key="python-model-serving-workers">
<summary>（21）另篇原5｜多worker各持权重吗，本地缓存及显卡？</summary>
</details>

<p>先确认启动方式、模型加载位置和设备，再测量每个进程及整体的内存与显存。进程间 CPU 页的共享条件不能直接套用到 GPU 权重，进程本地缓存也不能假定跨 worker 共享。</p>

<details data-knowledge-key="python-model-serving-workers">
<summary>（22）另篇原6｜目标检测QPS？</summary>
</details>

<p>固定输入尺寸、批量、质量约束和并发负载，再测量端到端吞吐、尾延迟与失败率。分别观察预处理、推理和后处理及 CPU/GPU 利用率，避免把单次模型推理速度当作服务容量。</p>

<details data-knowledge-key="websocket">
<summary>（23）另篇原7｜为何WebSocket？</summary>
</details>

<p>先说明是否需要双向持续通信，再与普通请求响应或单向推送比较。交代连接状态、心跳、重连、鉴权和背压，不能仅因“大模型”就认定必须使用 WebSocket。</p>

<details data-knowledge-key="async-job-queue">
<summary>（24）另篇原8｜异步交互与解耦？</summary>
</details>

<p>将受理、执行和结果查询的职责分开，通过稳定任务标识和状态表达进度。设计超时、重复投递、失败重试与取消语义，异步返回成功不等于后台业务已经完成。</p>

<details data-knowledge-key="aigc-application">
<summary>（25）另篇原9｜LLM前端与后端怎样交互？</summary>
</details>

<p>按请求、流式增量、最终结果和错误状态定义接口，明确谁持有模型凭据与会话状态。支持取消、重试与并发状态隔离，并检查断线时是否会重复触发副作用。</p>

<details data-knowledge-key="redis-data-structure">
<summary>（26）另篇原10｜Redis阻塞队列？</summary>
</details>

<p>先说明采用的结构和取任务方式，再检查消息是否需要确认、重投和持久化。阻塞取出只解决等待，可靠消费还要处理消费者崩溃、重复执行和积压，不能自动等同于完整消息队列协议。</p>

<details data-knowledge-key="redis-cache">
<summary>（27）另篇原11｜缓存穿透击穿雪崩？</summary>
</details>

<p>先区分不存在数据的反复查询、热点 Key 失效和大量缓存同时失效，再选择空值或近似过滤、请求合并、过期分散及限流。核对各方案的一致性与失效边界，避免只给每个术语配一个固定组件。</p>

<details data-knowledge-key="redis-cache">
<summary>（28）另篇原12｜数据一致性？</summary>
</details>

<p>先说明允许的陈旧窗口和数据权威，再设计写入顺序、失效传播、版本及补偿检查。异步通知或 TTL 不能直接提供强一致，故障、旧值回填和并发更新必须一起验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（29）另篇原13｜Redis单线程还是多线程？</summary>
<p>关联知识点待核实。</p>
</details>

<p>区分命令执行、网络 I/O 和后台工作，并说明实际版本与配置。不能用“Redis 单线程”概括所有模块，也不能因存在 I/O 线程就假定普通命令会并行执行。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（30）另篇原14｜时序序列预测。</summary>
<p>关联知识点待核实。</p>
</details>

<p>先确认预测目标、时间跨度、采样频率和可用历史，再以时间顺序划分训练与验证。原帖没有给出具体任务，不能还原模型或特征，更要防止未来信息泄漏。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（31）另篇原15｜LSTM输出给Transformer。</summary>
<p>关联知识点待核实。</p>
</details>

<p>先明确输出是全部时间步还是最终状态，再检查维度映射、位置和掩码及训练目标。原帖没有给出张量形状和结构，不能推断真实连接方式或效果。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（32）另篇原16｜CNN/AlexNet训练原理。</summary>
<p>关联知识点待核实。</p>
</details>

<p>先解释卷积与非线性如何形成表示，再沿损失、反向传播和参数更新说明训练。原帖没有公开网络配置与任务，具体结构和训练细节需另行核实，暂不建立不相关的知识绑定。</p>

<details data-knowledge-key="imbalanced-classification-evaluation">
<summary>（33）另篇原17｜蓝领招聘场景求职意向，分类还是排序、特征工程？</summary>
</details>

<p>先明确产品动作和标签含义，判断需要预测意向概率还是为候选对象排序，再选择对应目标和验收指标。特征只能使用预测时已知的信息，离线标签及未来行为不能泄漏进输入。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（34）另篇原18｜特征工程。</summary>
<p>关联知识点待核实。</p>
</details>

依据岗位相关真实输入、缺失处理、时间窗口、类别编码和归一化，严格按样本时点划分防标签泄漏，验证消融与泛化；不使用无关敏感属性及其代理。原帖大量追问未公开。

<details data-knowledge-key="imbalanced-classification-evaluation">
<summary>（35）另篇原19｜不平衡二分类。</summary>
</details>

<p>先根据漏判、误判的业务代价定义指标，在代表目标分布的独立数据上查看精确率、召回率和混淆矩阵。比较类别权重或重采样，并在验证集选择阈值后冻结验收；高准确率不能证明少数类识别有效。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（36）另篇原20｜判断指标。</summary>
<p>关联知识点待核实。</p>
</details>

看阳性类别PR-AUC、Precision、Recall、F1和混淆矩阵、阈值及校准；ROC-AUC亦有用途，Accuracy在极不平衡时易误导。按实际错误代价与公平性比较。

<details data-knowledge-key="imbalanced-classification-evaluation">
<summary>（37）另篇原21｜怎样看特征重要？</summary>
</details>

<p>在未参与训练的数据上比较移除或扰动特征后的指标变化，并检查相关特征之间的替代关系。结合稳定性与业务可获得性解释结果，模型重要性不是因果效应证明。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（38）另篇原22｜学校位置。</summary>
<p>关联知识点待核实。</p>
</details>

只据本人真实且愿意披露的信息回答，不补位置。

## 其他环节

另篇原1面试官介绍搜索推荐排序业务、原23反问；明确二面原17反问，原帖录音中断，有其它未记录问题，不能补。两篇均自述后更新OC/offer，非独立认证。

