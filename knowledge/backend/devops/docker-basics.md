![Docker 镜像只读，容器在其上增加独立可写层。同一容器停止或重启仍保留该层，删除容器才会失去该层的数据；Volume 将需要保留的数据放在容器层之外。Linux 容器共享所在运行环境的内核，用 namespace 隔离视图，用 cgroup 管理资源。多阶段构建只把所需产物和运行依赖复制到最终镜像。](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/docker-image-container-runtime-layers-v3.dark.png)
*图：镜像是只读层叠加，容器在上面加一层可写层；运行时靠 namespace 和 cgroup 隔离，这里的 Linux 容器共享运行它们的 Linux 内核（Docker Desktop 可运行在 Linux VM 中），持久数据放在 Volume。*

---

Docker 将应用文件和依赖打包成镜像，并用容器运行时创建隔离进程，从而减少环境漂移。它不能消除宿主内核、CPU 架构、外部服务和配置差异，因此稳定交付仍需要锁定镜像、声明配置并在目标环境验证。

## 容器 vs 虚拟机：本质区别

[Docker 容器概念文档](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/) 将容器描述为隔离进程及其运行所需文件；多个容器共享宿主机内核，因此隔离模型不同于完整虚拟机。


很多人把容器和虚拟机混为一谈，但二者在架构层面截然不同。

| 维度 | 容器（Container） | 虚拟机（VM） |
|---|---|---|
| 隔离机制 | Linux namespace + cgroups，共享宿主机内核 | Hypervisor（KVM/VMware），每个 VM 含独立 OS 内核 |
| 启动代价 | 不必为每个容器引导独立内核；实际时间含应用初始化 | 需要启动 guest OS；具体时间取决于配置和恢复方式 |
| 分发内容 | 应用、依赖与所需用户态文件，可共享镜像层 | 包含 guest OS 磁盘内容；实际大小依镜像而定 |
| 性能成本 | 文件系统、网络、资源限制等仍可能引入成本 | 虚拟化、设备与存储实现影响成本；无通用损耗百分比 |
| 隔离强度 | 进程级，通常比独立内核边界少一层，具体强度受配置影响 | OS 级，独立内核边界，仍受虚拟机管理器与配置影响 |
| 适用场景 | 微服务、CI/CD、Agent 服务部署 | 强隔离要求、不同内核版本需求 |

容器的本质是：在同一个 Linux 内核上，通过 **namespace** 实现进程/网络/文件系统隔离，通过 **cgroups** 限制 CPU/内存资源，而非独立的操作系统。

## Docker 核心概念

