分布式训练先问“把什么拆开”。数据并行拆样本，张量并行拆层内计算，流水线并行拆模型阶段。学习目标是沿参数归属、输入与通信解释三者，再依据显存和互联选择组合，而不把“用了多张卡”当作一种固定算法。

## 先分清训练需要保存什么

训练不仅保存参数，还需要梯度、优化器状态与激活；不同精度、优化器和实现的占用不同。模型参数放得下，不证明目标批次和序列长度的训练过程也放得下。先量各类状态与峰值，再决定扩吞吐还是降低单设备占用。[PyTorch 分布式概览](https://docs.pytorch.org/tutorials/beginner/dist_overview.html)分别介绍复制与分片训练原语。

![三种并行拆的东西不同：数据并行让每张卡持有完整模型、处理不同样本，再同步梯度；张量并行把同一层的矩阵拆到多张卡，同一批输入各算一半，每层都要通信合并；流水线并行按层把模型切成阶段，微批次的激活在阶段之间传递，前后阶段互相等待会产生气泡](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/distributed-training-parallelism-v1.dark.png)
*图：三栏分别拆样本、拆层内矩阵、拆模型阶段；通信发生的位置不同，对显存和互联的要求也不同。*

## 数据并行：同一模型处理不同样本

经典复制式数据并行让每个工作进程保存模型副本，处理不同样本并计算局部梯度，在优化器更新前同步梯度。它主要扩大样本吞吐；单份模型及训练状态本来放不下时，单纯复制不能解决。梯度累积、有效批次与学习率要按训练合同一起检查，不能只把卡数乘上去。

FSDP/ZeRO 类分片还会改变参数、梯度或优化器状态的归属，不能把所有“数据并行”都说成每卡始终持有完整状态；比较时明确所指是复制式 DDP 还是分片方案。

### DDP 具体同步什么

以常见的每 GPU 一个进程配置为例，每个 rank 持有模型副本，读取自己的样本并计算局部梯度。DDP 的 Reducer 通过 autograd hook 标记梯度就绪，将梯度组织为 buckets；桶就绪后发起异步 all-reduce，使部分通信与后续反向计算重叠，反向结束前等待必要同步完成。各副本从一致参数状态出发，取得一致的同步梯度后，各自执行相同优化器更新，因此不需要每一步把全部参数重新广播。[PyTorch 的 DDP 设计说明](https://docs.pytorch.org/docs/stable/notes/ddp.html)给出梯度桶、hook 与通信顺序。

DDP 主要同步梯度，不自动替应用把数据正确分给各 rank；采样器、每轮随机打乱、尾批和进程参与顺序仍需检查。全局有效批次通常与每卡批次、参与进程数和梯度累积步数共同相关，但不等长样本、不同 loss 归约或自定义通信会改变等价关系。应核对 loss 的 sum/mean、各 rank 样本贡献与累积中的同步时机，不能只说“梯度求平均就等于任意单卡大批次”。

所有参与者必须遵守一致的集体通信协议；分支导致某个 rank 缺少对应同步，可能挂起。同步 BatchNorm、未使用参数、混合精度及分片训练状态各有额外合同，不能从普通 DDP 推出。选型时测量计算/通信重叠与扩卡效率，而不是把 all-reduce 本身当成免费步骤。

## 张量并行：把同一层拆给多设备

矩阵乘法可以按行或列切分权重与中间值，多设备合作完成同一层，再按切分布局进行必要的通信。[PyTorch 张量并行教程](https://docs.pytorch.org/tutorials/intermediate/TP_tutorial.html)用线性层的行列分片展示布局如何决定通信；不是把任意矩阵切成几块就可省略结果合并。

张量并行能降低部分单设备参数与计算负担，但细粒度通信可能处在关键路径，互联带宽和延迟尤其重要。具体哪种 all-reduce/all-gather 取决于布局与算法，不能把一个集体通信名称当成所有张量并行层的必选步骤。

## 流水线并行：把模型分成阶段

不同设备拥有不同层或子模块，微批次依次跨阶段传递激活，反向传播传回相应梯度。[PyTorch 流水线教程](https://docs.pytorch.org/tutorials/intermediate/pipelining_tutorial.html)同时区分模型切分与微批次调度。

只运行一个微批次时，其他阶段可能等待；多个微批次交错推进能增加利用率，但启动、排空与阶段耗时不均仍会形成气泡。更多微批次不是免费收益，还涉及激活驻留、调度、通信和全局批次语义。

## 用同一张比较表做选型

| 方式 | 主要切分维度 | 主要通信/等待 | 优先核验 |
| --- | --- | --- | --- |
| 复制式数据并行 | 不同训练样本 | 梯度同步 | 模型状态是否单卡可容纳，有效批次是否合适 |
| 张量并行 | 层内张量与算子 | 层内或层间布局交换 | 互联和算子粒度是否支撑通信成本 |
| 流水线并行 | 层/阶段 | 激活、梯度与气泡 | 切分是否均衡，微批次调度是否正确 |

三者可以组合，组合后各并行组的含义与通信范围必须明确。测量相同模型、序列、批次、精度与硬件下的有效吞吐、峰值内存、通信时间和收敛，不给脱离任务的通用最优方案。

## 千卡任务变慢：先找慢阶段，再关联到设备

同步训练中，某个参与者迟迟没有准备好梯度，可能让同一通信组中的其他参与者等待；[DDP 设计说明](https://docs.pytorch.org/docs/stable/notes/ddp.html)描述了梯度桶就绪、异步 all-reduce 与等待完成的关系。但整体慢不能直接推断为坏 GPU：数据读取、CPU 争抢、样本长度不均、通信链路、检查点写入和阶段切分都可能成为瓶颈。下面是场景题的备考设计，不是某个真实集群的实施结果。

先建立任务、rank、并行组、Pod/进程、节点、GPU UUID（使用 MIG 时还有实例身份）的映射，并记录重启与重新调度后的生效时间。rank 是进程身份，不是永久 GPU 编号；张量并行、数据并行和流水线不同阶段也不应混成一个平均值比较。

在相同配置和可比较的迭代窗口中，分解数据等待、前向、反向、通信与优化器更新，比较组内各 rank 的耗时分布和相对偏离，先缩小到持续异常的阶段与节点。GPU 默认异步执行，CPU 侧函数返回时间不一定是 GPU 完成时间；精细测量使用对应设备计时或有界 profiler，避免为每次测量插入全局同步，反过来改变性能。设备事件计时也需等待事件完成，见 [PyTorch CUDA 异步执行与计时](https://docs.pytorch.org/docs/stable/notes/cuda.html#asynchronous-execution)。PyTorch Profiler 支持 CPU/CUDA 活动与周期性采集，记录 shape、stack 等选项还会增加开销，应先对疑似 rank 和同组对照采短窗口。[PyTorch Profiler](https://docs.pytorch.org/docs/stable/profiler.html)

| 观察到的信号 | 下一步验证 | 不能直接得出的结论 |
| --- | --- | --- |
| 某 rank 数据等待长、GPU 空闲 | 数据分片、存储延迟、CPU 与预处理队列 | GPU 一定损坏 |
| 多个 rank 的通信阶段都很长 | 对齐同一通信组的就绪时刻，再查网络与互联 | 等待最长的 rank 就是源头 |
| 某设备相同计算持续更慢 | 核对工作量、频率、温度、功耗限制与硬件错误 | 一次低利用率就是硬件故障 |
| 某流水线阶段持续积压 | 阶段工作量、激活传输、微批次与调度 | 任意 rank 都应该耗时相同 |

例如同组其他 rank 先进入 collective，另一个 rank 因读取数据迟到，等待方的通信计时反而可能更长。因此应找“谁最晚准备好、前一阶段在做什么”，而不是按通信耗时排第一名就换卡。疑似网络瓶颈再结合 NIC/RDMA、PCIe/NVLink 等可用信号；硬件隔离与替换应由获准运维在保存证据和可恢复检查点后处理，跨节点对照实验仍要控制数据与配置。

### 硬件采集架构怎样支持定位

训练埋点负责回答“哪个 rank 的哪一步慢”，节点采集负责回答“当时资源与设备发生了什么”，调度元数据把两类信号关联起来。GPU 遥测可用 DCGM Exporter 暴露 Prometheus 格式指标；它支持 systemd、容器或 Kubernetes DaemonSet 部署，Kubernetes 映射可从 kubelet pod-resources socket 获取 Pod、namespace、container 信息。它不会自动知道训练框架的 rank 和并行组，这部分映射仍需训练启动器或调度系统提供。[NVIDIA DCGM Exporter](https://docs.nvidia.com/datacenter/dcgm/latest/gpu-telemetry/dcgm-exporter.html)

![训练进程上报阶段耗时，GPU节点的DCGM及主机采集器提供设备与资源信号，分片采集存储与调度映射共同支持按rank到GPU的关联诊断；硬件遥测不直接等于慢节点根因](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/distributed-training-parallelism-straggler-telemetry-v1.dark.png)
*图：训练耗时、硬件遥测和调度映射缺一不可；查询关联不会自动给出根因。*

每个选中的 GPU 节点部署受限的采集器，按硬件和驱动实际支持情况选择利用率、显存、温度、功耗、频率、设备错误与互联信号，并补 CPU、内存、磁盘和网络观测；不是所有 GPU、驱动和 MIG 模式都提供相同字段。[DCGM Exporter 指标说明](https://docs.nvidia.com/datacenter/dcgm/latest/reference/dcgm-exporter-metrics.html)列出字段、实体身份与支持边界。上线前验证版本兼容、所需设备/挂载与权限、字段含义和不可用值，再灰度评估采集开销，不能无条件部署最高权限或把缺失值填成健康的零。

大规模场景可按集群或节点分片抓取和存储，设定采集频率、保留期、时钟与时间窗口约定；全量保留轻量趋势，详细 profile 按需采集。受控标签保留定位必要的节点和 GPU 身份，短命任务/rank 映射控制保留期限，step ID、原始异常与大段 trace 不作为无限增长的指标标签。NVIDIA 的部署文档也要求限制 workload label 的范围，避免时间序列膨胀。监控采集器存活、抓取失败、数据新鲜度及队列/存储背压；看板数据缺失不等于设备正常。

先用历史片段或受控故障验证“数据加载慢、计算慢、通信慢、遥测断链”能否区分，再衡量定位耗时、误报和训练额外开销；原场景没有给出实际数值，不能承诺固定秒数定位或某个通用采集周期。

## 练一练

### 高频考点题 1：三种并行各拆什么

下面哪组对应关系是正确的？

- A. 数据并行拆模型层，张量并行拆样本，流水线并行拆优化器
- B. 数据并行拆样本，张量并行拆层内计算，流水线并行拆阶段
- C. 三者都是拆样本，只是通信方式不同
- D. 数据并行拆层内矩阵，张量并行拆模型阶段，流水线并行拆样本

**答案：B。** 数据并行让各设备处理不同样本；张量并行把同一层的矩阵切给多设备；流水线并行按层或阶段切分，微批次依次传递激活。

### 高频考点题 2：DDP 同步的是什么

用 PyTorch DDP 做复制式数据并行时，各 rank 之间主要同步的是什么？

- A. 训练样本本身，确保每张卡读到相同数据
- B. 每层的中间激活，保证各卡前向结果一致
- C. 局部梯度，更新前做 all-reduce
- D. 什么都不同步，各卡独立训练后取最好的一份

**答案：C。** DDP 让每个 rank 持有模型副本、各算局部梯度，通过分桶的异步 all-reduce 同步梯度，使各副本保持一致。数据怎样分给各 rank 要由采样器负责（A），同步激活是流水线或张量并行的事（B）。

### 高频考点题 3：单卡放不下模型时

一个模型的参数和训练状态在单卡上都放不下。只用复制式数据并行（每卡一份完整模型）能解决吗？

- A. 能，卡越多，每张卡分到的显存占用就越小
- B. 能，只要开梯度累积
- C. 不能，但换更大的 batch 就可以
- D. 不能，每卡仍要存完整状态

**答案：D。** 复制式数据并行扩的是样本吞吐，每卡仍保存完整模型与训练状态，单卡放不下时加卡也没用。要降单卡占用，得用 FSDP/ZeRO 类分片或张量、流水线并行。梯度累积和更大 batch 都不减少模型状态（B、C）。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [MiniMax 平台研发二面：可观测性、节点权限与训练排障](../../../interview/minimax/ai/minimax-ai-2.md)
- [阿里云后端与 Agent 二面：领域建模、训练并行与 Java 基础](../../../interview/alibaba/ai/alibaba-ai-28.md)
- [腾讯音乐 QQ音乐 NLP 实习：Attention、RAG 与多模态三轮面试](../../../interview/tencent-music/ai/tme-ai-2.md)
- [华为后训练与强化学习实习一面：分类模型、训练并行与排序](../../../interview/huawei/ai/huawei-ai-4.md)
<!-- interview-source-history:end -->

## 参考资料

- [PyTorch：Profiler、CPU/CUDA活动与采集开销](https://docs.pytorch.org/docs/stable/profiler.html)
- [NVIDIA：DCGM Exporter部署、采集与工作负载映射](https://docs.nvidia.com/datacenter/dcgm/latest/gpu-telemetry/dcgm-exporter.html)
- [NVIDIA：DCGM Exporter指标与实体支持边界](https://docs.nvidia.com/datacenter/dcgm/latest/reference/dcgm-exporter-metrics.html)
- [PyTorch：CUDA异步执行与设备计时](https://docs.pytorch.org/docs/stable/notes/cuda.html#asynchronous-execution)

- [PyTorch：Distributed Overview](https://docs.pytorch.org/tutorials/beginner/dist_overview.html)
- [PyTorch：Tensor Parallelism](https://docs.pytorch.org/tutorials/intermediate/TP_tutorial.html)
- [PyTorch：Pipeline Parallelism](https://docs.pytorch.org/tutorials/intermediate/pipelining_tutorial.html)
- [PyTorch：DDP 设计说明](https://docs.pytorch.org/docs/stable/notes/ddp.html)
