前面几章的 Agent 只接了一个模型，项目约定写在自己的 `AGENT.md` 里。真拿去用会碰到两件事：

- 线上用 DeepSeek，公司内网只能用本机模型，海外项目想用 Claude。每换一家都要改代码，主模型一出故障整个任务就停了。
- 团队已经给 Claude Code 写好了一整套配置：`CLAUDE.md` 里的约定、`.claude/` 下的技能、斜杠命令、子 Agent、权限和钩子。换一个 Agent 就要全部重写一遍，没人愿意。

这一章做两件事：一是换模型只改配置，主模型出错自动换备用；二是直接读 Claude Code 的项目配置，同一套文件交给任何模型都照样生效。后一件是这个项目和市面上大多数自研 Agent 最不一样的地方。

![左边是项目里已有的 Claude Code 配置：CLAUDE.md、技能、斜杠命令、子 Agent、权限和钩子、.mcp.json、插件，经过兼容层翻译成内核自己的项目说明、技能、命令、可点名的子 Agent、权限规则、钩子和 MCP 工具。右边是模型路由：主循环走主模型，写摘要、子任务、核验走便宜模型，主模型出错按顺序换备用模型；路由下面只有两个客户端，OpenAI 兼容接口接 DeepSeek、通义千问、Kimi、智谱、Gemini、Ollama，Anthropic 接口接 Claude](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/project-ga-models-compat-v1.dark.png)

## 模型接口其实只有两种写法

市面上的模型看着很多，接口写法只有两种：

| 写法 | 谁在用 | 和另一种的区别 |
| --- | --- | --- |
| OpenAI 兼容（`/chat/completions`） | DeepSeek、通义千问、Kimi、智谱、Gemini 的兼容入口、本机 Ollama | 系统提示词是第一条消息；工具结果是一条 `tool` 角色的消息 |
| Anthropic（`/v1/messages`） | Claude | 系统提示词单独一个字段；工具结果放在用户消息里的一个块，用 `tool_use_id` 对上调用；流式事件按「内容块」到达 |

所以 `agent/providers.py` 只写了两个客户端，再加一张服务商表：名字、用哪种写法、默认地址、密钥放在哪个环境变量。用的时候写「服务商:模型名」：

```bash
agent --model deepseek:deepseek-chat      # 密钥放 DEEPSEEK_API_KEY
agent --model ollama:qwen3                # 本机模型，不要密钥
agent --model anthropic:<模型名>          # 密钥放 ANTHROPIC_API_KEY
```

内核里流转的消息格式一直是 OpenAI 那一种。Anthropic 客户端在发请求前把它翻过去，收到回复再翻回来，内核完全不知道背后是谁。翻译时有三处要小心：

1. **系统提示词拿出来单放。**
2. **同一角色连着的几条要并成一条。** 一轮里模型调了三个工具，三个结果加上收件箱插进来的一句话，在 Anthropic 那边必须是同一条用户消息，而且工具结果排在前面。
3. **不能发空内容。** 只调工具、没说话的回复，OpenAI 那边内容是空字符串，Anthropic 会直接拒绝。

流式解析也不一样：OpenAI 按「第几个工具调用」拼参数片段，Anthropic 按「第几个内容块」。两个解析函数各写各的，最后都交出同一种消息。

## 模型路由：强模型干正事，便宜模型干杂活

一次任务里，模型做的事分两类。主循环每一轮的决策要靠强模型；写对话摘要、派出去查东西的子任务、收工前的独立核验，便宜模型也能做好。项目的 `.agent/models.json`：

```json
{"main": "deepseek:deepseek-chat", "light": "qwen:<模型名>", "fallback": ["kimi:<模型名>"]}
```

- `light` 接手三样杂活：写摘要、子任务、独立核验。上一章核验员让 token 多了六成，换成便宜模型就是这笔账最直接的省法。
- `fallback` 在主模型接口出错时按顺序顶上。对话格式是统一的，换模型不用重来，下一轮照常接着跑。

换备用分两种情况。限流、超时这种「过一会儿可能就好」的错，下一轮还是先试主模型；模型名写错、密钥不对这种「请求本身被拒」的错，就记住这个模型用不了，后面直接跳过，不然每一轮都白白多打一次请求。无头模式结束时会报告「换过几次模型」。

对路由来说，它自己就是一个模型：内核只认「给消息、拿回复」这一个接口，路由在里面决定交给谁。所以加路由内核一行没改。

## 直接读 Claude Code 的项目配置

很多团队已经在用 Claude Code，项目里放着这些文件。它们都是普通文本，格式是公开的，`agent/compat/claude.py` 把它们读进来，翻成这个项目自己的东西：

| Claude Code 的文件 | 在这里变成 |
| --- | --- |
| `CLAUDE.md`、`CLAUDE.local.md`、`~/.claude/CLAUDE.md`、`AGENTS.md` | 系统提示词里的项目说明，`@docs/xx.md` 这种引用会展开 |
| `.claude/skills/*/SKILL.md` | 技能，照样只放简介、用到再读全文 |
| `.claude/commands/*.md` | 斜杠命令，`$ARGUMENTS` 和 `$1`…`$9` 都认 |
| `.claude/agents/*.md` | 主 Agent 派子任务时可以点名的子 Agent |
| `settings.json` 的 `permissions` | 权限规则 |
| `settings.json` 的 `hooks` | 工具执行前后、收工前的钩子 |
| `.mcp.json` | MCP 服务，本机进程和远程 HTTP 两种都行 |
| 插件目录 | 上面这些打成一包，放进 `.agent/plugins/` 就装上了 |

