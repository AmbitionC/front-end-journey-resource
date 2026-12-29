![密码存储和校验流程。注册时：明文密码加上每个用户唯一的随机盐，送进慢哈希函数 Argon2id 或 bcrypt，胡椒来自独立的密钥库，不和数据库放在一起；存下来的是包含算法、参数、盐和哈希值的一串字符。登录时从右往左：先取出这个用户的盐和参数，用同样参数对输入的密码重算，再做常量时间比较；通过后如果参数已经过时，就用新参数重新哈希。哈希不是加密，不可逆，没有解密这一步；MD5 和 SHA-256 太快，离线猜测成本过低，不适合存密码](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/password-hash-salt-pepper-verification-v3.dark.png)
*图：注册时密码加唯一盐送进慢哈希，胡椒单独存放；登录时取出盐和参数重算，常量时间比较，参数过时就顺手重哈希。*

---

密码存储是应用安全的第一道防线，也是最容易被低估的一道。数据库一旦泄露，错误的存储方式会导致用户密码被批量破解；而采用独立随机 salt 和合理成本的密码哈希能显著提高离线猜测成本；弱密码仍可能被猜到。对于 AI Agent 平台而言，数据库中不仅存有用户密码，还存有大量 API Key 和第三方凭证，密码哈希策略的重要性更是倍增。

## 哈希 vs 加密：本质区别

很多人混淆了这两个概念：

- **加密（Encryption）**：双向操作，有密钥则可解密还原原文。适合需要取回原文的场景（如存储 API Key 供后续请求使用）。
- **哈希（Hashing）**：单向操作，不存在解密步骤；密码低熵时仍可能通过猜测输入并验证找到原文。适合存储密码——系统根本不需要知道用户的原始密码，只需验证用户输入是否匹配。

密码应当哈希而非加密。如果你加密存储密码，密钥一旦泄露，所有密码即刻暴露；而哈希后的密码，即便数据库被拖走，攻击者也只能逐个暴力猜测。

## 为什么 MD5 / SHA-1 不能用于密码存储

MD5、SHA-1、SHA-256 是通用哈希算法，设计目标是**快速**——这恰恰是密码存储的致命缺陷。

**彩虹表攻击（Rainbow Table）**：攻击者预先计算数十亿常见密码的哈希值，构建查找表。一旦有了哈希值，查表瞬间还原原文。加盐（salt）虽然能抵御预计算彩虹表，但并未解决根本问题。

通用快速哈希允许大量离线猜测；随机盐能阻断跨账户共享预计算，但不会让单次猜测变慢。具体吞吐量依硬件、实现、算法而变，不能用某个 GPU 数字承诺破解时间。

**碰撞漏洞**：MD5 和 SHA-1 已被证明存在碰撞（collision）——两个不同输入能产生相同哈希值，这在密码验证场景下会导致额外的安全隐患。

> 目前没有公开实用的 SHA-256 碰撞攻击，但因为速度太快，同样不适合密码存储。"加了 salt 用 SHA-256" 是一个极其常见的误区。

## bcrypt：慢哈希的经典实现

bcrypt 由 Niels Provos 和 David Mazières 于 1999 年设计，至今仍是最广泛使用的密码哈希算法。其核心设计哲学是 **slowness by design（故意变慢）**。

**关键机制：**

1. **内置 salt**：每次哈希自动生成 128 位随机 salt，嵌入结果字符串，无需单独存储。
2. **cost factor（工作因子）**：控制哈希迭代次数。每增加 1，计算时间翻倍。同一设备上 cost 每增 1 通常计算量约翻倍；实际延迟按设备及并发实测。
3. **固定输出长度**：始终输出 60 字符的字符串，便于数据库字段设计。

