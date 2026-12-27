## 面试记录与题序

字节跳动小荷健康 AI 全栈开发实习技术一面，飞书线上面试约一小时。发帖人回忆，项目追问占了一半以上的时间。下面按七个环节排列，用连续题号区分问题。短答由编辑整理，最后四题是候选人反问，原帖没写团队的具体回复。

## 自我介绍

<details data-knowledge-key="agent-resume-interview">
<summary>（1）简单做个自我介绍。</summary>
</details>
<p>一分钟左右，我会先说和岗位有关的学习背景和常用技术，再挑一个自己参与过的项目，讲清从界面到服务端我负责哪一段。最后用这段经历解释为什么想做 AI 全栈开发。</p>

## 项目与权限

<details data-knowledge-key="agent-project-portfolio">
<summary>（2）介绍一下自己的项目。</summary>
</details>
<p>从一件用户要完成的事讲起，顺着页面操作、接口处理和返回结果走一遍。我会挑出自己实现的关键步骤，用一次真实的输入和输出来说明它怎么工作。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（3）项目的使用场景是什么？</summary>
</details>
<p>先说谁在什么情况下打开它，要完成哪件事，以前怎么做。比如一个月查一次资料和每天反复录入数据，对保留筛选条件、自动保存草稿的需求就不一样。</p>

<details data-knowledge-key="agent-project-requirements">
<summary>（4）为什么做这个项目？</summary>
</details>
<p>我会从原来最费时间或最容易出错的一步说起，解释这个项目想改变什么、做完后怎么检查。要是为了学技术，就说自己想验证的能力和完成到什么程度。</p>

<details data-knowledge-key="agent-permission-model">
<summary>（5）项目里的权限是怎么设计的？</summary>
</details>
<p>关键是明确谁能对哪些资源做什么。比如同一条记录，创建人能修改，其他人可能只能看。角色给出大致范围，服务端还要看这条记录属于谁、处在什么状态。</p>

<details data-knowledge-key="jwt-auth">
<summary>（6）在账号体系上怎么保证业务逻辑不被绕过？</summary>
</details>
<p>服务端先从已验证的会话或令牌中取用户身份，不能直接信请求里填的用户编号和角色。每次操作都要核对资源归属和当前业务状态，写入时再用条件更新挡住过期或重复的操作。</p>

<details data-knowledge-key="agent-permission-model">
<summary>（7）权限控制具体怎么实现？</summary>
</details>
<p>可以让统一入口负责登录校验，业务层按当前用户和允许范围查对象，再判断能不能执行这次操作。没有匹配的允许规则就拒绝，权限变更时还要让旧的授权缓存及时失效。</p>

<details data-knowledge-key="localStorage-sessionStorage">
<summary>（8）什么是 Cookie？</summary>
</details>
<p>Cookie 是浏览器保存的一小段键值数据。服务端可以通过 Set-Cookie 设置它，之后浏览器会按域名、路径、安全属性和访问策略，在符合条件的请求里带上它。</p>

<details data-knowledge-key="jwt-auth">
<summary>（9）什么是 Session？</summary>
</details>
<p>常见的服务端 Session 是一份会话记录，保存当前用户是谁、什么时候过期等信息。客户端持有难以猜到的会话标识，下次请求带上它，服务端据此查记录并判断会话是否仍有效。</p>

<details data-knowledge-key="localStorage-sessionStorage">
<summary>（10）Cookie 和 Session 有什么区别？</summary>
</details>
<p>Cookie 解决浏览器怎么保存并随请求带上数据，服务端 Session 解决多次请求之间怎么延续登录状态。两者经常一起用，Cookie 里只放随机会话标识，实际会话记录留在服务端。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（11）Session 登录流程是怎样的？</summary>
<p>关联知识点待核实。</p>
</details>
<p>服务端验证凭据后，换用新的随机会话标识，保存会话，再通过安全的 Cookie 发给浏览器。后续请求带上标识，服务端查会话、检查过期时间并做授权。退出时要让服务端记录失效，同时清掉浏览器里的标识。</p>

## 页面搭建与项目追问

<details data-knowledge-key="responsive-layout">
<summary>（12）页面布局主要用了什么技术？</summary>
</details>
<p>我会选一个实际页面说明。比如一行按钮用 Flexbox 做对齐和间距，卡片列表用 Grid 管行列，空间不够时减少列数。最后用窄屏和长文本检查有没有溢出。</p>

