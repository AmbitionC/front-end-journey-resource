部署开源大模型不是“下载一个文件再启动端口”。模型许可、权重格式、分词器、运行时、硬件预算和服务边界必须彼此匹配，最终还要用自己的请求分布验收质量、吞吐和安全性。

## 先定义部署目标

选型前写清楚约束：任务类型、输入与输出长度、并发、首 token 延迟、总延迟、目标硬件、可接受精度损失、数据是否能离开设备，以及许可证是否允许当前用途。

同一个模型在“个人电脑离线助手”和“多 GPU 在线 API”中的最佳部署方式完全不同。不要先按排行榜下载最大模型，再被动处理显存和许可证问题。

## 模型卡与许可证是第一道门

[Hugging Face 的模型卡文档](https://huggingface.co/docs/hub/model-cards) 将预期用途、限制、训练数据、评测结果、许可证等作为模型说明的重要组成。部署前至少核对：

- 仓库与具体权重文件是否有明确许可证；
- 商业使用、再分发、托管服务或衍生模型是否受限；
- 模型卡声明的语言、任务、上下文长度和已知偏差；
- 是否需要执行仓库中的自定义代码；
- 量化权重是否来自可信发布者，是否说明量化方法与基座版本。

“代码仓库开源”不代表“模型权重可任意使用”。许可证解释涉及实际业务时，应由有资质人员确认，而不是让模型替代法律判断。

## 权重、容器格式与运行时

**safetensors** 是面向张量的安全、快速序列化格式，强调避免加载时执行任意代码并支持惰性加载；它不等于一个推理引擎。[官方文档](https://huggingface.co/docs/safetensors/main/index) 说明了其格式和跨框架绑定。

**GGUF** 常用于 `llama.cpp` 生态，把模型张量和运行所需元数据组织在单一文件中，并广泛承载多种量化版本。它也不是“任何模型都能直接运行”的万能格式：架构、tokenizer、聊天模板和量化类型仍需运行时支持。[llama.cpp](https://github.com/ggml-org/llama.cpp) 的目标是以较少依赖在多种本地硬件上进行 LLM 推理，并提供模型转换、量化与服务工具。

判断兼容性时逐项核对：模型架构、配置、tokenizer 文件、特殊 token、聊天模板、权重 dtype/量化类型、运行时版本。扩展名相同只说明容器相似，不保证语义兼容。

## 量化是资源与质量的交换

将权重从 FP16/BF16 压缩到更低位宽通常能降低显存和带宽需求，但质量影响取决于模型、层、量化算法、任务和上下文长度。文件名中的 “Q4” 或 “INT4” 不能单独说明精度。

应在目标硬件上比较至少三条基线：未量化或高精度版本、候选量化版本、能满足业务的更小模型。观察任务质量、首 token 延迟、生成速度、峰值内存和并发吞吐；对代码、数学、低频语言和结构化输出分别抽样。

## 运行时选择：吞吐还是本地适配

![开源大模型部署栈自下而上六层：模型审查看模型卡、许可证、来源和哈希；格式与兼容要逐项核对 safetensors 或 GGUF、架构、tokenizer、聊天模板和量化类型；运行时在 vLLM 类 GPU 服务（连续批处理、KV Cache 管理）和 llama.cpp 类本地运行时（CPU、消费级 GPU、可移植）之间按硬件选择；硬件预算要算三本内存账：权重、随上下文和并发增长的 KV Cache、激活与工作区，还要留余量；服务入口负责认证、限流、token 上限、超时取消、背压和版本记录；最上层是可观测与验收，看首 token 延迟、P95、KV 占用，在业务集上比较高精度和量化版本，并能回滚到已知组合](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/llm-open-source-deployment-stack-anim.dark.png)
*图：模型文件只是部署栈的一层；硬件预算、服务控制和验收共同决定能否上线。*

以两类常见路线为例：

- **vLLM 类 GPU 服务**：面向数据中心 GPU 与多请求调度，提供连续批处理、KV Cache 管理及 HTTP 服务能力；当前功能与兼容模型应以[官方文档](https://docs.vllm.ai/en/stable/)为准。
- **llama.cpp 类本地运行时**：强调 CPU、消费级 GPU 和多平台可移植性，适合本地、边缘或小规模服务；其 `llama-server` 提供包括聊天补全在内的 HTTP 接口，具体端点和参数以[服务器文档](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md)为准。

二者不是严格替代关系。选择时看目标硬件、支持的架构与量化格式、批处理、前缀缓存、并行策略、监控、升级成本，而不是只比较单请求 tokens/s。

## Ollama 和 llama.cpp：先对齐配置，再比较性能

Ollama 提供模型管理、请求服务和加载调度；llama.cpp 提供本地推理能力及 `llama-server`、`llama-bench` 等工具。两者的产品层次和运行配置不同，不能只凭工具名称判断谁更快，也不能假定所有 Ollama 模型、硬件路径都使用同一种后端。框架选型先区分本地交付便利、细粒度推理控制和多用户吞吐，再结合实际支持的模型与设备验证。

| 比较条件 | 应记录什么 | 不对齐会产生什么误判 |
| --- | --- | --- |
| 模型与数值配置 | 同一权重版本、量化、上下文长度、KV 精度及输出限制 | 把模型或显存占用差异当成框架差异 |
| 硬件与卸载 | CPU/GPU 型号、后端、线程、GPU 层数与实际驻留位置 | 把 CPU 回退或混合卸载当成工具固有性能 |
| 请求状态 | 固定输入长度、输出长度、并发、缓存命中与冷/热启动 | 把加载时间、排队或缓存收益混进推理速度 |
| 观测口径 | 加载耗时、首 token 延迟、生成速率、端到端 P95、内存峰值 | 用单请求 token/s 推断多用户服务体验 |

例如在同一台机器上，两次运行即使都使用相同量化文件，只要一个模型驻留 GPU、另一个部分放在 CPU，比较结果也不能归因于包装层。Ollama 可用 `ollama ps` 检查实际驻留位置；并行请求所需内存与上下文配置有关，内存不足时还可能出现排队或模型卸载。`llama-bench` 可分别测 prompt processing 与 token generation，但它的局部基准仍需配合真实服务请求，补测加载、排队、流式首包及长尾。

因此面试回答应给出可复现实验配置、测量口径和业务约束。没有同条件数据时，可以说明工具职责与验证方法，不能给出“固定快几倍”或把本地单用户结果推广到线上负载。

## vLLM 为什么能提高服务吞吐

应把“同一请求生成得更快”和“同时接住更多请求”分开。[vLLM 官方功能说明](https://docs.vllm.ai/en/stable/)列出了分页 KV 管理、连续批处理、分块 Prefill、前缀缓存、优化内核和图执行等能力；并非每个模型、硬件或版本都能同时使用。

| 优化位置 | 具体改变 | 应验证的边界 |
| --- | --- | --- |
| KV 分配 | PagedAttention 用逻辑块到物理块的映射按需分配，减少最大长度预留和碎片浪费 | 不减少每个 Token 的 K/V 元素；尾块仍有空槽 |
| 请求调度 | 连续批处理在迭代间让完成的请求退出、等待的请求加入，减少整批等待最长请求的空转 | 提高利用率不代表每个请求延迟都下降 |
| 长输入处理 | 分块 Prefill 把长输入拆成有预算的处理片段，缓解对 Decode 的干扰 | 块大小和调度预算影响首 Token 与逐 Token 延迟 |
| 重复前缀 | 复用已命中前缀的 KV，跳过对应 Prefill | 不缓存答案；不直接缩短新 Token 的 Decode 过程 |
| 执行与并行 | 适配的注意力/矩阵算子、图执行与张量等并行减少执行开销或扩展容量 | 图捕获、量化和并行通信都有适用条件与成本 |

例如同批请求 A 已结束、B 还需生成很久，连续批处理可把空出的预算交给 C，无须等 B 整段结束。这解释的是调度收益；KV 分块的地址映射见 [Token 与 KV Cache](./llm-token-context.md) 中的现有图例。[原始 PagedAttention 论文](https://arxiv.org/abs/2309.06180)中的吞吐提升属于其指定模型、硬件和对照实验，不能当成任意部署的固定倍数。

测试时固定版本、模型、硬件、输入/输出长度分布及并发，比较吞吐、排队、TTFT、逐 Token 时延和峰值显存。只有单请求时，批处理收益可能很小；缓存不命中时，也不能把速度变化归因于 Prefix Cache。
## 先算三本内存账

1. **权重**：近似为参数量乘每参数字节数，再加量化 scale、元数据和运行时开销；
2. **KV Cache**：随层数、KV 头维度、上下文长度、批量和并发增长；
3. **激活与工作区**：受预填充长度、批处理、算子实现和图编译影响。

还需预留驱动、框架、碎片和突发请求空间。仅用“模型文件大小小于显存”判断可运行会漏掉后两本账。长上下文与高并发都可能让 KV Cache 成为主瓶颈。

## 从进程到可用 API

生产入口至少需要：

- 请求体与 token 上限校验；
- 身份认证、租户隔离和速率限制；
- 超时、取消、排队上限与背压；
- 流式连接断开后的资源释放；
- 模型版本、模板版本和采样参数记录；
- 健康检查、优雅下线与过载保护。

许多运行时提供“兼容某 API”的接口，但兼容通常只覆盖部分字段。工具调用、结构化输出、usage 统计、流式事件、错误码和聊天模板都可能不同。应用侧应通过适配层隔离供应商语义，并用契约测试确认真正依赖的字段。

## 把 Prefill 与 Decode 分开：分别看请求、KV 和故障

Prefill 处理整段输入并生成后续推理需要的 KV Cache；Decode 利用已有上下文逐步生成后续 token。前者通常更偏计算密集，后者通常更受内存访问与 KV 管理影响。统一引擎里，新来的长输入可能干扰正在解码的请求；PD 分离让两类工作分别调度和扩容。[SGLang 的 PD 文档](https://docs.sglang.ai/advanced_features/pd_disaggregation.html)说明了这类干扰及其分离方案。

分离也增加了缓存握手、槽位安排与传输成本。模型版本、KV 布局、并行配置和传输后端必须兼容；网络慢或输入短时，这些成本可能抵消调度收益。不能仅因“用了 PD”就宣称吞吐提高。

![一次正常 PD 分离请求的逻辑阶段：调用方把请求发给网关，网关分别派发预填充给 P 节点、派发解码给 D 节点并预留 KV 槽位；P 与 D 握手后 P 把算好的 KV Cache 传给 D，D 在缓存就绪后逐 token 输出给网关，网关流式返回调用方](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/llm-pd-request-lifecycle-v1.dark.png)
*图：一次正常 PD 请求的逻辑阶段。具体的 D 节点选择、KV 槽位预留与并行时机依运行时版本和策略；此图不是某个面试项目的实际架构还原。*

以 SGLang 的网关/Router 为例，入口按模型与请求属性找到可用实例组，再结合负载、前缀亲和、会话约束和准入上限选择实例。PD 模式关联 P、D 两侧的请求，P 侧计算得到 KV，D 侧在必要缓存可用后继续解码；网关处理元数据与输出，向调用方返回结果。[网关说明](https://github.com/sgl-project/sglang/blob/main/sgl-model-gateway/README.md)与[路由生命周期](https://github.com/sgl-project/sglang/blob/main/sgl-router/ARCHITECTURE.md)给出了这些阶段，具体命令、策略和兼容能力应锁定部署版本再核对。

选择上游路由时，不能只轮询“请求数最少”的实例：一个长输入可能占用很多 P 侧计算，等待 KV 的请求也可能占住 D 侧容量。分别观察 P 的排队/未缓存输入量、D 的排队与 KV 容量，并用首 token 时延、逐 token 时延、拒绝率和超时率验收。Trace 要区分排队、P 计算、KV 握手/传输和首个 Decode；部分阶段可重叠，不把指标机械相加当作端到端耗时。

| 卡在哪一段 | 应观察的证据 | 当前请求的处理边界 |
| --- | --- | --- |
| P 不可用或一直排队 | 实例健康、排队长度、阶段进展与请求截止点 | 从新请求的可选集合移除故障实例；当前请求按有界错误或重试策略收敛 |
| KV 握手/传输未完成 | 两侧请求关联、传输状态、缓存就绪与等待超时 | 不把“P 算完”当成 D 已可用；失败时释放本次请求占用的状态 |
| D 故障或输出停滞 | 实例健康、已输出片段、进展与剩余预算 | 已输出后不能悄悄换一个生成结果拼接；明确结束错误或由上游决定重新开始 |

健康检查只说明实例是否可选，不证明某个请求成功。超时、取消和清理协议需按具体实现验证，不能把文档中的某个默认秒数当成业务总预算。推理未对外输出前，可在总预算内做有限重试；如果推理链还调用了有副作用的工具，工具结果未知时应查询原操作，不能随着模型重试再执行一次。一个请求失败也不应永久占住其他独立请求的队列。

## 安全边界

优先加载无需执行远程自定义代码的权重格式；对模型文件校验来源与哈希；在低权限容器或账户下运行服务；限制外网、文件系统和设备访问；不要把模型生成的工具参数直接执行。

模型服务器与业务授权必须分离。即使模型只在本地运行，Prompt Injection 仍可能通过文档或工具结果进入上下文。网络位置“在内网”不能替代输入校验、最小权限和人工审批。

## 可观测性与基准测试

至少记录：排队时间、首 token 延迟、端到端延迟、输入/输出 token、生成速度、并发、GPU/CPU/内存、KV Cache 命中与占用、取消率、OOM 和错误类型。日志应避免原样保存敏感 Prompt。

基准必须接近真实流量。分别测试短输入短输出、长输入短输出、短输入长输出和并发突发；预热后再测稳态，并同时报告 P50/P95/P99。vLLM 提供面向延迟、吞吐和服务压力的[基准命令](https://docs.vllm.ai/en/stable/benchmarking/cli.html)，但公开分数只有在硬件、版本、模型、dtype、长度分布和并发一致时才可比较。

## 上线验收清单

- 模型卡、许可证、来源和哈希已有记录；
- 架构、tokenizer、聊天模板与运行时版本锁定；
- 高精度与量化候选在业务集上完成回归；
- 权重、KV Cache、激活三类内存均有峰值余量；
- 并发、长上下文、取消和过载测试通过；
- API 适配层覆盖流式、错误和结构化输出差异；
- 认证、限流、最小权限和审计独立于模型；
- 可以回滚到已知模型与运行时组合。

## 小结

开源模型部署是一条从许可审查到生产验收的链路。先以业务任务和硬件预算筛选模型，再验证格式、tokenizer 与运行时兼容；量化要用真实任务评估，服务要补齐认证、背压、监控和回滚。能够启动只代表实验开始，能够在目标负载下稳定、合法、可观察地运行才算部署完成。

## 从 CUDA 执行到分布式梯度同步

[NVIDIA CUDA 编程模型](https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html)把 GPU kernel 的工作组织为线程、线程块与 grid。硬件执行与内存层级决定访存、同步和分支成本；框架调用 CUDA 并不表示应用作者编写过 kernel，也不能仅凭 GPU 型号推导吞吐。

训练资源估算须分别计权重、梯度、优化器状态和中间激活；推理常还要计 KV Cache。数据并行通常给每个进程一份模型、分配不同数据，反向得到局部梯度，再同步后更新。[PyTorch DDP 设计](https://docs.pytorch.org/docs/2.14/notes/ddp.html)说明 autograd hook 将就绪梯度组织为 bucket，按约定顺序进行 all-reduce，并等待必要通信完成，使对应参数使用一致的平均梯度。计算通信可重叠，但 collective 次序不一致可能挂起；DDP 不会自动替应用完成所有数据划分。

部署模型与训练模型要分开回答。推理引擎可比较 [vLLM](https://docs.vllm.ai/)、[TensorRT-LLM](https://nvidia.github.io/TensorRT-LLM/) 与 [llama.cpp](https://github.com/ggml-org/llama.cpp)，逐项核对具体版本的模型、硬件、量化、批处理与并行支持，再在固定输入长度和并发下测首 token、逐 token 时延、吞吐与错误。这里列选型入口，不宣称它们都支持同一模型或设备。

## 练一练

### 高频考点题 1：模型文件小于显存就能跑吗

一个模型权重文件 12 GB，显卡有 16 GB 显存。下面哪种判断正确？

- A. 一定能跑，还能支持任意并发
- B. 一定跑不了
- C. 不能只看文件大小，还要算 KV Cache、激活和运行时开销
- D. 只要开启量化，显存就一定够用

**答案：C。** 部署要算三本内存账：权重、KV Cache、激活与工作区，再给驱动、框架和突发请求留余量。长上下文和高并发时，KV Cache 往往成为主要瓶颈。

### 高频考点题 2：safetensors 和 GGUF

关于 safetensors 和 GGUF，下面哪种说法正确？

- A. safetensors 避免 pickle 式加载任意代码的风险，GGUF 常用于 llama.cpp
- B. 两者都是推理引擎
- C. 扩展名相同的模型文件，一定能在同一个运行时里跑
- D. GGUF 能运行任何模型架构

**答案：A。** 两者都是存权重的格式，不是推理引擎。safetensors 避免的是 pickle 式反序列化代码执行，不代表整个模型加载流程安全；例如 `trust_remote_code` 仍可能运行仓库中的自定义代码。能不能跑还要核对模型架构、tokenizer、聊天模板、量化类型和运行时版本，扩展名相同只说明容器相似。

### 高频考点题 3：代码开源等于能商用吗

一个模型的代码仓库是开源协议，能否推出它的权重可以随意商用？

- A. 能，代码采用开源协议，权重自然也是开源的
- B. 不能，权重许可证要单独看
- C. 能，只要不改模型
- D. 不能，所有开源模型都禁止商用

**答案：B。** 代码和权重的许可证可能不同，部署前要逐项核对模型卡和权重文件的许可证；涉及实际业务时应由有资质的人员确认。D 太绝对，很多模型允许商用。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [快手 AI 应用开发一面：Redis 高可用、模型部署与链路观测](../../../interview/kuaishou/ai/kuaishou-ai-26.md)
- [字节 AI 应用开发一、二面：规划、结构化输出与部署取舍](../../../interview/bytedance/base/bytedance-base-65.md)
- [字节 Agent 实习：推理、微调与工具编排](../../../interview/bytedance/base/bytedance-base-51.md)
- [字节红果后端日常实习二面：多渠道、记忆与 ReAct](../../../interview/bytedance/base/bytedance-base-92.md)
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
- [腾讯混元 AI 后台开发暑期实习一面：数据安全、OpenClaw 与并发手写](../../../interview/tencent/ai/tencent-ai-27.md)
- [腾讯混元后台开发二面：推理调度、队列与缓存故障](../../../interview/tencent/ai/tencent-ai-30.md)
- [字节 Agent：AI Coding、技能设计与模型工程](../../../interview/bytedance/base/bytedance-base-49.md)
<!-- interview-source-history:end -->

## 参考资料

- [Hugging Face Model Cards](https://huggingface.co/docs/hub/model-cards)
- [Safetensors Documentation](https://huggingface.co/docs/safetensors/main/index)
- [vLLM Documentation](https://docs.vllm.ai/en/stable/)
- [vLLM Benchmark CLI](https://docs.vllm.ai/en/stable/benchmarking/cli.html)
- [llama.cpp](https://github.com/ggml-org/llama.cpp)
- [llama.cpp HTTP Server](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md)
- [SGLang：PD Disaggregation](https://docs.sglang.ai/advanced_features/pd_disaggregation.html)
- [SGLang Model Gateway](https://github.com/sgl-project/sglang/blob/main/sgl-model-gateway/README.md)
- [SGLang Router Architecture](https://github.com/sgl-project/sglang/blob/main/sgl-router/ARCHITECTURE.md)

- [Ollama FAQ：模型驻留、并发和内存](https://docs.ollama.com/faq)
- [llama.cpp llama-bench 使用与基准口径](https://github.com/ggml-org/llama.cpp/blob/master/tools/llama-bench/README.md)
