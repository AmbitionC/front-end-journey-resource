# 前沿速递每日更新流程

owner 2026-12-01 要求：前沿速递每天定时更新一篇，选题从各大模型厂商的 research 板块里挑，写得让普通读者看得懂，排版要好看。

每天的定时任务按本文件执行。要改每日任务的做法，就改这个文件。

## 一、选题

### 1. 去哪找

每天先过一遍下面这些页面，只看**最近 14 天内**发布的文章：

| 厂商 | 页面 |
| --- | --- |
| Anthropic | https://www.anthropic.com/research 、https://www.anthropic.com/engineering |
| OpenAI | https://openai.com/research/index/ 、https://openai.com/news/ |
| Google DeepMind | https://deepmind.google/discover/blog/ |
| Google Research | https://research.google/blog/ |
| Meta AI | https://ai.meta.com/blog/ |
| Microsoft Research | https://www.microsoft.com/en-us/research/blog/ |
| DeepSeek | https://api-docs.deepseek.com/news/news 、https://github.com/deepseek-ai |
| 通义千问 Qwen | https://qwenlm.github.io/blog/ |
| Mistral | https://mistral.ai/news |
| 字节 Seed | https://seed.bytedance.com/zh/blog |
| 月之暗面 Kimi | https://github.com/MoonshotAI |

- 读原文用 web-fetch 子代理，容器里的 curl 读不到这些站。
- 某个站读不到就跳过，在当天的汇报里写一句。

### 2. 怎么挑

按顺序判断，挑出 1 篇：

1. **没写过。** 用 `grep -rho "https\?://[^)]*" knowledge/frontier/*.md` 列出已引用过的原文；同一篇原文、同一个发布不重复写。
2. **新。** 发布时间在 14 天内；越新越优先。owner 明确说过评测、记忆这类常青话题「太老」，要追热点。
3. **和做 Agent、大模型应用的人有关。** 新的方法、新的系统设计、有意思的实验结论、影响工程做法的发布。纯商业新闻、融资、人事、纯政策讨论不选。
4. **有干货有图。** 有具体的实验、数字或者对比，原文最好带题图和图表（配图直接用原文的图）。只有观点没有内容的文章不选。
5. 当天几家都没有合格的新文章，就**不写**，在汇报里说明，不要凑数。

## 二、写作

**写稿、起标题、发布前自审，一律按 `.claude/skills/frontier-writing/SKILL.md` 执行**（owner 12/02 要求用 skill 稳定出品质量；标题规则和被否掉的反例都在里面）。本节是格式速查，和 skill 冲突时以 skill 为准。

### 1. 写法（owner 11/30 定的，最重要）

学 PaperAgent 公众号的写法，目标是没做过 Agent 的读者也看得懂：

- **标题**：按 frontier-writing skill 第一节起标题（写 5 个候选、逐条打勾、读者子代理试读）。`_tree.json` 的 label 只写短标题，另加 `subtitle` 字段写一句话副标题。
- **开头**：先讲一个场景或问题，两三段；然后
  - `> **一句话看懂**：……`（写成引用，页面上会显示成提示卡片）
  - `**本文导读**` 加一个编号列表，列出各小节。
- **小标题**：「问题：… / 核心方法：… / 关键发现：… / 局限：…」这类，最后固定一节「面试里怎么用」。
- **段落**：每段一到三句，不写长段。页面会自动首行缩进两个字，不要手动加空格。
- **术语**：第一次出现就在括号里用大白话解释；难懂的地方配生活类比（封条、验货单、新老会计对账）。
- **重点**：每节挑一两句最关键的结论加粗，页面会显示成荧光笔高亮。不要整段加粗，一节不超过三处。
- **数字**：只留关键的，写成前后对比（「从 96% 掉到 77%」）；口径和原文一致，摘要里的数字要和正文对得上。
- **面试里怎么用**：两三个「被问……：」开头的问题，每个配一段引用格式的回答。
- 结尾 `**相关知识点**：` 链到知识库（地址 `https://www.agent-journey.cn/knowledge?activeKey=<key>`，标题从 `knowledge/_tree.json` 取）。

### 2. 定位和配图（owner 12/14 定的）

**定位是编译整理，不是自己写的。** 正文开头和标题都不要写成「我们发现」，要让读者知道这是对某家大厂原文的翻译总结；页面会根据 `sources` 自动显示机构标签和「编译自 + 原文链接」。

**配图直接用原文里的图**，不再用 aj-diagrams 自绘架构图当主图（owner：千篇一律、没吸引力）：

- 题图放正文最前面（一句话看懂之前），下一行写 `*题图：来自 <机构> 原文。*`（页面显示成「题图」图注，不占图号）。
- 原文图表插在对应小节，下一行 `*图 N：一句话说明。图源：<机构> 原文。*`。至少 1 张原文图表；原文实在没有图，可以补一张 aj-diagrams 数据图，但不能当题图。
- 图片下载：云端容器下不了各家图床（assets.claude.com、images.ctfassets.net、openai.com、storage.googleapis.com 等），在 owner 的 Mac 上用 Remote Control 下载、转好再推到分支。命名 `images/frontier-orig-<slug>-<i>.webp`；动图转成动画 webp（PDF 构建只认 png/jpeg/webp），单张尽量 < 300KB，不用 svg、gif。
- 封面：`_tree.json` 叶子写 `"cover": "https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/frontier-orig-<slug>-0.webp"`（题图）。

### 3. 练一练

同一篇自带 3 道选择题，格式照 `knowledge/frontier/` 里已有文章：

- 小标题 `### 高频考点题 N：…`，不含公式和代码标记。
- 选项 `- A. …`，答案 `**答案：X。**` 加解析，解析里不引用选项字母。
- 正确项不总是最长的；一周内的答案字母大致均衡。

### 4. 收尾

- `## 参考资料` 列原文链接、机构、日期；最后一行「本文是对原文的中文提炼和解读，不是逐字翻译……」。
- 不编造原文没有的数字和结论。拿不准的地方回原文核对，宁可少写。

## 三、发布

1. 文件放 `knowledge/frontier/<key>.md`，key 用 `frontier-<厂商>-<主题>`。
2. `knowledge/_tree.json` 的 `frontier-weekly` 下**最前面**加叶子：label、subtitle、key、isLeaf、`filePath: "frontier"`、`contentStatus: "published"`、`heat: 0`、`updatedAt`（当天）、`interviewBaseHeat: 0`、`quickRead.text`（一段话摘要）、`cover`、`sources`（必填，`[{org,title,url,date}]`，第一条是主出处，org 用 Anthropic / OpenAI / Google / DeepMind / DeepSeek 等短名）。用 indent=2 写回。
3. `.codex/knowledge-update-history.json` 加一条记录（action create，batch `frontier-daily-YYYYMMDD`）。
4. 自检：`npm run validate:tree`、`npm test`；用 Playwright 出一张阅读页整页预览图，自己看一遍排版和图。
5. **提交时只 add 明确的路径，绝不 `git add -A`**：`npm test` 会在 `dist/materials/` 生成会员 PDF，仓库是公开的。
6. 在 `claude/project-thread-69spnq` 分支开 PR，CI（validate-pr）绿后合并；合并被自动模式拦时，发决策卡让 owner 点。
7. resource 仓一次只合一个 PR，等 sync-content 成功再合下一个。
8. 上线后在线程里用三五句话汇报：标题、链接 `https://www.agent-journey.cn/frontier/<key>`、选它的理由。