<details data-knowledge-key="agent-coding">
<summary>（13）搭建页面时，AI 帮你完成了哪些工作？</summary>
</details>
<p>这要分起草和实际采用两步讲。比如 AI 给了一版组件结构，我会说清最后用了哪些建议，再拿窄屏或空数据状态说明自己怎么检查布局。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（14）哪些部分是自己完成和修改的？</summary>
</details>
<p>对照初稿和最终代码，可以分清自己从头写的、在已有代码上改的和只做过审查的部分。我会再挑一处改动，说清修了什么问题，怎么复现和验证。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（15）为什么这么设计？</summary>
<p>关联知识点待核实。</p>
</details>
<p>得先弄清对方指的是哪个决定。比如要求退出后尽快让旧会话失效，我会优先考虑能集中撤销的设计，同时说明它增加了哪些存储和查询成本。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（16）为什么不用另外一种方案？</summary>
<p>关联知识点待核实。</p>
</details>
<p>我会把两个方案放在同一个需求下，比实现成本、失败时怎么恢复、后面谁来维护。再说哪项条件变了我就会改选，例如访问量增大后，原来的集中查询成了瓶颈，就值得重新比较。</p>

<details data-knowledge-key="web-attack">
<summary>（17）有没有考虑安全问题？</summary>
</details>
<p>我会从用户能控制的数据和能触发的操作讲起。比如页面展示用户输入时，按输出位置安全处理，避免脚本被执行。靠 Cookie 登录的写请求，还要检查请求来源或防伪令牌，降低跨站请求伪造风险。</p>

<details data-knowledge-key="agent-permission-model">
<summary>（18）如果别人绕过前端怎么办？</summary>
</details>
<p>页面隐藏按钮只影响用户能不能看到它。服务端收到请求后，还要独立检查身份、参数、对象归属和允许的状态变化。没有权限时，即使直接请求接口也不能读出数据或完成修改。</p>

<details data-knowledge-key="jwt-auth">
<summary>（19）Session 为什么这样设计？</summary>
</details>
<p>如果需要随时让某次登录失效，把会话状态放在服务端就方便按标识撤销。多台服务一起处理请求时，就得保证它们能查到一致的状态，还要考虑会话存储不可用时怎么办。</p>

<details data-knowledge-key="agent-coding">
<summary>（20）AI 到底帮你完成了哪些工作？</summary>
</details>
<p>我会只算真正用上的帮助，分清是解释代码、给方案、生成补丁，还是运行了检查。拿一次改动说清哪些建议被我改掉或放弃，最后由谁判断结果可用。</p>

<details data-knowledge-key="agent-project-portfolio">
<summary>（21）哪些代码是你自己写的？</summary>
</details>
<p>我会指到具体函数，从参数讲到返回值，再说明一个容易写错的分支和对应测试。如果某段是 AI 生成后由我修改的，就说清自己改了哪几行、为什么要改。</p>

## Web 路由和请求

<details data-knowledge-key="design-state">
<summary>（22）路由怎么实现？</summary>
</details>
<p>浏览器里的前端路由会把当前地址匹配到一个页面组件，地址变了就重新匹配。用 History 模式时，直接刷新深层路径需要服务端能返回应用入口。用 hash 模式时，井号后的片段只留在客户端。</p>

<details data-knowledge-key="design-state">
<summary>（23）路由具体用了哪些方法？</summary>
</details>
<p>History 模式用 pushState 新增记录，replaceState 替换当前记录，调用后路由器要主动更新视图。前进和后退可以监听 popstate，hash 路由则可以监听 hashchange。</p>

<details data-knowledge-key="design-state">
<summary>（24）页面跳转会携带参数吗？</summary>
</details>
<p>可以带，也可以不带。比如打开一条详情页，需要让目标页知道记录编号，就把编号放到路径里。只跟本次操作有关的临时状态可以留在页面应用里，复制链接的人不会因此拿到这些状态。</p>

<details data-knowledge-key="design-state">
<summary>（25）参数怎么传递？</summary>
</details>
<p>资源编号可以放在路径里，筛选条件和页码可以编码成查询参数，目标页通过路由或 URLSearchParams 读取。要传给后端时再按接口约定组装请求，敏感凭证不要拼进网址。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（26）后端怎么接收参数？</summary>
<p>关联知识点待核实。</p>
</details>
<p>服务端按路由规则提取路径参数，用查询串解析器读筛选条件，请求体则按 Content-Type 选择解析方式。先校验类型、范围和必填项，再检查当前用户能否操作这份数据。</p>

<details data-binding-status="pending_semantic_verification">
<summary>（27）GET 和 POST 的区别是什么？</summary>
<p>关联知识点待核实。</p>
</details>
<p>GET 请求获取资源的表示，按语义是安全且幂等的。POST 让目标资源处理提交的内容，重复请求可能产生多次效果。两者都能用 HTTPS，不能靠换成 POST 来保密。</p>

<details data-knowledge-key="localStorage-sessionStorage">
<summary>（28）Session 为什么不用 URL 传？</summary>
</details>
<p>通常要传的是会话标识。写进 URL 就可能留在浏览历史、访问日志或转发的链接里。可以改用带 Secure 和 HttpOnly 的 Cookie，再按场景配置 SameSite 和跨站请求防护。</p>

<details data-knowledge-key="jwt-auth">
<summary>（29）为什么不用 JWT？</summary>
</details>
<p>如果需求是随时让用户下线，服务端 Session 可以直接撤销。签名 JWT 在多个服务本地验证时很方便，但要让还没过期的令牌立即失效，通常也得引入撤销状态或在线检查。我会按撤销要求和调用成本选。</p>

