### 快手 Agent 岗一面：CSS 能力边界与插入幂等

公司为快手，一面。作者自述投递岗位写 Agent，并在反问时获知工作涉及 Vue 前端和 Java 后端；这只反映该次交流，不能推广为全公司技术栈。具体正式岗位名、部门、面试日期与时长均未注明。

以下问题根据候选人公开自述选录，经历未获外部认证。原帖未提供完整现场答案；短答与例子均为编辑教学补充，不代表候选人实际作答、项目实现或企业标准答案。

按原帖四个明确问题及其他未公开小问题记录；控件、表结构与合并语义均未说明。

## 原始提问

<details data-binding-status="pending_semantic_verification">
<summary>（1）Vue拖动轴怎样动态显隐？</summary>
<p>关联知识点待核实。</p>
</details>

先澄清是滚动条、拖拽控件还是组件；Vue可用响应式状态配v-if（销毁/创建）或v-show（display切换），滚动条具体CSS/组件API需按真实需求；拖动事件应确认状态及可访问性。

<details data-knowledge-key="css-script-boundaries">
<summary>（2）CSS里面能写脚本吗？</summary>
</details>

<p>浏览器把 CSS 作为声明式样式语言解析，不把 JavaScript 语句当 CSS 规则执行。选择器、伪类和动画能表达一部分随状态变化的样式；请求接口、计算业务状态或任意事件处理通常交给 JavaScript。预处理器或脚本生成 CSS，也不等于 CSS 本身运行了脚本。</p>
<p>教学例子：鼠标悬停时改变颜色可用 CSS；点击按钮后查询业务数据，再决定显示什么内容，需要相应的脚本和应用逻辑。这个例子没有恢复原帖未给条件的“拖动轴”。</p>

知识导航：[CSS 与脚本执行的边界](../../../knowledge/html-css/css/css-script-boundaries.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（3）Java前后端交互时前端发来多个表，后端怎么合并成一个表？</summary>
<p>关联知识点待核实。</p>
</details>

先确认是多个表单/列表还是数据库表及连接键、字段冲突和重复规则。服务端校验 DTO 与权限，按明确映射做连接/合并，持久写用事务/约束；无共同键和语义不能直接合并。

<details data-knowledge-key="api-idempotency">
<summary>（4）Java新增数据库数据怎么做到幂等？</summary>
</details>

<p>先定义一次逻辑操作的稳定标识，在明确作用域内由数据库唯一约束或原子账本争取唯一执行权，并在同库事务中一起提交业务数据与处理结果。相同请求重试复用已有结果，不同内容复用同一键应冲突；先查询再无约束插入会有竞态，换成 Java 语言也不会自动消除。</p>
<p>教学例子：同一创建请求因响应丢失而重发，两次携带同一操作键；只有一个事务创建记录，另一个返回已保存结果。具体业务表结构原文未给，这里不假定存在某个字段。</p>

知识导航：[API 幂等键与重复请求处理](../../../knowledge/backend/api/api-idempotency.md)。

<details data-binding-status="pending_semantic_verification">
<summary>（5）其他小问题。</summary>
<p>关联知识点待核实。</p>
</details>

原文没有具体题面，不补。

## 其他环节

候选人反问部门业务及 Agent 技术栈；对方自述 Vue/Java，不能推广至全公司。

