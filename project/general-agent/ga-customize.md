前面做出来的是一个编程助手和一个研究助手。面试里常被追问的一句是：这套东西换个场景还能用吗，要改多少代码？这一章给出答案：内核一行不改，写一个 Python 文件，就能把它改造成另一个 Agent。源码里用这个办法做了两个：一个代码评审员，一个线上故障排查员。

技能、斜杠命令、钩子都是往里加内容。定制一个 Agent 往往要同时动好几处：加几个领域工具、换掉系统提示词里的角色、收紧权限、在它想收工的时候检查交付物合不合格。扩展接口把这几处收成一个入口。

## 六个扩展点

![扩展接口的六个扩展点：一个带 setup 函数的扩展文件，通过 system、tool、rule、disable、command、on 六个入口分别接到系统提示词、工具注册表、权限校验、斜杠命令和执行循环上，内核本身不改](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/project-ga-customize-six-points-v2.dark.png)

*左边是扩展能做的六件事，右边是它们各自接到内核的哪个部件上。扩展拿不到内核对象本身。*

一个扩展就是一个带 `setup(api)` 函数的 Python 文件：

```python
def setup(api):
    api.system("你是一名代码评审员……", replace=True)   # 换角色
    api.disable("write_file", "edit_file")             # 拿掉用不着的工具
    api.rule("run_command", "git diff*", "allow")      # 加权限规则

    @api.tool(read_only=True)                          # 加工具
    async def changed_files() -> str:
        """列出这次改动涉及的文件。"""
        ...

    @api.on("stop")                                    # 收工前检查
    def must_submit(final_text):
        return None if review else "你还没有提交评审结论。"
```

| 扩展点 | 做什么 | 接到哪里 |
|---|---|---|
| `api.system(text)` | 往系统提示词里加一段；`replace=True` 时整段换掉默认的角色说明 | 系统提示词 |
| `api.tool(...)` | 注册一个工具，写法和内置工具一样 | 工具注册表 |
| `api.rule(tool, pattern, decision)` | 加一条权限规则，和项目规则同等对待 | 权限校验 |
| `api.disable(*names)` | 拿掉用不着的内置工具 | 工具注册表 |
| `api.command(name, body)` | 加一条斜杠命令 | 斜杠命令 |
| `api.on(event)` | 工具执行前拦截、执行后改写结果、收工前检查 | 执行循环 |

### 为什么是这六个

设计时的判断标准是：定制一个 Agent 时，哪些事情必须改内核才做得到。把评审员和故障排查员两个场景各自要改的地方列出来，重合的就是这六处。没有出现在两个场景里的需求先不做，比如换掉上下文压缩的策略、换模型。接口每多一个入口，内核就多一处不能随便改的地方。

### 扩展加的工具照样过权限校验

扩展注册的工具和内置工具走同一条路：只读的默认放行并且可以并行，会改东西的默认要用户确认。这里有一个实际问题：评审员要登记意见，这个工具不是只读的，但它只动扩展自己内存里的一个列表。每登记一条都弹确认没有意义，无头模式下更是直接被拒绝。所以注册时可以声明 `allow=True`，约定是仅用于扩展自己的状态，实际行为等价于为该工具加一条放行规则；参数没有检查代码是否真的只动本地内存，不是隔离机制：

```python
def tool(self, fn=None, *, read_only=False, name=None, allow=False):
    def register(f):
        t = make_tool(read_only=read_only, name=name)(f)
        self.tools.append(t)
        if allow:
            self.rule(t.name, "*", "allow")
        return f
    return register(fn) if fn is not None else register
```

规则仍然是拒绝优先。项目里写了一条拒绝规则，扩展的放行规则盖不过它。

## 收工前检查

前五个扩展点都是往已有的部件里登记东西，只有收工前检查动了执行循环。执行循环原本的终止条件是模型这一轮没有调用工具。现在在这里多问一句：

```python
if not reply.tool_calls:
    todo = await self.hooks.stop(reply.content) if hasattr(self.hooks, "stop") else None
    if todo:
        self._append(Message("user", todo))   # 把要补的事当作一条用户消息交回去
        continue                              # 循环继续
    return self._finish(reply.content, "finished", turns, usage)
```

扩展返回一段话，Agent 就被叫回去继续干；返回空，正常收工。

这个机制有一个必须防的问题：扩展的检查条件写错了，或者模型就是做不到，两边会互相卡死，一直跑到轮次上限。所以叫回去的次数有上限，源码里是两次，超过就放行：

```python
async def stop(self, final_text: str) -> str | None:
    if self.stop_nudges >= MAX_STOP_NUDGES:
        return None
    for name, handler in self._handlers("stop"):
        todo = await _call(handler, final_text)
        if todo:
            self.stop_nudges += 1
            return f"[扩展 {name} 的收工检查没有通过]\n{todo}"
    return None
```

放行意味着交付物可能不合格。所以调用方要能看到这件事：两个示例扩展都把结论对象挂在 `api` 上，调用方看它是不是空的，就知道任务是真的完成了还是被放行的。

## 第一个定制 Agent：代码评审员

评审员只看、只评、不改代码。它要做四处改造，全在 `examples/code_review/extension.py` 一个文件里：

