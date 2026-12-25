阿里淘工厂二面，原文自述面试日期为 2026 年 4 月 29 日、暑期实习，约 45 分钟，涉及不停机迁移、AI Coding、Workflow、Skill 工具授权与故障排查。原文未说明岗位全称。下文短答为编辑整理的备考思路，不代表作者现场回答；个人经历和缺少版本证据的历史动机问题保持待核实。

<details data-binding-status="pending_semantic_verification"><summary>（1）短链项目的技术亮点是什么？</summary><p>关联知识点待核实。</p></details>
<p>需要结合本人短链项目说明具体约束、方案取舍和验证结果，才能判断技术亮点。原文没有项目实现和现场回答，保留待补，不替作者宣称已完成某种架构优化。</p>

<details data-knowledge-key="database-migration"><summary>（2）已有十亿级存量数据，怎样不停机迁移到新表？</summary></details>
<p>编辑整理：采用可恢复的全量回填加可靠增量同步，并给两者定义一致边界，例如一致性快照对应的日志位点，或提前捕获变更并正确处理重叠。按稳定索引游标分批扫描，目标写入幂等并保存已提交进度，限速保护在线负载。追平增量后做内容与业务对账、影子读取，再灰度切流。切换写入权威前就准备回滚或反向追平，旧结构最后才删除。</p>

<details data-knowledge-key="database-migration"><summary>（3）主键不连续且有大范围空洞时，迁移如何高效扫描？</summary></details>
<p>编辑整理：对有索引、唯一且稳定的排序键，用 WHERE id &gt; last_id AND id &lt;= high_id ORDER BY id LIMIT batch_size，游标取实际返回的最大 ID，索引范围扫描跳过空洞。不要逐段枚举 ID 差值，也避免深 OFFSET。非唯一排序列需加唯一键形成复合游标。目标批次写成功后再保存进度，重复执行要幂等；high_id 只限定历史扫描范围，不能代替对并发更新、删除和较小 ID 新插入的增量捕获。</p>

<details data-knowledge-key="database-migration"><summary>（4）在线迁移怎样避免丢数据，并让业务尽量无感？</summary></details>
<p>编辑整理：保证快照与增量日志边界衔接，目标按主键幂等并用可靠版本或顺序防止旧回填覆盖新值，删除也要作为有序变更传播。目标提交后再确认消费位点；双写局部失败需可靠日志或补偿对账。切流前核验分段内容、删除状态、业务聚合和明确位点的追平，再灰度观察错误率与尾延迟。写入权威切换后，未反向追平的旧库不能直接回滚；无感应落实为兼容和服务指标目标。</p>

<details data-binding-status="pending_semantic_verification"><summary>（5）日常用什么 Coding Agent？自己写过哪些 Skill？</summary><p>关联知识点待核实。</p></details>
<p>应介绍本人实际使用的 Coding Agent、自写 Skill 及其解决的问题。原文只记录提问，没有作者工具清单或 Skill 实现，保留待补，不补造个人经历。</p>

<details data-knowledge-key="agent-skill-design"><summary>（6）PDF 解析为何封装成 Skill 而非直接使用 Tool？</summary></details>
<p>是否封装 Skill 取决于解析任务是否需要可复用的多步判断。固定输入调用已知解析器、输出可直接验证时，直接用 Tool 即可；若要判断扫描件、选择 OCR、保留页码、核对表格和字段、处理失败，Skill 可沉淀这些步骤并调用相应工具。Skill 不会自动提高解析器准确率，也不授予文件权限，最终仍按原页引用和字段完整性验收。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（7）场景：标题、图片、SKU 等多阶段商品审核，如何快速上线且支持配置扩展？</summary></details>
<p>先用确定工作流固定输入校验、标题/图片/SKU 审核、汇总、人工复核或提交、结果核对，独立节点并行，有依赖的节点串行。把节点类型、依赖、规则/模型版本、阈值、超时、重试与失败出口做成受 schema 校验的配置，只引用已注册实现；模型只返回结构化判断和证据，业务策略决定是否通过。先以小批真实样例验证误判、漏判、耗时与恢复，提交使用幂等键，状态未知先核对再重试。</p>

<details data-knowledge-key="agent-deterministic-workflow"><summary>（8）低代码工作流、代码编排如何选择？</summary></details>
<p>先看流程复杂度、标准节点覆盖、谁负责改规则，再验证版本、权限、审计、回退、吞吐与延迟是否满足要求。标准节点足够且平台治理能力齐备时，低代码便于快速组合和运营调整；复杂状态、自定义恢复或平台限制明显时，代码编排更易细控，但团队需承担开发运维成本。也可低代码组合节点、代码服务封装复杂能力，用同一批任务和契约评测，不能只凭开发速度选型。</p>

