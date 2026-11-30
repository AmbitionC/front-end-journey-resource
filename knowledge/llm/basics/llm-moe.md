混合专家模型（Mixture of Experts，MoE）把 Transformer 中部分稠密前馈网络替换为多个“专家”，再由路由器为每个 token 选择少数专家。它的目标是扩大总参数容量，同时避免每个 token 都计算全部参数。

## 从稠密 FFN 到稀疏专家

在稠密 Transformer 中，每层的每个 token 都经过同一套 FFN。MoE 层包含 $E$ 个专家 $f_1,\ldots,f_E$，路由器输出分数并选择 top-$k$ 专家：

$$
y=\sum_{i\in\operatorname{TopK}(g(x))}p_i(x)f_i(x)
$$

如果共有 64 个专家而每个 token 只激活 2 个，模型可以拥有很大的总参数量，但单 token 只使用其中一部分。这里要区分：

- **总参数（total parameters）**：保存所有专家所需的容量；
- **激活参数（active parameters）**：一次 token 前向实际参与计算的参数；
- **计算量**：还包含注意力、路由、通信和其他稠密层，不能只用 active/total 比例推导。

## token 如何被路由

![MoE 层的路由。稠密 Transformer 里每个 token 都经过同一个 FFN；MoE 层有多个专家，路由器（一个小线性层）对每个 token 算出专家 logits，softmax 后选 top-1 或 top-2，把 token 发给选中的少数专家，再按门控分数加权合并输出。所以总参数大、但每个 token 只激活一小部分参数。专家分工是训练中学出来的，不是人工规定的数学专家或代码专家。负载均衡很关键：大多数 token 涌向少数专家会让热门专家超出容量、其他专家学不到数据、设备等最慢的分片，训练时用每专家容量上限和负载均衡损失约束，超出容量时可跳过专家计算或重路由。专家分布在不同 GPU 上，token 要先 all-to-all 通信再传回，瓶颈可能从计算变成通信。评估时要和相同推理预算的稠密模型比，而不是和相同总参数比](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/llm-moe-routing-experts-v3.dark.png)
*图：路由器按 token 计算门控分数，选择少数专家并加权合并；负载均衡与跨设备通信决定实际效率。*

路由器通常是一个小型线性层。对每个 token 计算专家 logits，softmax 后选 top-1 或 top-2。专家并非由人手工规定“数学专家”“代码专家”；即使分析中能观察到某些分工，它们也可能按语法、位置、语言或更抽象模式专业化。