- **换角色。** 系统提示词整段换掉，写清楚评审的工作方式：先看动了哪些文件，再把改动放回上下文里看调用方和测试，只评这次改动带来的问题。
- **收权限。** 拿掉写文件、改文件两个工具，命令只放行看改动和跑测试。
- **加工具。** 列出改动、看某个文件的改动、登记一条意见、提交结论。
- **收工检查。** 没提交结论不让收工。

值得看的是两个登记类工具里的校验。它们把模型容易犯的错挡在工具里，而不是寄希望于提示词：

```python
total = len(target.read_text(encoding="utf-8", errors="replace").splitlines())
if not 1 <= line <= total:
    return f"{path} 一共 {total} 行，没有第 {line} 行，这条意见没有登记。请核对行号。"
```

```python
blocking = [f for f in findings if f["severity"] == "阻塞"]
if verdict == "通过" and blocking:
    return f"还有 {len(blocking)} 条阻塞意见，结论不能是通过。请改成 需要修改，或者重新判断这些意见的级别。"
```

行号对不上的意见登记不进去，有阻塞意见时给不出「通过」。评审报告最后写到 `.agent/review.md`。

## 第二个定制 Agent：线上故障排查员

场景是凌晨收到一条告警，订单服务出现了超卖。它要查日志、指标和发布记录，结合代码定位原因。`examples/oncall/incident/` 里放了一份生成好的故障数据：五百多条日志、几项按分钟的指标、最近的发布记录。

这类任务最怕的是看起来很有道理的瞎猜：最近有一次发布，时间挨着，就说是它。所以这个扩展的重点是证据。

- **只许读。** 写文件、改文件、跑命令三个工具都拿掉。
- **加工具。** 搜日志、看指标、看发布记录。每条日志和每次发布都有编号。
- **记下它查到过什么。** 搜日志返回的每个编号、查过的每项指标都记进一个集合。读过哪些文件靠 `after_tool` 记：

```python
@api.on("after_tool")
def remember_reads(call, result):
    path = str(call.arguments.get("path", ""))
    if call.name == "read_file" and path and (api.cwd / path).is_file():
        read_files.add(path.removeprefix("./"))
```

- **提交结论时核对证据。** 每条证据必须带出处，引用的日志编号、发布编号、指标名必须是它这次真的查到过的，引用的代码位置必须是它真的读过的文件：

```python
problems += [f"{i}：你这次排查里没有查到过这个编号" for i in ids if i not in seen]
problems += [f"{f}：你没有读过这个文件" for f in files if f.removeprefix("./") not in read_files]
```

编出来的证据交不了差，它只能回去真的查一遍。这个核对有边界：它能保证引用的东西存在并且被看过，保证不了这条证据真的支持结论。后者要靠评测里的模型评分，或者人来看。

## 扩展什么时候加载

扩展是在本机进程里直接执行的 Python 代码，不过权限校验，风险和钩子一样：克隆一个别人的仓库，里面带着扩展文件，启用发现并加载该文件时就会执行其中的 Python 代码。源码的处理也和钩子一致：

- 命令行入口用 `--ext 路径` 指定，或者自动加载当前项目 `.agent/extensions/*.py`。
- 评测和线上试用只加载代码里明确传进去的扩展，不读项目目录里的文件。
- `.agent/` 下的文件属于敏感文件，Agent 用文件工具写它们要用户确认，无头模式下直接拒绝。这可拦未授权的文件工具写入；仍须依靠明确的路径约束、可信扩展来源和命令/执行边界，宽泛放行不能当安全保证。

## 自己动手时的检查点

1. 在一个有未提交改动的仓库里运行评审员：`python -m agent.cli --ext examples/code_review/extension.py -p "/review"`，看 `.agent/review.md` 里的行号对不对。
2. 把评审员的收工检查注释掉再跑几次，数一数有几次它没提交结论就结束了。
3. 运行故障排查员，打开会话记录，找一条被退回的 `submit_diagnosis`，看它是因为引用了什么被退回的。
4. 把叫回去的次数上限改成 0 和 10，各跑一次同一个任务，对比轮数。
5. 自己写第三个扩展。比如一个只读的「新人带路」Agent：回答问题时必须给出文件和行号，没给就不让收工。

## 面试常见追问

- **你这个 Agent 换个场景要改多少？** 讲六个扩展点，再拿两个定制 Agent 各自改了哪四处来说明内核没动。
- **为什么不直接让用户改提示词？** 提示词是请求不是约束。行号校验、证据核对、阻塞意见和结论互斥，这些放在工具里才保证得了。
- **收工前检查会不会死循环？** 讲次数上限，以及放行之后调用方怎么知道交付物不合格。
- **扩展和技能、钩子有什么区别？** 技能只加知识，钩子只拦工具调用，扩展能同时换角色、加工具、收权限、查交付物。代价是它是要执行的代码，加载要更谨慎。
- **扩展的安全边界在哪？** 扩展加的工具照样过权限校验，拒绝规则优先；扩展文件本身不受权限校验约束，所以只在用户自己启动时加载，扩展目录应只允许明确授权的修改，不能依赖模型承诺或宽泛放行规则。

延伸阅读：下一章「实验台」会把扩展当成一个可以对照的变量，量一量挂上它之后任务做得怎么样。