```typescript
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12; // 示例成本；部署时实际压测，避免资源耗尽

// 注册时：对明文密码进行哈希
export async function hashPassword(plaintext: string): Promise<string> {
  if (Buffer.byteLength(plaintext, 'utf8') > 72) throw new Error('Use an Argon2id password flow');
  return bcrypt.hash(plaintext, SALT_ROUNDS);
}

// 登录时：验证密码（bcrypt.compare 自动从哈希串中提取 salt）
export async function verifyPassword(
  plaintext: string,
  hashed: string
): Promise<boolean> {
  if (Buffer.byteLength(plaintext, 'utf8') > 72) return false;
  return bcrypt.compare(plaintext, hashed);
}
```

bcrypt 输出示例：
```
$2b$12$LKHd3.RcKA.eNy9MRb2sVeZFd9PaVV4DX4W.QkgWbKBFElXZBU9m2
 ↑   ↑  ←——————— 22字符 salt ————————→←——— 31字符 hash ———→
版本  cost
```

**注意**：bcrypt 的密码输入最多处理前 72 字节（UTF-8 字节，不是字符），不能静默接受截断。新系统首选 Argon2id；旧 bcrypt 系统需要显式拒绝超限并引导迁移，使用原先版本验证后再按新算法重哈希。不要简单把无密钥 SHA-256 作为预哈希，因为快哈希泄露可能降低保护；若有兼容性要求，按 OWASP 的 vetted 带独立 pepper 预哈希方案制定版本化迁移。

## Argon2：现代首选

[OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) 优先建议 Argon2id，并要求为每个密码使用唯一 salt、按部署能力设置工作因子；pepper 应与密码数据库分离保存。


Argon2 是 2015 年密码哈希大赛（Password Hashing Competition，PHC）的冠军算法，专为对抗 GPU 和 ASIC 硬件破解而设计。

**三种变体：**
- `Argon2d`：抗 GPU 最强，但有侧信道风险，适合无交互场景
- `Argon2i`：抗侧信道，适合密码哈希
- `Argon2id`：两者结合，**PHC 官方推荐用于密码存储**

**可配置的三个维度：**

| 参数 | 含义 | OWASP 最低推荐值 |
|------|------|-----------------|
| `memoryCost` | 内存用量（KiB） | 19 MiB（19456） |
| `timeCost` | 迭代次数 | 2 |
| `parallelism` | 并行度 | 1 |

```typescript
import argon2 from 'argon2';

export async function hashPassword(plaintext: string): Promise<string> {
  return argon2.hash(plaintext, {
    type: argon2.argon2id,
    memoryCost: 65536, // 64 MiB 示例高于最低建议，须按并发资源压测
    timeCost: 3,
    parallelism: 4,
  });
}

export async function verifyPassword(
  hashed: string,
  plaintext: string
): Promise<boolean> {
  return argon2.verify(hashed, plaintext);
}
```

Argon2 的内存硬度（memory-hardness）是核心优势：破解每个哈希都需要大量内存，增加 GPU 并行猜测的内存和带宽成本，而 bcrypt 在这方面相对较弱。

## 算法对比

| 算法 | 速度 | 内存硬度 | 抗 GPU | 适用场景 | 推荐度 |
|------|------|----------|--------|---------|--------|
| MD5 | 极快 | 无 | 极差 | 数据校验（非密码） | 禁止用于密码 |
| SHA-256 | 很快 | 无 | 差 | 数字签名、HMAC | 禁止用于密码 |
| bcrypt | 慢（可调） | 低 | 中等 | 密码存储 | 可用，老项目稳妥选择 |
| scrypt | 慢（可调） | 中等 | 较好 | 密码存储 | 较好，Node 内置 |
| Argon2id | 慢（可调） | 高 | 最强 | 密码存储、密钥派生 | 新项目首选 |

## 注册与登录流程

[NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html) 对密码验证、受阻密码列表、速率限制和存储提出要求；验证系统不应依赖“复杂度规则”替代泄露密码检查。