[Switch Transformer](https://jmlr.org/papers/v23/21-0998.html) 使用简化的 top-1 路由来降低通信与实现复杂度，并通过辅助损失鼓励 token 更均匀地分配给专家。top-1 计算少，top-2 通常有更多冗余和表达能力，选择取决于质量与系统预算。

## 负载均衡为何关键

如果大多数 token 都涌向少数专家，会出现三个问题：热门专家超出容量、其他专家学不到数据、设备等待最慢分片。

训练系统通常设置每个专家的 capacity，并加入 load-balancing loss。超过容量时，具体处理取决于路由实现：[Switch Transformer 第 2.2 节](https://www.jmlr.org/papers/volume23/21-0998/21-0998.pdf)跳过溢出 token 的专家计算，并让其表示沿残差连接传递；该论文附录 B 还讨论了尝试重路由的变体。固定形状缓冲中的 padding 用来补齐未占满的槽位，不能解决容量溢出。容量、路由策略与辅助损失都影响质量和吞吐；辅助损失过强又可能迫使路由平均化，牺牲有价值的专业分工。

路由还可能在训练早期不稳定。噪声、路由器精度、初始化和 batch 构成都可能造成 expert collapse，因此需要同时观察每个专家的 token 数、丢弃率、路由熵和分域质量。

## MoE 的系统成本

专家通常分布在不同 GPU 上，token 先按路由结果做 all-to-all 通信，再把专家输出传回原设备。于是 MoE 的瓶颈可能从矩阵乘法转为网络带宽、负载不均和小批量 kernel 效率。

此外，总权重仍需存储或分片。即使每个 token 只激活少数专家，单机部署也未必能放下全部模型；低 batch 推理还可能无法充分摊薄路由与通信开销。因此“同 active 参数的 MoE 与稠密模型成本一样”通常不成立。

## 常见架构变化

[DeepSeekMoE](https://arxiv.org/abs/2401.06066) 将专家切分得更细，并引入始终激活的 shared experts，让通用知识与路由专家承担不同角色。[Mixtral 8x7B](https://arxiv.org/abs/2401.04088) 在每个 token 上选择 8 个 FFN 专家中的 2 个，展示了开放权重稀疏模型在多任务和长上下文上的实践。

这些数字不能直接横向比较：专家大小、共享参数、注意力层、激活数、训练 token 和推理实现都不同。选型时应比较目标任务质量、首 token 延迟、每 token 延迟、吞吐、显存和集群拓扑，而不是只比总参数。

## DeepSeek 的路由细节：先限定版本

“DeepSeek MoE”不是一份永不变化的配置。早期 DeepSeekMoE 强调细粒度专家与共享专家隔离；DeepSeek-V2、V3 的路由及负载均衡又有差异。未给版本的问题应先说明边界，下面以 **DeepSeek-V3 原始 671B 配置**及其官方参考推理实现为例，不把这些常数推广到所有 DeepSeek 版本。

![DeepSeek-V3原始671B参考配置：Token经线性层和sigmoid得原始分数s；选择路径用s加偏置先保留8组中的4组再选8个专家；权重路径按选中索引从原始s取值并归一化乘2.5；8个专家的加权输出再与共享专家输出相加](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/llm-moe-v3-router-v2.dark.png)
*图：沿两条路径读：偏置影响所选索引，输出权重取自未加偏置的分数；共享专家另行对同一输入计算。*

[官方 `config_671B.json`](https://github.com/deepseek-ai/DeepSeek-V3/blob/main/inference/configs/config_671B.json)指定 MoE 层有 256 个路由专家、1 个共享专家，每个 Token 激活 8 个路由专家；另有前 3 层采用稠密 FFN。共享专家对所有 Token 计算，不占这 8 个路由名额。路由过程可以按[官方 `Gate` 与 `MoE` 实现](https://github.com/deepseek-ai/DeepSeek-V3/blob/main/inference/model.py)逐步理解：

1. 对 Token 隐藏状态做线性投影，V3 该配置用 sigmoid 得到每个专家的原始亲和分数 $s_i$。
2. 在**选择路径**上加专家偏置，按 $s_i+b_i$ 比较候选。这一偏置用于调整被选机会，与最后乘到专家输出上的权重分开。
3. 该配置把路由专家分为 8 组，先保留 4 组；参考实现以各组校正分数最高的两项之和给组打分，再屏蔽未保留的组。随后从可选专家中选全局 top-8。分组限制是控制路由范围的机制，不能凭组编号直接推断实际 GPU 拓扑。
4. 选定索引后，回到**未加偏置的原始分数**取出这 8 个 $s_i$，归一化，再乘配置中的 `route_scale=2.5`，形成路由输出权重。不能把 $s_i+b_i$ 直接当作输出权重。
5. 将被选专家的加权输出求和，再加共享专家的输出，得到该 MoE 子层结果。

若用 $S$ 表示最终选中的专家集合，这段权重逻辑可写成 $w_i=2.5\,s_i/\sum_{j\in S}s_j$，$i\in S$。这是对上述配置参考实现的概括，不是所有 MoE 的统一门控公式。

[DeepSeek-V3 官方说明](https://github.com/deepseek-ai/DeepSeek-V3)将其主要负载均衡方案称为 auxiliary-loss-free。应把这个名称限定在相应均衡机制上，不能推成“所有训练目标里完全没有辅助项”，更不能从参考**推理**代码反推出完整训练损失或训练基础设施。回答版本不明的题目时，先讲共享/路由专家、稀疏选择、均衡与通信，再明确自己展开的是哪个版本，避免把 V2 的路由与 V3 的 sigmoid、偏置选择机制混用。

## 怎样评估一个 MoE 系统

- **能力**：与相同推理预算的稠密基线比较，而非只与相同总参数比较；
- **路由健康**：专家负载、capacity overflow、token drop、路由稳定性；
- **性能**：不同 batch/序列长度下的计算、all-to-all 时间和设备利用率；
- **稳健性**：多语言、领域迁移和极端输入是否挤占同一专家；
- **部署**：权重分片、故障恢复、量化和专家并行是否受运行时支持。

## 常见误区

- **每个专家都有可读职业标签**：专家分工由优化产生，往往是分布式和难解释的。
- **总参数越大，每次推理越贵**：MoE 的优势正是稀疏激活，但存储和通信仍受总规模影响。
- **active 参数相同就性能相同**：注意力、路由、内核和网络拓扑都会改变成本。
- **负载越平均越好**：均衡是系统约束，不应压过任务所需的专业化。
- **MoE 自动优于稠密模型**：训练数据、基础架构和部署规模不足时，复杂度可能不划算。

## 小结

MoE 用路由器为每个 token 激活少数专家，把“模型容量”与“单 token 计算”部分解耦。真正的工程难点在负载均衡、容量管理、跨设备通信和评估口径。理解 total 与 active 参数的区别，是正确解读 MoE 能力和成本的第一步。

## 练一练

### 高频考点题 1：总参数和激活参数

一个 MoE 模型每层有 64 个专家，每个 token 只激活 2 个。下面哪种说法正确？

- A. 推理成本和同等总参数的稠密模型一样
- B. 只需要加载被激活的 2 个专家，其余权重可以不存
- C. 总参数决定存储，激活参数是单 token 参与计算的部分
- D. 激活参数相同的 MoE 和稠密模型，速度一定相同

**答案：C。** MoE 把模型容量和单 token 计算部分解耦。但全部专家仍要存储或分片（B 错），而注意力、路由、all-to-all 通信和内核效率都会改变实际成本，所以 A、D 都不成立。

### 高频考点题 2：负载不均的后果

如果大部分 token 都被路由到少数几个专家，会带来什么问题？

- A. 没有影响，路由器会自动给热门专家扩容
- B. 热门专家超载，其他专家学不到，整体被最慢的拖住
- C. 只会让模型变快
- D. 只影响推理，不影响训练

**答案：B。** 负载不均会造成容量溢出（token 被丢弃或重路由）、冷门专家训练不足，以及跨设备等待。所以训练时通常设专家容量并加负载均衡损失，但损失过强又会压掉有用的分工。

### 高频考点题 3：MoE 的系统瓶颈

专家分布在多张 GPU 上时，MoE 推理和训练常见的新瓶颈是什么？

- A. token 按路由做 all-to-all 通信，带宽和负载不均成瓶颈
- B. 注意力层被完全移除，改由专家层承担所有计算
- C. 不再需要显存
- D. 每个专家都有可读的职业标签，需要人工维护

**答案：A。** token 要先发到所选专家所在设备，再把输出传回，瓶颈可能从计算转到通信、负载不均和小批量内核效率。注意力层仍在（B），总权重仍占显存（C），专家分工由优化产生，通常难以解释（D）。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
<!-- interview-source-history:end -->

## 参考资料

- [Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity](https://jmlr.org/papers/v23/21-0998.html)
- [DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models](https://arxiv.org/abs/2401.06066)
- [Mixtral of Experts](https://arxiv.org/abs/2401.04088)
- [DeepSeek-V3：官方模型说明](https://github.com/deepseek-ai/DeepSeek-V3)
- [DeepSeek-V3：671B 参考配置](https://github.com/deepseek-ai/DeepSeek-V3/blob/main/inference/configs/config_671B.json)
- [DeepSeek-V3：Gate 与 MoE 参考推理实现](https://github.com/deepseek-ai/DeepSeek-V3/blob/main/inference/model.py)
