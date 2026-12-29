Web 攻击的共同根因，是不可信数据跨过边界后被某个解释器当成代码、路径、查询结构或授权意图。安全设计应先画数据流和信任边界，再把控制放在正确的解释器入口。

![Web 安全按最终解释器分边界。不可信输入进入四种 sink，各有对应防线：进入 HTML 输出会造成 XSS，防线是按上下文编码，优先用 textContent，富文本用持续维护的 sanitizer；进入 SQL 查询会造成 SQL 注入，防线是参数化查询，表名和排序字段这类不能参数化的走固定 allowlist；状态变更请求会被 CSRF 利用浏览器自动带 Cookie 跨站发出，防线是验证请求意图：CSRF token、SameSite Cookie、校验 Origin；注入的脚本被执行时，CSP 只允许带正确 nonce 或 hash 的脚本运行，是纵深防御。CSP 只是最后一道，不能替代编码和 CSRF 校验；XSS 还能以同源脚本身份绕过 CSRF token](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/web-security-xss-csrf-csp-boundaries-v2.dark.png)
*图：XSS 控制输出上下文，CSRF 验证请求意图；CSP 位于脚本执行层作为纵深防线，不能替代前两者。*

---

## 先识别最终解释器

同一个字符串进入 HTML text、attribute、URL、JavaScript、CSS、SQL 或 shell，所需防御完全不同。安全审查至少记录：数据来源、解码/规范化步骤、最终 sink、执行身份与失败影响。

SQL 注入通过输入改变查询结构；参数化查询把 SQL 与参数分离。动态表名、排序字段等不能作为普通参数时，使用固定映射 allowlist。数据库账号再采用最小权限，避免一次注入直接拥有管理能力。

命令执行尽量使用不经过 shell 的参数数组 API。路径访问先解析到规范路径，再验证结果仍位于允许根目录内，并考虑符号链接与检查后路径被替换的竞争；有敌手可写目录时，应通过受限目录句柄、拒绝跟随越界链接等真实执行层合同约束文件打开，而非仅作一次字符串检查；只删除字符串里的 `../` 会被编码与组合路径绕过。

## XSS：按上下文编码

[OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)区分不同输出上下文、安全 sink 与 sanitization。模板默认转义通常保护 HTML 文本，但不自动让数据安全进入 `innerHTML`、事件属性、`javascript:` URL 或拼接脚本。

优先使用 `textContent`、仅用于安全属性的 setter 等 DOM API；href/src 等 URL 属性仍须验证协议及目标，事件属性不视为安全 sink。确实要接收富文本时，使用持续维护的 sanitizer，限制元素、属性和 URL scheme，并在服务端保存前与客户端显示前明确同一策略。

```javascript
// 安全地把用户输入当文本，而不是 HTML。
output.textContent = userInput;
```

框架的 escape hatch（例如 raw HTML）应封装在少数审计组件中，而不是分散在业务代码。

## CSRF：验证请求来自用户意图

CSRF 利用浏览器自动携带 Cookie 等凭据，让受害者跨站发出状态变更请求。[OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)建议组合使用：

- SameSite Cookie；
- 与会话绑定、不可预测的 CSRF token；
- Origin/Referer 校验；
- 自定义请求头与正确的 CORS 策略；
- 不用 GET 执行状态变更。

XSS 往往能以同源脚本身份绕过页面内的 CSRF 交互，因此不能用“已经有 CSRF token”降低 XSS 修复优先级。

## 同源、CORS 与请求意图分别检查

