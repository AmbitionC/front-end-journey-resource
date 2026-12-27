## 面试记录与题序

2026 年 4 月 29 日，淘工厂暑期实习二面，约 45 分钟。记录分三节，节内没有题号。页面第 1 至 4 题讲项目与数据迁移，第 5 至 13 题讲 AI Coding、工作流和 Agent，第 14 至 19 题讲授权与故障排查。短答为编辑整理，个人实践按实际经历说明。

## 项目与数据迁移（约 5 分钟）

<details data-binding-status="pending_semantic_verification">
<summary>（1）短链项目的技术亮点是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>拿短码生成举例，两个长链接如果碰巧生成同一个短码，写入时得靠唯一约束发现冲突，再换码重试，还要有重试上限。讲自己的项目时，我会说明哪一步是我做的，再拿实际冲突率和写入延迟解释取舍。</p>

<details data-knowledge-key="database-migration">
<summary>（2）已有十亿级存量数据，如何不停机迁移到新表？</summary>
</details>
<p>第一步是让新旧结构兼容，确定一致性快照和对应的变更日志位点。老数据限速分批回填，同时保留这个位点以后的增量，目标端按版本幂等写入。追平并对账后先切少量读流量，再明确切写时点和回退办法。</p>

<details data-knowledge-key="database-migration">
<summary>（3）主键不连续，还有大范围空洞，怎么高效扫描？</summary>
</details>
<p>如果主键稳定且有索引，我会按主键升序取一批，下次从大于本批最后一个实际主键的位置继续，空洞由索引跳过。目标批次提交后再存游标，重放时要能去重。扫描上界只能限定这批历史数据，期间的插入、修改和删除另靠变更日志捕获。具体可用 WHERE id &gt; last_id AND id &lt;= high_id ORDER BY id LIMIT batch_size；非唯一排序字段要再带唯一键作复合游标，避免深 OFFSET 和漏扫并列值。</p>

<details data-knowledge-key="database-migration">
<summary>（4）如何保证迁移不丢数据，让业务无感知？</summary>
</details>
<p>最怕快照和增量日志之间有缺口，或者旧数据把新结果盖回去。目标提交后才确认位点，删除也要保留版本，防止旧数据回填时复活。切流前分段比对内容和业务汇总，切流时盯错误率和尾延迟。新表开始接写后，旧表没反向追平就不能直接切回。</p>

## AI Coding、Workflow 与 Agent（约 21 分钟）

<details data-binding-status="pending_semantic_verification">
<summary>（5）日常用什么 Coding Agent？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先说自己确实常用的工具，再举一次具体任务，讲它能看到哪些文件、能改哪些内容、我怎么检查结果。只试用过的工具会单独说明。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（6）自己写过哪些 Skill？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会挑一个自己写过的例子，说明什么需求会触发它、复用了哪些步骤、最后怎么验收。如果只是配置或改过现成的 Skill，就说清自己改了哪一段。</p>

<details data-knowledge-key="agent-skill-design">
<summary>（7）为什么把 PDF 解析封装成 Skill，而不直接用 Tool？</summary>
</details>
<p>固定格式的文件只要提取文字，直接调用解析工具就够了。要先分辨扫描件和文本页，再按情况做 OCR、核对表格并保留页码，我会把这套步骤写成 Skill，让它按需调用工具。封装流程本身不会提高识别精度。还要用原页和字段完整性验收；Skill 不会自动授予文件访问权限。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（8）商品审核要分标题、图片、SKU 等多个阶段，如何快速上线，又支持配置扩展？</summary>
</details>
<p>可以先固定接收、分项审核、汇总和复核这条流程，互不依赖的检查并行跑。把已注册的节点、依赖、规则版本和阈值做成可校验的配置。遇到证据冲突就转人工，提交结果用幂等键，超时先查有没有提交成功。配置还需约束节点超时、重试次数和失败出口；模型提供结构化判断及证据，由确定性业务规则决定是否放行。</p>

<details data-knowledge-key="agent-deterministic-workflow">
<summary>（9）低代码工作流和代码编排怎么选？</summary>
</details>
<p>先看标准节点能覆盖多少需求、谁经常改规则。节点够用，平台又能做权限控制、版本回退和审计，就可以用低代码。复杂的状态恢复可以写成代码服务，再由工作流调用，用同一批任务比较两种方案的耗时和维护成本。</p>