```mermaid
flowchart TD
    subgraph 注册流程
        A[用户提交密码] --> B{基础校验\n长度/策略}
        B -->|不合格| C[返回错误提示]
        B -->|合格| D[泄露/常用密码阻断]
        D --> E[Argon2id / bcrypt 哈希\n自动生成 salt]
        E --> F[存入数据库\n仅存 hashedPassword]
        F --> G[注册成功]
    end

    subgraph 登录流程
        H[用户提交密码] --> I[查询数据库\n根据用户名/邮箱]
        I --> J{用户是否存在}
        J -->|不存在| K[执行假哈希比对\n防止时序攻击/用户枚举]
        J -->|存在| L[verify 哈希比对]
        K --> M[返回统一错误\n用户名或密码错误]
        L -->|不匹配| M
        L -->|匹配| N[登录成功\n颁发 Token]
    end
```

**时序攻击防护（Timing Attack）**：登录时用户存在与否都执行同成本级哈希比对以减轻枚举，但数据库、缓存与算法版本仍可能导致差异；还要统一错误和限速。否则"用户不存在"会比"密码错误"响应更快，攻击者可借此枚举有效用户名。

```typescript
// 防用户枚举的登录实现
const DUMMY_HASH = '$2b$12$LKHd3.RcKA.eNy9MRb2sVeZFd9PaVV4DX4W.QkgWbKBFElXZBU9m2';

async function login(email: string, password: string) {
  const user = await db.user.findUnique({ where: { email } });

  // 无论用户是否存在，都执行 compare，耗时保持一致
  const isValid = user
    ? await bcrypt.compare(password, user.password)
    : await bcrypt.compare(password, DUMMY_HASH);

  if (!user || !isValid) {
    throw new Error('用户名或密码错误');
  }
  return { id: user.id }; // 不暴露 password hash，随后由会话层颁发凭据
}
```

## API Key 存储最佳实践

Agent 平台不仅存储用户密码，还存储用户配置的第三方 API Key（如 OpenAI Key、数据库凭证等）。这类凭证有两种策略：

**策略 A：需要原文取回（如代理请求时直接使用）**
- 使用**对称加密**（AES-256-GCM），密钥存于环境变量或 KMS，不进数据库
- 数据库只存密文，应用层解密后使用

**策略 B：仅需验证（如用户自己粘贴 Key 验证所有权）**
- 只针对无需取回且高熵随机生成的 token，可保存校验摘要或 HMAC，列表仅展示前缀。用户密码、低熵或无法确认熵的凭据不适用快速无密钥摘要。
- 格式：`sk-proj-xxxx...` → 数据库存 `SHA-256(key)` + 前缀 `sk-proj-xxxx`

```typescript
import crypto from 'crypto';

interface StoredApiKey {
  prefix: string;      // 展示给用户：'sk-proj-Ab3x'
  hashedKey: string;   // 存数据库：SHA-256 哈希
  createdAt: Date;
}

export function storeApiKey(rawKey: string): StoredApiKey {
  const prefix = rawKey.slice(0, 12); // 保留前缀用于展示
  const hashedKey = crypto.createHash('sha256').update(rawKey).digest('hex');
  return { prefix, hashedKey, createdAt: new Date() };
}

export function verifyApiKey(rawKey: string, stored: StoredApiKey): boolean {
  const hash = crypto.createHash('sha256').update(rawKey).digest('hex');
  // 使用 timingSafeEqual 防止时序攻击
  if (!/^[0-9a-f]{64}$/.test(stored.hashedKey)) return false;
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(stored.hashedKey, 'hex'));
}
```

API Key 列表展示效果：
```
sk-proj-Ab3x...（创建于 2024-01-15）
sk-ant-Kd9m...（创建于 2024-03-22）
```

原始 Key 在创建时一次性展示给用户，之后系统永不存储原文。

## 常见误区与最佳实践

**误区 1：加了 salt 用 SHA-256 就安全了**