[OCI Runtime Specification](https://github.com/opencontainers/runtime-spec/blob/main/spec.md) 规定容器配置、文件系统与生命周期的运行时接口；Docker 镜像构建和 OCI runtime 执行是相邻但不同的责任层。


在深入实践前，先理清五个核心概念的关系：

| 概念 | 说明 |
|---|---|
| **Image（镜像）** | 只读模板，包含应用代码、运行时、依赖、配置，由 Dockerfile 构建而来 |
| **Container（容器）** | 镜像的运行实例，相互隔离，可启动/停止/删除，可类比为"进程" |
| **Registry（仓库）** | 存储和分发镜像的服务，如 Docker Hub、阿里云 ACR、GitHub Container Registry |
| **Volume（卷）** | 容器外的持久化存储；命名卷通常在普通容器删除后保留，但显式删除卷、相关 prune 或宿主故障仍可丢失数据 |
| **Network（网络）** | 容器间通信的网络；同一用户自定义 bridge 网络可按容器名发现，默认 bridge 的解析行为不同 |

## Dockerfile 指令详解

Dockerfile 描述构建步骤；`RUN`、`COPY` 等文件系统操作产生文件变化，`CMD`、`ENV` 等主要配置镜像元数据，不能把每条指令都理解成新增文件系统层。[Dockerfile 参考](https://docs.docker.com/reference/dockerfile/)。

```dockerfile
# Node.js 单包项目示意；实际锁定受支持版本及镜像 digest。
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
ENV NODE_ENV=production
# 只声明监听端口，不会自动发布到宿主机。
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

构建期 `RUN` 执行命令，`CMD` 提供运行期默认命令。使用 exec 形式的 `ENTRYPOINT ["node"]` 与 `CMD ["dist/index.js"]` 时，`docker run my-app other.js` 会用 `other.js` 替换 CMD 参数；只有 CMD 而没有 ENTRYPOINT 时，末尾参数会替换整个默认命令。不要混用两种合同。[ENTRYPOINT 与 CMD](https://docs.docker.com/reference/dockerfile/#understand-how-cmd-and-entrypoint-interact)。

## 多阶段构建：TypeScript Node.js 应用示例

多阶段构建允许从构建阶段选择性复制文件；是否真的剔除开发依赖，取决于最终复制了什么，不能只看有几个 `FROM`。下面假定单包项目有同步的 `package-lock.json`、`npm run build` 生成 `dist/`、所有运行所需包都在 `dependencies`，不涉及 workspace 或额外静态资源。示例未实际构建，项目有原生模块或资源文件时需补齐对应构建和运行要求。

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# 单独安装运行依赖，避免把编译器等开发依赖复制到最终镜像。
FROM node:22-alpine AS production-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY package.json ./
COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER appuser
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

最终阶段只保留运行所需依赖、包元数据和编译产物，镜像大小由实际依赖与基础镜像决定，没有通用压缩倍率。[Docker 多阶段构建](https://docs.docker.com/build/building/multi-stage/)与[npm ci 的 omit 配置](https://docs.npmjs.com/cli/v11/commands/npm-ci)分别说明选择性复制和省略开发依赖。

## .dockerignore 的重要性

`.dockerignore` 决定哪些文件被排除在 build context 之外。build context 是 `docker build` 命令传给 Docker daemon 的本地文件集合——如果包含 `node_modules`，每次构建都会传输几百 MB 的无用数据。

```
# .dockerignore
node_modules
.git
dist
*.log
.env
.env.*
coverage
.DS_Store
```

**务必排除**：`node_modules`（镜像内会重新安装）、`.env`（含敏感配置）、`.git`（源码历史无需进入镜像）。

## 镜像分层（Layer）原理与缓存优化

Docker 镜像用只读层组织文件变化，容器在其上增加可写层。构建缓存还要核对指令及其输入；上游缓存失效会影响后续步骤。仅说“最终内容相同就必然命中”不充分。

```
FROM node:22-alpine                     ← 选择基础镜像
WORKDIR /app                            ← 设置后续工作目录
COPY package.json package-lock.json ./  ← 依赖清单与锁文件
RUN npm ci                              ← 清单及上游不变时可复用
COPY . .                                ← 应用代码变更较频繁
RUN npm run build                       ← 编译产物
```

**黄金原则**：变更频率低的指令靠前，变更频繁的指令靠后。`COPY . .` 要放在 `RUN npm ci` 之后，否则每次改一行代码都会重新安装全部依赖。

## Dockerfile 构建流程

```mermaid
flowchart LR
    A[Dockerfile\n+ build context] -->|docker build| B[Image\n多层 Layer 叠加]
    B -->|存储到| C[(Registry\nDocker Hub / ACR)]
    C -->|docker pull| D[本地 Image]
    B -->|docker run| E[Container\n运行实例]
    D -->|docker run| E
    E -->|docker commit| B
```

## 常用 Docker 命令速查

```bash
# ---- 镜像操作 ----
docker build -t my-agent:1.0 .          # 构建镜像
docker images                            # 列出本地镜像
docker rmi my-agent:1.0                  # 删除镜像
docker pull node:22-alpine               # 从 Registry 拉取
docker tag my-agent:1.0 my-registry/my-agent:1.0
docker push my-registry/my-agent:1.0    # 推送到 Registry
docker image inspect my-agent:1.0       # 查看镜像详情（包含层信息）

# ---- 容器生命周期 ----
# -p 是宿主机端口:容器端口；从当前环境传入变量值。
docker run -d \
  -p 3000:3000 \
  -e OPENAI_API_KEY \
  --name my-agent \
  my-agent:1.0

docker ps                                # 查看运行中容器
docker ps -a                             # 包含已停止容器
docker logs -f my-agent                  # 实时跟踪日志
docker exec -it my-agent sh             # 进入容器调试
docker stop my-agent && docker rm my-agent

# ---- 资源清理 ----
docker system df                         # 先查看占用，不执行删除
# 清理仅在确认待删容器、镜像与卷无保留需求/备份后独立批准。
# docker system prune                    # 会删除未使用对象，交互确认
# docker volume prune                    # 可能删除未使用卷，影响恢复数据
```

## Agent 服务容器化实践

将 LangChain / LlamaIndex Agent 服务打包为 Docker 镜像时，有几个特殊考量：

**1. 向量模型与大文件处理**

避免将模型权重文件打入镜像（可能几 GB），改为运行时从对象存储（OSS/S3）下载，或通过 Volume 挂载：

```bash
docker run -d \
  -v /data/models:/app/models \
  -e MODEL_PATH=/app/models/embedding \
  -e OPENAI_API_KEY \
  -e TAVILY_API_KEY \
  -p 8080:8080 \
  my-langchain-agent:1.0
```

**2. 敏感配置注入**

API Key 等敏感信息绝不写入 Dockerfile 或提交到镜像。开发环境用 `--env-file .env`，生产环境通过 Kubernetes Secret 或专用秘密管理注入，优先受控文件/短期凭据；环境变量仍可能被有容器检查权限者读取：

```bash
# 开发环境
docker run --env-file .env my-agent:1.0

# 生产环境（通过 K8s Secret 挂载）
# 在 K8s manifest 中引用 Secret，不在镜像内硬编码
```

**3. 健康检查（Healthcheck）**

Agent 服务通常有初始化阶段（加载模型、连接向量库）。可用 HEALTHCHECK 报告容器健康状态；具体编排系统是否据此等待或恢复，需按其合同配置，不能自动等同于 readiness probe。下例假定镜像安装了 curl，且应用实现对应健康接口：

```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1
```

## 安全最佳实践

**非 root 用户运行**：使用 `USER` 降低进程权限，并结合 capability、挂载与运行时配置控制权限。容器并非完整安全边界；不能将所有容器逃逸都概括为必然获得宿主机 root。示例：

```dockerfile
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser
```

**选择合适的基础镜像**：按受支持的运行时、所需系统库、补丁与调试方式比较 Alpine、Debian 或 distroless 等方案。Alpine 基础层的大小不等于整个 Node.js 镜像大小，musl 与原生依赖也需要兼容性验证；不能只按某个固定 MB 数选择。

**镜像扫描**：推送前扫描已知漏洞：

```bash
docker scout cves my-agent:1.0   # Docker 内置扫描
# 或使用 trivy
trivy image my-agent:1.0
```

## 常见误区与面试要点

**常见误区**

- **在容器内存储状态**：同一容器停止或重启会保留可写层，删除容器才会失去该层数据；`tmpfs` 又有不同生命周期。需要跨容器替换保留的数据使用 Volume、合适挂载或外部存储，并独立设计备份。[Docker 存储](https://docs.docker.com/engine/storage/)。
- **镜像体积过大**：`RUN` 会生成文件系统变化，`apt install` 后不 `rm -rf /var/lib/apt/lists/*` 会留下包缓存。若把构建工具和完整依赖留在最终镜像，便可能携带运行不需要的编译器、devDependencies 等内容；多阶段是控制最终内容的一种手段。
- **使用 `latest` 标签**：`latest` 是可变标签，不能保证可重现性。具体版本标签也可能更新；需要锁定相同镜像内容时使用 digest，并有计划地更新安全补丁。
- **把 `.env` 文件 COPY 进镜像**：`docker history` 可以查看每一层的变更，敏感文件一旦进入镜像便难以彻底清除。

**最佳实践清单**

- 多阶段构建，分离构建环境与运行环境
- 编写 `.dockerignore`，排除 `node_modules`、`.git`、`.env`
- 合理排列 Dockerfile 指令顺序，最大化缓存命中
- 非 root 用户运行容器进程
- 按运行库兼容性、补丁和调试需求选择合适基础镜像
- 锁定所需镜像内容并维护更新计划，不能仅靠版本标签实现不可变交付
- API Key 等敏感信息通过受控运行时秘密注入，绝不写入镜像/命令行参数/日志

**面试要点**

- **容器 vs VM 本质区别**：共享内核（namespace + cgroups）vs Hypervisor 虚拟化，决定了启动速度、镜像体积、隔离强度的差异
- **多阶段构建的作用**：构建产物与运行时分离，最终镜像只含必要文件，减小体积和攻击面
- **镜像层缓存机制**：层按内容寻址，构建缓存还核对指令与输入；指令顺序影响缓存复用，依赖清单和锁文件单独 COPY 是标准优化手段
- **ENTRYPOINT 与 CMD 的区别**：ENTRYPOINT 定义容器主进程，CMD 提供可覆盖的默认参数；两者配合使用实现灵活的容器入口
- **容器数据持久化**：Volume（由 Docker 管理，适合生产）vs Bind Mount（绑定宿主机目录，适合开发调试）

## 练一练

### 高频考点题 1：容器和虚拟机

容器和虚拟机最本质的区别是？

- A. 容器更安全，虚拟机更不安全
- B. 共享宿主内核，靠 namespace 隔离
- C. 容器只能运行 Linux 程序，虚拟机只能运行 Windows
- D. 两者没有区别

**答案：B。** 典型 VM 有独立 guest 内核；Linux 容器共享运行环境的内核。具体开销和安全强度仍取决于实现与配置。

### 高频考点题 2：多阶段构建

Node.js 应用使用多阶段构建，主要好处是？

- A. 构建速度一定更快
- B. 可以跳过测试
- C. 可选择只保留产物与运行依赖
- D. 镜像可以在 Windows 上直接运行

**答案：C。** 必须在最终阶段只复制需要的文件；把完整构建依赖复制过去不会自动删除开发依赖。

### 高频考点题 3：.dockerignore

`.dockerignore` 里务必排除哪个文件？

- A. package.json
- B. src 目录
- C. Dockerfile
- D. .env

**答案：D。** .env 含密钥，进了 build context 就可能被打进镜像；node_modules 也应排除。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 Agent 实习：异步消息、上下文与容器隔离](../../../interview/bytedance/base/bytedance-base-41.md)
- [腾讯 WXG Agent 一面：项目演示、单调队列与消息一致性](../../../interview/tencent/ai/tencent-ai-35.md)
<!-- interview-source-history:end -->

## 参考资料

- [Docker: What is a container?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)
- [OCI Runtime Specification](https://github.com/opencontainers/runtime-spec/blob/main/spec.md)
- [Docker：存储与容器层生命周期](https://docs.docker.com/engine/storage/)
- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Docker：多阶段构建](https://docs.docker.com/build/building/multi-stage/)
- [npm ci：锁文件与 omit](https://docs.npmjs.com/cli/v11/commands/npm-ci)