几处翻译值得细说。

**权限。** `Bash(npm run test:*)` 的意思是「以 `npm run test` 开头的命令放行」，翻成本项目的规则就是工具 `run_command`、模式 `npm run test*`。`Edit` 在 Claude Code 里同时管改文件和写新文件，所以翻成两条。`Read(./secrets/**)` 写在 `deny` 里，拒绝优先，读密钥会被挡下。

**钩子。** 钩子脚本是团队自己写的，它们从标准输入读 Claude Code 格式的 JSON：工具叫 `Write`、`Edit`、`Bash`，参数叫 `file_path`、`old_string`。所以给这类钩子的输入要按它的叫法组织，脚本一行不用改。拦截的约定也照搬：退出码 2，或者在标准输出里写 `{"decision": "block", "reason": "..."}`。`Stop` 钩子在模型想收工时跑，拦下就把原因交回去让它接着干，和上一章的独立核验走的是同一个口子。

**子 Agent。** `.claude/agents/reviewer.md` 的开头写着名字、简介和能用的工具，正文是它的提示词。派子任务的工具多了一个参数 `agent`，工具说明里列出所有能点名的子 Agent。工具清单会被收紧：几个子任务是并行跑的，都能改文件就会互相覆盖，所以点名的子 Agent 只拿到它声明过的只读工具和执行命令，`Edit` 会被拿掉。

**做不到的地方如实说。** 还不支持的钩子事件（比如 `Notification`）、按域名的联网权限、不认识的工具名，启动时逐条打印出来，不会悄悄丢掉。`permissions.ask` 也会提示不用写：没被放行的动作本来就会先问你。

不想读这些配置，加 `--no-claude`。

## 真模型验收

用线上试用同一个 DeepSeek 模型跑了一遍：示例仓库 store 里放一套 Claude Code 配置，主模型故意写成一个不存在的模型名，备用写正确的。

- `CLAUDE.md` 要求「每修好一个问题都在 NOTES.md 追加一行」，金额规则写在 `@docs/money.md` 里；
- `settings.json` 放行读文件、改文件和跑测试，拒绝 `rm` 和改测试目录；`PostToolUse` 钩子把每次写文件记到 `.hooklog`；`Stop` 钩子检查 NOTES.md 有没有写。

结果：12 轮修好全部 5 个失败的测试，换过 1 次模型（第一轮主模型被拒，之后直接用备用）；它在说明里引用了 `docs/money.md` 里「不要用 Python 自带的 round」那句，自己写了两行 NOTES.md；钩子记下了三次写文件，工具名和参数名都是 Claude Code 的叫法。Anthropic 客户端没有真模型跑过（我们没有那边的密钥），只用录好的流式响应和一个本地假服务验证了请求格式和解析。

## 自己动手时的检查点

1. 把一段真实的 Anthropic 流式响应存成文件，喂给解析函数，确认文本、工具调用参数和用量都拼对了。
2. 写一个三轮对话（含两个工具结果和一句插话），翻成 Anthropic 格式，确认角色是「用户、助手、用户」交替的，工具结果在前。
3. 把主模型写成不存在的名字，确认第二轮起不再请求它。
4. 拿你自己项目里给 Claude Code 写的 `.claude` 目录，启动时看提示里哪些被读进来、哪些翻不过来。
5. 写一个 `PreToolUse` 钩子，用 `tool_input.file_path` 判断要不要拦，确认它在这里和在 Claude Code 里行为一样。

## 面试常见追问

- **你的 Agent 支持哪些模型？换模型要改代码吗？** 接口写法只有两种，各写一个客户端，加一张服务商表。换模型改一行配置；内核只认「给消息、拿回复」这一个接口。
- **一次任务里所有调用都用同一个模型吗？** 不是。主循环用强模型，写摘要、子任务、核验交给便宜模型；主模型出错按顺序换备用，请求本身被拒的模型后面直接跳过。
- **为什么要兼容 Claude Code 的配置？** 团队已经写好的约定、技能、权限和钩子是沉淀下来的资产，不该因为换了 Agent 或换了模型就重写。兼容做在外面的一层，把它们翻成内核自己的东西，内核不知道这些配置是从哪来的。
- **兼容不了的怎么办？** 启动时逐条提示，不静默丢。能说出两三个具体的例子：按域名的联网权限、还不支持的钩子事件、子 Agent 声明的写文件工具会被拿掉。
- **兼容层会不会把安全性降低？** 不会更松：翻过来的权限规则和项目自己的规则合在一起，拒绝优先；钩子只在用户自己从终端启动时加载，评测和线上试用不读项目里的这些文件。

延伸阅读：[模型降级与切换](../../knowledge/llm/production/agent-model-fallback.md)、[模型网关](../../knowledge/llm/production/agent-api-gateway.md)、[MCP 协议](../../knowledge/llm/agent/mcp-protocol.md)。