Salt 解决了彩虹表攻击，但没有解决暴力破解。SHA-256 太快，GPU 每秒仍可尝试数十亿次。**必须使用慢哈希算法**，salt 只是其中一个要素。

**误区 2：cost factor 设太低**

bcrypt `cost=10` 对低配服务器可接受，但高并发场景下要评估服务器承受能力。建议在部署机器上实测，哈希耗时控制在 100–500ms 之间。

**误区 3：前端先哈希再传输**

前端哈希后，哈希值本身变成了"新密码"，中间人劫持后直接使用哈希值即可登录。密码应通过 HTTPS 明文传输（相对前端哈希而言），服务端哈希。

**误区 4：忘记处理 bcrypt 72 字节截断**

长密码（passphrase 风格）在 bcrypt 下会被截断，应显式拒绝截断并规划 Argon2id 迁移，不能偷偷改预哈希格式导致既有凭据失效。

**最佳实践清单：**
- 使用 Argon2id（新项目）或 bcrypt `cost≥12`（老项目）
- 密码强度校验：长度 ≥ 12，可用 `zxcvbn` 库评分
- 登录失败计数 + 指数退避锁定（防暴力破解）
- 符合 NIST 验证要求的系统须在注册/更改密码时做受阻密码列表校验；实现可选本地列表或隐私保护查询，不上传完整密码
- 所有密码操作在服务端执行，前端只做格式校验
- API Key 哈希存储，只展示前缀，永不记录原文

## 面试要点

- **bcrypt 的 salt 存哪里**：salt 直接嵌入 60 字符的哈希结果字符串中，`compare` 时自动提取，无需单独存储列。

- **为什么不直接 SHA-256 加 salt**：salt 解决了彩虹表（预计算），但 SHA-256 本身太快，GPU 可实时暴力破解。bcrypt/Argon2 的慢哈希特性（人为增加计算成本）才是关键防线，二者缺一不可。

- **如何防止用户枚举**：无论用户存在与否，都执行等时的哈希比对操作，返回统一错误信息。否则响应时间差会泄露账号是否存在。

- **Argon2 vs bcrypt 核心差异**：Argon2 增加了内存硬度（memory-hardness），破解每个哈希需要大量内存，GPU 并行破解成本极高；bcrypt 仅有时间成本，无内存约束，在 GPU 集群面前抵抗力相对弱。

- **Agent 平台 API Key 如何存储**：需区分"验证用"和"原文取用"两种场景。前者哈希存储（SHA-256 + 前缀展示）；后者需加密存储（AES-256-GCM），密钥走 KMS，数据库只存密文，且比较时使用 `timingSafeEqual` 防时序攻击。

## 练一练

### 高频考点题 1：哈希还是加密

存储用户密码，应该用哪种方式？

- A. 可逆加密，忘记密码时可以解密给用户看
- B. 慢哈希，如 bcrypt
- C. 明文存储，但给数据库加上严格的访问权限
- D. 用 Base64 编码后存储

**答案：B。** 加密存储时密钥一旦泄露，所有密码都能被还原。

### 高频考点题 2：SHA-256 为什么不行

SHA-256 没有已知碰撞问题，为什么也不适合存密码？

- A. 输出长度太短，容易冲突
- B. 它不支持中文等多字节字符
- C. 它是可逆的，可以解出原文
- D. 太快，暴力破解成本低

**答案：D。** 通用哈希的设计目标就是快，密码存储需要可调成本的慢哈希。

### 高频考点题 3：彩虹表

彩虹表攻击主要靠什么？

- A. 实时监听用户的键盘输入
- B. 用脚本暴力尝试登录接口
- C. 预先算好哈希做查表
- D. 社会工程学骗取密码

**答案：C。** 每个密码用独立随机 salt 能让预计算表失效。

## 参考资料

- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [NIST SP 800-63B Digital Identity Guidelines](https://pages.nist.gov/800-63-4/sp800-63b.html)
