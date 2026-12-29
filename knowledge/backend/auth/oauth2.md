![Authorization Code 加 PKCE 的时序。客户端先生成随机的 code_verifier，算出 code_challenge = BASE64URL(SHA256(verifier))，再生成 state（OIDC 还有 nonce）。① 浏览器带 challenge 和 state 跳到授权端点；② 用户登录并同意；③ 授权服务器重定向回 redirect_uri，带一次性的 code 和原样的 state，客户端核对 state 防 CSRF；④ 客户端用 code 加 verifier 请求 token 端点，机密客户端另行认证，服务器重新哈希 verifier 和之前的 challenge 比对，正确实施 S256 时单独截获 code 不足以兑换；⑤ 返回 access token（OIDC 另有 id_token，要核对 nonce）；⑥ 带 access token 调资源服务器，资源服务器校验签发者、受众、过期和 scope。BFF：token 留受控服务端，浏览器只拿 HttpOnly Secure 会话 Cookie、另做 CSRF](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/oauth2-authorization-code-pkce-flow-v3.dark.png)
*图：state 绑定回调，verifier 绑定这次授权与兑换；正确实施 S256 时，单独截获 code 不足以换 token。*

---

OAuth 2.0 是行业标准的授权框架（RFC 6749），解决的核心问题是：**第三方应用如何在不获取用户密码的前提下，代表用户访问其资源**。对于 AI Agent 工程师，OAuth2 是打通生态的关键——Agent 服务需要代表用户调用 GitHub API 提交代码、调用 Google Calendar 读取日程、或通过企业 SSO 访问内部系统，这些场景都依赖 OAuth2 授权链路。

## 核心角色