<details data-knowledge-key="agent-react">
<summary>（10）ReAct 为什么会发生目标漂移？</summary>
</details>
<p>每轮都会根据新观察选下一步，模型可能跟着局部线索走，把一个子任务当成最终目标。例如原本只查政策，后来却一直比较商品。我会单独保存目标和禁止项，每次行动前检查它是否还在原范围内。</p>

<details data-knowledge-key="agent-react">
<summary>（11）上下文变长为什么可能影响模型表现？</summary>
</details>
<p>关键限制可能被相似但无关的内容淹没，也可能在截断或摘要时丢掉。我会固定任务和答案，分别变动上下文长度、关键证据位置和干扰量，比较错误率。不能只凭窗口更长就断言效果一定变差。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（12）OpenClaw 早期为什么没有直接支持 MCP？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会先确认“早期”指哪个版本，以及“直接支持”是指内置接入还是通过适配器使用。缺少当时的版本说明和设计记录，我没法确认这个前提，也不能替维护者判断原因。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（13）Skill、CLI 和 MCP 有什么差异？</summary>
<p>关联知识点待核实。</p>
</details>
<p>Skill 说明任务怎么做，CLI 让程序或人通过命令行调用具体功能，MCP 约定应用如何发现和使用外部能力。比如同一个查库存步骤，Skill 可以指导何时查，执行时可以跑命令，也可以调用 MCP 服务提供的工具。两种入口都要检查权限。</p>

## 工具鉴权与故障排查（约 12 分钟）

<details data-knowledge-key="agent-permission-model">
<summary>（14）给运营人员开发 Skill，调用后台接口时怎么保证只能访问自己的数据？</summary>
</details>
<p>后端要从已验证的会话拿用户和租户身份，按这个身份限制查询范围，再逐个对象核对归属与操作权限。即使模型传了别人的用户 ID，也不能拿它替换登录身份。验收时我会试同租户不同用户和跨租户两条拒绝路径。除了对象归属，还要限制可访问的字段范围；具有某个接口 scope 不等于能读该接口的全部记录。</p>

<details data-knowledge-key="agent-identity-auth">
<summary>（15）用户第一次使用时怎么登录授权？</summary>
</details>
<p>以 OAuth 授权码流程为例，用户在官方页面登录，确认要授予的权限。客户端把回调和本次请求核对起来，用授权码和 PKCE 校验值换取令牌，凭据交给受控服务保管。用户拒绝时就停在未授权状态。</p>

<details data-knowledge-key="agent-identity-auth">
<summary>（16）JWT 怎么获取、传递和复用？</summary>
</details>
<p>JWT 是一种格式。如果授权服务签发的是 JWT 格式的 Bearer 访问令牌，就由后端通过 HTTPS 在请求头里带给目标 API，不能拿登录用的 ID 令牌代替。API 端按受信任签发方的密钥和允许的算法验签，再核签发者、受众、用户、租户、权限和有效期；过期按协议刷新，撤销后停止使用。MCP 服务和上游 API 应分别使用面向各自 audience 的令牌，不原样转发给另一受众。</p>

<details data-knowledge-key="agent-identity-auth">
<summary>（17）怎么避免把密码等凭据输入模型？</summary>
</details>
<p>密码和验证码只交给受信任的登录界面。工具适配器根据已验证的会话取出凭据并附到请求上，模型只看到连接状态和允许的操作。工具回包、报错、日志和 Trace 也要过滤凭据，避免从别的入口带回对话。</p>

<details data-knowledge-key="agent-eval-framework">
<summary>（18）Agent 发新版后，成功率从 85% 跌到 60%，怎么排查？</summary>
</details>
<p>从 85% 到 60% 下降了 25 个百分点，先核实成功定义、分母、样本构成和评分器是否一致。确认有影响就暂停放量，保留版本和运行记录。用同一批任务重复回放新旧版本，找出模型输入、输出、工具结果或最终状态最早在哪里分叉，再逐项换回可疑改动验证。</p>

<details data-knowledge-key="agent-trace-model">
<summary>（19）应该在哪些环节记日志、保留 Trace？</summary>
</details>
<p>我会从请求入口串起同一次运行，把模型调用、检索、工具、外部服务、重试和结果校验分别记成有起止时间的步骤。日志保留版本、错误类型和脱敏后的证据引用，结束时分开记调用是否成功、业务目标是否完成。密码和完整令牌不进日志。跨服务还应传播标准 Trace Context，用 Trace ID 和 Span ID 串联；记录审批等待与预算，并在超时或取消时结束 Span。</p>