<details data-knowledge-key="web-attack">
<summary>（30）为什么这样设计更安全？</summary>
</details>
<p>要看想减少哪种风险。会话标识不放 URL 能减少链接泄露，HttpOnly 能限制脚本直接读取 Cookie，但恶意脚本仍可能代发请求。还得做好页面输出防护、跨站请求校验和服务端授权。</p>

## Java

<details data-knowledge-key="java-value-semantics">
<summary>（31）Java 有哪些基本数据类型？</summary>
</details>
<p>八种基本类型里，整数有 byte、short、int、long，浮点数有 float、double，还有 char 和 boolean。char 表示一个 UTF-16 代码单元，一个 Unicode 码点有时要用两个。String 是引用类型。</p>

## JavaScript

<details data-knowledge-key="type-system">
<summary>（32）JavaScript 有哪些数据类型？</summary>
</details>
<p>原始类型有 undefined、null、布尔、Number、BigInt、字符串和 Symbol，另外一类是对象。数组和函数也都是对象。typeof null 会得到字符串 object，所以判空要单独处理。</p>

<details data-knowledge-key="event-loop">
<summary>（33）页面发出请求后，同步任务和异步任务按什么顺序执行？</summary>
</details>
<p>以浏览器里的 fetch 为例，发出请求后，当前脚本剩下的同步代码先继续执行。请求对应的 Promise 兑现后，注册的 then 回调才会排成微任务。它和一个定时器谁先执行，要看响应何时就绪。</p>

<details data-knowledge-key="event-loop">
<summary>（34）Event Loop（事件循环）</summary>
</details>
<p>浏览器通过事件循环安排脚本、用户输入和定时器等任务。通常一个任务执行完，会在微任务检查点处理队列里的微任务，之后才可能有渲染机会。同步代码跑得太久，页面交互也要等。</p>

<details data-knowledge-key="event-loop">
<summary>（35）为什么设计微任务和宏任务？</summary>
</details>
<p>像点击和定时器这样的任务，需要分开安排执行。微任务让一批相关更新能在下一个任务前收尾，比如几次同步修改后统一通知订阅者。微任务不断追加也会让后面的交互和绘制一直等。</p>

<details data-knowledge-key="promise">
<summary>（36）微任务有哪些？</summary>
</details>
<p>比如 Promise 上的 then、catch、finally 回调，还有 queueMicrotask 安排的函数。创建 Promise 时传入的执行函数是同步调用的，注册的回调要等条件满足才会排队。浏览器的 MutationObserver 回调也在微任务检查点处理。</p>

<details data-knowledge-key="event-loop">
<summary>（37）宏任务有哪些？</summary>
</details>
<p>比如定时器回调、浏览器派发的用户点击和消息事件。它们来自不同任务源，不能当成一个严格的全局队列。定时器即使设成零，也得等当前代码和该处理的微任务结束。</p>

## 算法题

<details data-knowledge-key="algorithm-string">
<summary>（38）比较版本号（Compare Version Numbers，LeetCode 165）。</summary>
</details>
<p>按点拆开版本号，去掉每段的前导零，全零段和缺失段都当成零。逐段先比有效数字的长度，再逐位比较等长的数字串，这样不会溢出。遇到首个差异时，第一个版本较小就返回负一，较大就返回一，全部相等返回零。这种逐段整数比较不包含带预发布标记的完整 SemVer 规则。</p>

## 候选人的四个反问

<details data-knowledge-key="agent-resume-interview">
<summary>（39）实习生主要负责哪些工作？</summary>
</details>
<p>我想了解入组后最先接手的任务，哪些部分需要自己交付，哪些会有同事带着做。这样我可以对照实际任务，看看入职前要补哪些能力。</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（40）团队目前主要使用哪些技术栈？</summary>
</details>
<p>前端、后端和模型服务各自用什么，我最关心的是实习生每天都会接触的那部分。了解之后，就能区分哪些技术需要提前练习，哪些可以入组后再熟悉。</p>

<details data-knowledge-key="agent-skill-map">
<summary>（41）团队更看重实习生哪些能力？</summary>
</details>
<p>我想知道团队判断一项任务做得好时，会看哪些表现。拿一个实际交付举例，能独立定位问题、写出方便维护的代码、及时发现需求没说清的地方，分别会怎么评价？</p>

<details data-knowledge-key="agent-resume-interview">
<summary>（42）后续还有哪些面试流程？</summary>
</details>
<p>如果这轮之后继续，我希望了解接下来有哪些环节、需不需要提前准备材料，以及从哪里接收通知。具体安排以招聘方确认为准。</p>

## 发帖人的项目复盘

发帖人回顾项目追问时，先提到动机和实现，接着又谈到为什么没用另一种方案、现有设计的理由，还多提了一句“有没有更好的方案”。之后是怎么防止绕过、怎么保证安全，最后回到 AI 做了哪些工作、哪些代码是本人写的。