[RFC 6749](https://www.rfc-editor.org/rfc/rfc6749.html) 定义 resource owner、client、authorization server、resource server 以及授权/token 端点；OAuth 授予的是受限访问权，不直接规定用户身份认证。


| 角色 | 说明 | Agent 场景映射 |
|---|---|---|
| Resource Owner | 资源所有者，即用户 | 授权 Agent 访问其 GitHub 仓库的用户 |
| Client | 需要访问资源的第三方应用 | Agent 服务后端 |
| Authorization Server | 验证身份、颁发 Token 的服务 | GitHub / Google / 企业 IdP |
| Resource Server | 持有受保护数据的服务 | GitHub API / Google Drive API |

## 四种授权模式对比

| 模式 | 适用场景 | 是否有用户参与 | 安全性 | 备注 |
|---|---|---|---|---|
| Authorization Code | Web 应用、有后端的 SPA | 是 | 高 | 推荐，配合 PKCE 更安全 |
| Implicit | 已废弃（旧版 SPA） | 是 | 低 | RFC 9700 不再推荐 |
| Client Credentials | M2M、Agent 后台服务 | 否 | 高（需保护 secret） | Agent 无用户上下文时使用 |
| Resource Owner Password | 历史兼容方案 | 是 | 高风险（密码直接暴露给 Client） | RFC 9700 明确不得使用 |

## Authorization Code Flow 详解

授权码流程是最常用的模式，核心思路是将敏感的 `access_token` 换取过程移到后端完成，避免 token 暴露在浏览器 URL 历史中。

```mermaid
sequenceDiagram
    participant User
    participant Client as Client（Agent 前端/后端）
    participant AuthServer as Authorization Server
    participant ResourceServer as Resource Server（如 GitHub API）

    User->>Client: 点击"授权 Agent 访问 GitHub"
    Client->>AuthServer: 重定向到授权页<br/>（client_id, redirect_uri, scope, state, code_challenge）
    User->>AuthServer: 同意授权
    AuthServer->>Client: 重定向回 redirect_uri，携带 code + state（校验）
    Client->>AuthServer: POST /token<br/>（code + verifier，机密客户端另认证）
    AuthServer-->>Client: 返回 access_token（refresh_token 可选）及 expires_in
    Client->>ResourceServer: 请求数据（Authorization: Bearer access_token）
    ResourceServer-->>Client: 返回用户数据
```

**关键参数说明：**

- `state`：每次请求生成的随机字符串，回调时严格比对，防 CSRF 攻击
- `scope`：请求的权限范围，遵循最小权限原则
- `code`：一次性授权码，有效期应短（RFC 6749 建议最长 10 分钟），且只能使用一次
- `redirect_uri`：按注册 URI 精确匹配（原生应用 loopback 端口有规范例外），防止授权码送到非预期地址

## PKCE 扩展

PKCE（Proof Key for Code Exchange，RFC 7636）绑定此次授权请求和兑换请求。公共客户端不能把分发给用户的 client secret 当秘密；机密客户端仍应独立认证自身，PKCE 是另一项保护。PKCE 通过引入 `code_verifier`/`code_challenge` 配对，在正确实施 S256 和服务端验证的条件下，单独截获授权码不足以兑换。（参见 [RFC 9700: Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html)）

**流程：**
1. 客户端生成随机 `code_verifier`
2. 计算 `code_challenge = BASE64URL(SHA256(code_verifier))`
3. 授权请求携带 `code_challenge`（AuthServer 存储）
4. 换 token 时携带原始 `code_verifier`，AuthServer 验证哈希是否匹配

```ts
import crypto from 'crypto';

function generatePKCE(): { verifier: string; challenge: string } {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const challenge = crypto
    .createHash('sha256')
    .update(verifier)
    .digest('base64url');
  return { verifier, challenge };
}

function buildAuthorizationURL(params: {
  clientId: string;
  redirectUri: string;
  scope: string;
  state: string;
  codeChallenge: string;
}): string {
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', params.clientId);
  url.searchParams.set('redirect_uri', params.redirectUri);
  url.searchParams.set('scope', params.scope);
  url.searchParams.set('state', params.state);
  url.searchParams.set('code_challenge', params.codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  return url.toString();
}
```

## TypeScript 实现：授权码 + PKCE 的请求骨架

这是 Google 机密 Web 客户端的请求构造与兑换片段，不是完整登录实现。发起时在服务端登录事务与浏览器会话绑定随机 state、nonce、verifier、预期 issuer/redirect_uri 和短有效期；回调按一次性事务原子消费且核 state/issuer 后兑换，随后使用 OIDC 库验证 id_token（issuer、aud、受信算法/签名、有效期、nonce 等），失败关闭。凭据留在服务端，浏览器只得到会话标识；客户端不能自行提供 verifier、端点或身份。

```ts
import crypto from 'crypto';

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  id_token?: string;
}

// 1. 构建授权 URL
function buildAuthURL(clientId: string, redirectUri: string, state: string, challenge: string, nonce: string): string {
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  url.searchParams.set('code_challenge', challenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('access_type', 'offline'); // Google 特有：请求离线访问，不保证每次返回 refresh_token
  return url.toString();
}

// 2. 用 code 换取 token
async function exchangeCodeForToken(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string,
  verifier: string
): Promise<TokenResponse> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  });
  if (!response.ok) {
    throw new Error(`Token exchange failed: ${response.status}`);
  }
  return response.json();
}

// 3. 刷新 access_token
async function refreshAccessToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<TokenResponse> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  if (!response.ok) {
    throw new Error(`Token refresh failed: ${response.status}`);
  }
  return response.json();
}
```

## Agent 场景：Client Credentials 模式（M2M）

当 Agent 服务以自身身份调用第三方 API（无用户上下文），使用 Client Credentials Flow。典型场景：

- **Agent 后台任务**：定时抓取数据、批量处理，不依赖在线用户
- **微服务间调用**：Agent 编排服务调用工具服务，服务间互信鉴权
- **企业内部 API 集成**：Agent 调用企业 ERP/CRM，以服务账号身份访问

```ts
// 服务端配置经审核：同一发行者、客户端注册与保护资源，不能接受任意用户 URL。
type ClientConfig = {
  issuer: string; tokenEndpoint: string; clientId: string;
  clientSecret: string; scope: string; audience: string; resourceUrl: string;
};
const tokenCache = new Map<string, { token: string; expiresAt: number }>();

async function getM2MToken(config: ClientConfig): Promise<string> {
  const key = JSON.stringify([config.issuer, config.tokenEndpoint, config.clientId,
    config.scope, config.audience, config.resourceUrl]);
  const cached = tokenCache.get(key);
  if (cached && Date.now() < cached.expiresAt - 60_000) return cached.token;
  const response = await fetch(config.tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({grant_type: 'client_credentials',
      client_id: config.clientId, client_secret: config.clientSecret, scope: config.scope}),
    // 资源受众参数由供应商合同或受信 client 注册固定。
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Token request failed');
  const json = await response.json();
  if (typeof json.access_token !== 'string' || !json.access_token ||
      typeof json.token_type !== 'string' || json.token_type.toLowerCase() !== 'bearer' ||
      !Number.isFinite(json.expires_in) || json.expires_in <= 0) {
    throw new Error('Invalid token response');
  }
  tokenCache.set(key, { token: json.access_token,
    expiresAt: Date.now() + json.expires_in * 1000 });
  return json.access_token;
}

// 发行者和资源地址绑定于受信服务配置；不把任意 issuer token 发到 GitHub。
async function callApprovedResource(config: ClientConfig): Promise<unknown> {
  const token = await getM2MToken(config);
  const response = await fetch(config.resourceUrl, {
    headers: { Authorization: 'Bearer ' + token },
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Resource request failed');
  return response.json();
}
```

## OpenID Connect（OIDC）与 OAuth2 的关系

OAuth2 只解决**授权**问题（你有没有权限），不包含**认证**（你是谁）。OIDC（OpenID Connect）是构建在 OAuth2 之上的身份层扩展（增加了 `id_token`），专门解决认证问题。

| 对比维度 | OAuth 2.0 | OIDC |
|---|---|---|
| 解决问题 | 授权（Authorization） | 认证（Authentication）|
| 核心产物 | access_token | id_token（JWT）+ access_token |
| 用户信息获取 | 协议不规定身份端点，依提供商合同 | 验证 id_token 后获得 issuer+sub，可按需调用 UserInfo |
| 触发方式 | 任意 scope | scope 包含 `openid` |

OIDC 的 id_token 是 JWT。sub 在发行者范围内标识主体；email/name 不一定返回，不应当作稳定唯一键。必须按照受信配置验证 issuer、audience、有效期、签名及算法、nonce（若请求中发送）等，而不是解码即信任。

```
# 触发 OIDC：scope 加 openid
scope=openid profile email
```

对于 Agent 服务，OIDC 意味着在完成 OAuth2 授权后，同时获得用户身份信息，可用于：将已按提供商合同验证身份的账号与 Agent 平台账号绑定、记录 Agent 操作的用户归属、多租户场景下的数据隔离。

## 常见误区

**误区 1：OAuth2 = 登录认证**
OAuth2 本质是授权协议，不是认证协议。普通 GitHub OAuth App 登录通常使用 OAuth token 调其用户身份接口，不直接称为 OIDC；支持 OIDC 的提供商应验证 ID Token。混淆两者会导致错误地用 `access_token` 验证用户身份——攻击者可以把 A 应用的 `access_token` 拿到 B 应用冒充用户。

**误区 2：access_token 存在 localStorage**
localStorage 无法阻止 XSS 攻击读取，BFF 优先在受控服务端持有 access/refresh token，浏览器只保有 HttpOnly、Secure、适当 SameSite 的不透明会话 Cookie，并另做 CSRF 防护。公共客户端按平台合同管理 token；内存也不能隔绝仍在运行的 XSS。

**误区 3：忽略 state 参数校验**
采用 state 防 CSRF 的实现必须维护不可预测、短时、与发起会话绑定的一次性值并核对回调。RFC 9700 也讨论确认 PKCE 支持等条件下的绑定措施，不能默认为任意实现可省略 CSRF 防护。

**误区 4：Public Client 不用 PKCE**
SPA 和移动 App 的代码可被逆向，`client_secret` 无法保密，公共客户端应采用授权码 + PKCE；机密客户端也应采用 PKCE 并独立认证自身。仍在 2024 年后使用无 PKCE 的 Implicit Flow 是严重的安全问题。

## 最佳实践

- **Token 存储**：BFF 服务端保管 token，客户端只用会话 Cookie 与 CSRF 防护；不把长期凭据放 localStorage
- **最小 scope**：只申请业务必需的权限，scope 越小，泄露影响面越小
- **Token 轮换**：刷新按提供商合同；若返回新 refresh_token，应安全原子替换，旧值按轮换合同失效。公共客户端按 RFC 9700 采用轮换或 sender-constrained refresh token
- **M2M Token 缓存**：Client Credentials 换来的 token 应缓存至接近过期，避免每次请求都重新获取造成性能损耗
- **redirect_uri 精确匹配**：注册时填写精确 URI，不使用通配符（规范允许原生应用 loopback 端口例外），防止 open redirect 攻击

## 面试要点

**Q：Authorization Code Flow 为什么不直接返回 token，而要先返回 code？**
授权码通过前端 URL 传递，可能被浏览器历史、日志、Referer header 记录。code 只是一次性的临时凭证，真正的 token 通过后端对后端的 POST 请求换取，不会出现在 URL 中。

**Q：OAuth2 和 OIDC 的本质区别？**
OAuth2 是授权框架（你有没有权限访问某资源），OIDC 是认证协议（你是谁）。OIDC 在 OAuth2 基础上增加 `id_token` 和标准的用户信息端点，scope 中加 `openid` 即触发 OIDC。

**Q：PKCE 解决什么问题？**
防止授权码拦截攻击（Authorization Code Interception Attack）。正确实施 S256、授权服务器校验 verifier 时，攻击者单独截获 `code` 而未获得对应的 `code_verifier`，不足以兑换 token。

**Q：Agent 服务应该用哪种 OAuth2 流程？**
- 代表用户操作（如帮用户提 PR）：Authorization Code + PKCE，仅在获准且实际签发时安全保存 refresh_token，按有效期、撤权及提供商合同刷新
- Agent 自身调用 API（无用户上下文）：Client Credentials Flow，token 缓存复用

**Q：refresh_token 如何安全存储？**
服务端存数据库（加密存储），通过 HttpOnly Secure Cookie 下发 session 标识，绝不直接将 refresh_token 返回给前端 JavaScript 环境。

## 练一练

### 高频考点题 1：state 参数

OAuth 授权请求里的 `state` 参数主要防什么？

- A. 防止授权码过期
- B. 防止用户重复点击授权按钮
- C. 防止 access_token 泄露到日志
- D. 防 CSRF

**答案：D。** 每次生成随机字符串，回调时严格比对，不一致就拒绝。

### 高频考点题 2：PKCE

PKCE 主要解决什么问题？

- A. 公共客户端存不住密钥时，防授权码被截获滥用
- B. 让 access_token 的有效期变得更长
- C. 让服务端不再需要验证 redirect_uri
- D. 让用户可以不登录就直接完成授权

**答案：A。** 客户端用 code_verifier 生成 code_challenge，换 token 时出示 verifier，截获授权码的人换不了。

### 高频考点题 3：redirect_uri

为什么 `redirect_uri` 必须与注册时一致？

- A. 防止授权码被劫持到恶意地址
- B. 为了让回调页面加载更快
- C. 因为浏览器只允许跳转到注册过的地址
- D. 为了统计每个回调地址的访问量

**答案：A。** 授权码一次性、有效期短；错误 redirect_uri 会扩大泄露风险，即使 PKCE 仍应严格验证。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent 实习：模型选择与可信通信](../../../interview/bytedance/base/bytedance-base-54.md)
<!-- interview-source-history:end -->

## 参考资料

- [RFC 6749: The OAuth 2.0 Authorization Framework](https://www.rfc-editor.org/rfc/rfc6749.html)
- [RFC 9700: Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/rfc/rfc9700.html)

- [RFC 7636：PKCE](https://www.rfc-editor.org/rfc/rfc7636.html)
- [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html)