<details data-knowledge-key="agent-react"><summary>（9）ReAct 为什么会发生目标漂移？上下文变长为何可能影响模型表现？</summary></details>
<p>ReAct 每轮依据历史和新观察选动作，可能把局部子任务当最终目标、受不可信观察引导，或在摘要/重试中遗漏原约束，因而出现目标漂移；这并非必然发生。长上下文还带来证据位置、干扰、截断和有损压缩问题，窗口容量不等于有效利用能力；Lost in the Middle 的特定实验也不能推出所有模型随长度单调退化。运行时独立保存目标与禁止项，计划和观察分区，按需读取证据，并检查动作、预算和最终环境结果；固定任务分别改变长度、位置和干扰来定位问题。</p>

<details data-binding-status="pending_semantic_verification"><summary>（10）OpenClaw 早期为何没有直接支持 MCP？Skill、CLI、MCP 的差异是什么？</summary><p>关联知识点待核实。</p></details>
<p>原文未给出 OpenClaw 早期实现的版本、时间点或设计者说明，无法核实其未直接支持 MCP 的历史原因。Skill、CLI 与 MCP 的通用差异可以另外学习，但不能据此反推项目当时的动机；本组保持待核实，不绑定知识点。</p>

<details data-knowledge-key="agent-permission-model"><summary>（11）给运营人员开发 Skill，调用后台接口时如何保证只能访问自己的数据？</summary></details>
<p>用户与租户身份必须来自已验证的登录会话或令牌，不能相信模型或 Skill 参数里自报的 userId。工具网关和拥有数据的后端都按主体、操作、资源与环境授权，逐对象检查归属、关系与字段范围，不能把拥有某个 scope 当成可以访问全部记录。配合短期最小权限凭据、跨用户/跨租户负例和审计，Skill 文本中的限制只作为说明，不能代替服务端执行。</p>

<details data-knowledge-key="agent-identity-auth"><summary>（12）用户如何完成首次登录授权？JWT 如何获取、传递与复用？</summary></details>
<p>首次使用通过官方登录/同意界面完成认证授权，客户端用安全授权码流程和 PKCE 换取访问令牌；密码与验证码不进入模型。JWT 是声明格式，ID token 与 API access token 的用途不同；受控运行时按用户、租户、客户端、issuer、audience 和 scope 隔离保存，在有效范围内取用并由适配器附加到 HTTPS 请求。到期按提供方协议刷新或重新授权，撤销时清理并处理会话与刷新凭据；MCP 与上游 API 应分别使用面向各自受众的令牌，禁止原样透传。</p>

<details data-knowledge-key="agent-identity-auth"><summary>（13）如何避免将密码等凭据输入模型？</summary></details>
<p>把登录和凭据使用移出模型：用户在受信任认证界面输入密码或验证码，运行时或安全 SDK 负责凭据存储、刷新和请求附加。模型只看到连接状态和获准能力，不接收完整 token、认证回调或可自由指定的凭据句柄；工具返回、异常、日志和 Trace 同样要脱敏。采用短期、窄 scope、受众限制与按用户隔离的凭据，并在撤销后阻止新调用，不能仅靠提示词要求模型保密。</p>

<details data-knowledge-key="agent-eval-framework"><summary>（14）Agent 发布新版本后成功率从 85% 跌至 60%，如何定位问题？</summary></details>
<p>先核实成功率的定义、分母、时间窗、样本量、任务切片和评分器是否一致，85% 与 60% 在此只是题设。控制影响并保存新旧版本、模型/Prompt/工具/配置/数据与预算证据，在同一环境和数据集上重复回放，按切片比较并定位首个明显差异的模型、工具、权限、超时或结果校验环节。区分环境故障、技术调用成功与任务真正完成，再把可复现失败加入回归集；回滚要检查状态兼容和外部副作用。</p>

<details data-knowledge-key="agent-trace-model"><summary>（15）应该在什么环节记录日志、保留 Trace？</summary></details>
<p>从请求入口建立 Run 与 Trace 关联，在模型调用、工具执行、外部依赖、重试、审批等待和结果校验等有独立耗时或失败责任的环节建立 Span。日志和事件记录版本、稳定错误类型、策略决定、预算消耗和经脱敏的证据引用，跨服务传播标准 Trace 上下文，并在结束/超时收口。技术调用成功与业务任务完成分开记录，禁止写入密码、完整 token 和未经控制的原始敏感输入，采样策略与版本也应可追溯。</p>