[HTML 标准的 origin 定义](https://html.spec.whatwg.org/multipage/browsers.html#concept-origin)区分 tuple 与 opaque origin；常见 HTTP(S) 同源比较 scheme、host 与 port。同站不必同源，也不能用字符串后缀代替来源判断。[浏览器同源策略](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#cross-origin_network_access)主要限制跨源读取与对象访问，某些跨源表单提交仍可发出；“跨源”不等于请求一定被阻止。

CORS 规定浏览器允许哪些跨源访问，不替代用户授权或请求意图检查。[OWASP CSRF 防御](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#employing-custom-request-headers-for-ajaxapi)说明严格来源允许清单、自定义头和预检可构成一种防御方案，但接受简单请求或允许不受控子域会改变前提。应结合上面的会话、token、来源与 SameSite 合同选择方案，不能只凭“已配置 CORS”宣布免疫 CSRF。

口述时可说：“同源策略限制浏览器跨源访问，CORS 声明允许的跨源范围，CSRF 防御验证状态变更是否符合用户意图。跨源表单可能发出，所以不能靠禁止读响应来证明不会发生副作用。”

以下是教学模拟追问：

- **攻击页面读不到响应，还可能让业务写入吗？** 可能；服务端须验证状态变更请求本身，不能只保护响应读取。
- **只允许某域的自定义头后，还能放开所有子域吗？** 不能随意放开；不受控子域可能破坏来源假设，预检和授权需按真实允许清单检验。

## CSP 是纵深防御

[Content Security Policy Level 3](https://www.w3.org/TR/CSP3/)定义 source list、nonce/hash 与脚本执行模型。以 nonce/hash 为核心的严格 CSP 可约束初始脚本；启用 strict-dynamic 时可能授权受信脚本动态加载的后续脚本，具体执行按策略与浏览器支持，并通过 report-only/报告端点发现违规。

CSP 不能替代上下文编码和 sanitization。宽泛的 `unsafe-inline`、可控第三方源、把 nonce 泄漏到可注入模板，都会削弱效果。迁移时先用 Report-Only 收集真实依赖，再逐步去掉内联脚本和过宽来源。

## 其他常见边界

### SSRF

服务端根据用户 URL 发请求时，攻击者可能访问 metadata、内网管理接口或本机服务。控制包括目标 allowlist、解析后检查 IP、重定向每跳重验、禁止非预期 scheme、网络出口策略与响应大小/超时限制。只检查字符串前缀无法覆盖 DNS 重绑定和多种地址写法。

### 文件上传

扩展名和客户端 Content-Type 都不可信。服务端限制大小与数量、验证真实格式、随机化存储名、放在不可执行域/对象存储，并对需要公开的内容做病毒或内容扫描。图片重编码能减少部分隐藏载荷，但不是通用安全证明。

### 开放重定向与头部注入

重定向目标使用站内路径或固定 allowlist，不能直接回显完整 URL。响应头值拒绝 CR/LF，并使用框架提供的 header API；日志同样要处理换行和敏感字段，避免伪造日志行或泄漏 token。

## 防御与验证矩阵

| 风险 | 主要控制 | 验证 |
| --- | --- | --- |
| XSS | 上下文编码、安全 sink、富文本清洗 | 注入 corpus + 浏览器测试 |
| CSRF | SameSite、token、Origin 校验 | 跨站表单/请求用例 |
| SQL 注入 | 参数化、标识符 allowlist、最小权限 | 数据访问层测试与 SAST |
| 路径遍历 | 规范化后验证根目录 | 编码变体、绝对路径、符号链接 |
| SSRF | 目标策略、解析后 IP、出口控制 | 重定向、内网地址、DNS 变化 |

安全测试覆盖多层编码、重复参数、大小写、Unicode、重定向链和错误路径。日志保留 request ID、规则命中和最小必要上下文，不复制 secret 或完整恶意载荷到多个系统。

## 练一练

### 高频考点题 1：防 SQL 注入

防止 SQL 注入最根本的做法是？

- A. 参数化查询
- B. 过滤掉所有单引号
- C. 限制输入长度
- D. 前端对输入做格式校验

**答案：A。** 参数化查询让输入无法改变查询结构；动态表名、排序字段等不能作参数的，用白名单映射。

### 高频考点题 2：CSRF 利用了什么

CSRF 攻击主要利用的是？

- A. 浏览器自动携带 Cookie
- B. 服务器端 SQL 语句拼接
- C. DNS 缓存污染
- D. 用户密码太简单

**答案：A。** 防御手段有 SameSite Cookie、会话绑定的 CSRF token、Origin 校验，以及不用 GET 执行状态变更。

### 高频考点题 3：有 CSRF token 还要修 XSS 吗

站点已经有 CSRF token，XSS 漏洞的修复优先级可以降低吗？

- A. 可以，CSRF token 能挡住所有类型的攻击
- B. 可以，XSS 只影响样式
- C. 不可以，XSS 能绕过 token
- D. 不可以，但只因为影响 SEO

**答案：C。** 同源脚本可以读取页面里的 token 并代表用户发请求；XSS 要按输出上下文编码来修。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯职能线 AI 全栈一面：容量、安全、Worker 与限流](../../../interview/tencent/ai/tencent-ai-14.md)
- [字节全栈实习：Session、权限与前端基础](../../../interview/bytedance/base/bytedance-base-46.md)
- [字节前端全栈实习一面：渲染、Worker 与认证](../../../interview/bytedance/base/bytedance-base-38.md)
<!-- interview-source-history:end -->

## 参考资料

- [OWASP Cross Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP Cross-Site Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [Content Security Policy Level 3](https://www.w3.org/TR/CSP3/)
- [WHATWG HTML：Origins](https://html.spec.whatwg.org/multipage/browsers.html#concept-origin)（滚动文档，2026-10-20 北京时间核验）
- [MDN：同源策略与跨源网络访问](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#cross-origin_network_access)（滚动文档，2026-10-20 北京时间核验）
