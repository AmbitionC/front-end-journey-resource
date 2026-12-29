![CI/CD 安全流水线与制品晋级。提交走 PR 和分支保护；构建只做一次，得到制品；然后跑单元测试和 Agent 评测（evals）；安全扫描检查依赖漏洞和泄露的密钥；SBOM 记录组件清单，provenance 记录构建来源，按可信签名验证制品完整性。制品存进仓库，用 digest 固定、不可变；同一个制品依次晋级到 staging、经过人工审批、再到 production，各环境不重新构建，只换配置，密钥从密钥管理服务取。生产出问题时若数据和配置兼容，可回退上一个已验证的签名制品](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/cicd-secure-artifact-promotion-v3.dark.png)
*图：构建只做一次，经过测试、扫描、签名后，同一个不可变制品逐级晋级到生产；在数据与配置兼容时，出问题回退到上一个已验证的签名制品。*

---

CI/CD 流水线将代码从 `git push` 到生产部署的全过程自动化，让 Agent 服务团队能高频、安全地发布新版本。对 AI/Agent 工程师而言，CI/CD 不仅跑单元测试，还要在流水线中内嵌模型评测（Evals），让每次变更都经过质量门控。

## 核心概念对比

| 概念 | 触发 | 终点 | 是否自动上线 |
|---|---|---|---|
| CI（持续集成 Continuous Integration） | 每次 push/PR | 构建产物（Docker 镜像） | 否 |
| CD（持续交付 Continuous Delivery） | CI 通过后 | 制品推送到 Registry，可一键部署 | 否（人工审批） |
| CD（持续部署 Continuous Deployment） | CI 通过后 | 直接发布到生产 | 是 |

三者是递进关系：先做好 CI，才能做 Continuous Delivery，最终演进到 Continuous Deployment。需要人工生产审批的团队可采用 **持续交付**——staging 自动上线，production 保留人工审批。

## CI/CD 核心价值

[NIST SSDF（SP 800-218）](https://csrc.nist.gov/pubs/sp/800/218/final) 将安全准备、软件保护、受保护生产和漏洞响应纳入开发生命周期，扫描只是其中一个控制点。


- **快速反馈**：PR 提交后更早知道覆盖的检查是否失败（时间随实际测试与排队而变），而不是合并后才发现。
- **减少人工操作**：打包、推送镜像、SSH 登录服务器部署……这些重复操作全部消除。
- **保证质量门控**：将关键检查设置为必需条件，失败时阻断依赖的部署；覆盖不足仍可能漏过缺陷。

## 完整流水线示意

[SLSA v1.2](https://slsa.dev/spec/v1.2/) 用 provenance 和构建保证描述制品来自何处、由什么构建过程产生；安全发布应晋级同一份可验证制品，而不是在每个环境重新构建。


```mermaid
flowchart LR
    A[git push / PR] --> B[lint & typecheck]
    B --> C[unit tests]
    C --> D{Agent 评测\nEvals}
    D -- pass --> E[docker build & push]
    D -- fail --> X[❌ 阻断]
    E --> F[deploy staging]
    F --> G[smoke test]
    G --> H{人工审批\nRequired Reviewer}
    H -- approved --> I[deploy production]
    H -- rejected --> Y[不晋级，保留现网]
```

## GitHub Actions 完整示例

以下是 Node.js/TypeScript Agent 服务的教学 workflow 骨架，要求仓库已有测试、评测 fixture、构建和远端受控部署脚本；未执行或部署。演示同一 digest 晋级与隔离秘密；签名、SBOM、验证和回滚需接入团队现有标准，不因这个骨架自动获得。

```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

# 同一服务生产晋级串行，避免互相覆盖；不取消在途部署。
concurrency:
  group: ci-cd-${{ github.ref }}
  cancel-in-progress: false

env:
  REGISTRY: registry.cn-hangzhou.aliyuncs.com
  IMAGE_NAME: myorg/agent-api

jobs:
  # ---- Stage 1: 代码质量检查 ----
  lint-and-test:
    name: Lint & Test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v3
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: '22'  # 示例版本；生产固定受支持的精确 patch
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint
        run: pnpm lint

      - name: Type check
        run: pnpm typecheck

      - name: Unit tests
        run: pnpm test --coverage

  # ---- Stage 2: Agent 自动评测（Evals）----
  evals:
    name: Agent Evals
    needs: lint-and-test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v3
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: '22'  # 示例版本；生产固定受支持的精确 patch
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Run fixture evals
        run: pnpm eval:fixture
        # 任何 PR 使用不含秘密的固定样例，真实供应商评测只在受信任提交受控执行。
      - name: Live eval (trusted main only)
        if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        run: pnpm eval

  # ---- Stage 3: 构建 & 推送 Docker 镜像 ----
  build-and-push:
    name: Build & Push Image
    needs: evals
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    outputs:
      image-digest: ${{ steps.build.outputs.digest }}
    steps:
      - uses: actions/checkout@v4

      - uses: docker/setup-buildx-action@v3

      - name: Login to Aliyun ACR
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ secrets.REGISTRY_USERNAME }}
          password: ${{ secrets.REGISTRY_PASSWORD }}

      - name: Build and push
        id: build
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ---- Stage 4: 部署 Staging ----
  deploy-staging:
    name: Deploy to Staging
    needs: build-and-push
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.STAGING_HOST }}
          username: deploy
          key: ${{ secrets.STAGING_SSH_KEY }}
          script: |
            set -eu
            export API_IMAGE='${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}@${{ needs.build-and-push.outputs.image-digest }}'
            docker pull "$API_IMAGE"
            docker compose -f /opt/app/docker-compose.yml up -d --no-deps api
            /opt/app/verify-release.sh "$API_IMAGE"  # 现有受控检查：实际容器 digest、就绪及 smoke

  # ---- Stage 5: 部署 Production（需人工审批）----
  deploy-production:
    name: Deploy to Production
    needs: [build-and-push, deploy-staging]
    runs-on: ubuntu-latest
    environment:
      name: production        # 在 GitHub Repo → Settings → Environments 中配置 Required reviewers
      url: https://api.example.com
    steps:
      - name: Deploy to production
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.PROD_HOST }}
          username: deploy
          key: ${{ secrets.PROD_SSH_KEY }}
          script: |
            set -eu
            export API_IMAGE='${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}@${{ needs.build-and-push.outputs.image-digest }}'
            docker pull "$API_IMAGE"
            docker compose -f /opt/app/docker-compose.yml up -d --no-deps api
            /opt/app/verify-release.sh "$API_IMAGE"
```

远端 compose 文件中的 api.image 必须使用 `image: "${API_IMAGE:?required}"` 并在发布前配置 Registry 认证，实际 verify-release.sh 必须拒绝错误 digest/未就绪/烟测失败；这里仅调用既有受控检查，不假称已实现。生产 required reviewers 需要在仓库环境保护中实际配置。生产镜像还应验证签名/来源，回滚针对已通过验证的前一 digest 且兼容数据和配置变化。各 Actions 的版本标签仅便于阅读，真实安全流水线应固定可信完整 commit SHA。

## 环境管理：dev / staging / production

多环境策略是 CI/CD 最重要的实践之一。

```
代码仓库分支策略：
  feature/* → 开发者本地 dev 环境测试
  main      → 同一不可变制品部署 staging 验证，通过后人工审批晋级 production
```

**staging 的核心价值**：用生产级别的配置（脱敏合成或经授权隔离测试数据、受限测试 LLM 凭据；不默认复制生产用户数据）验证功能，发现只有在生产环境才能复现的问题，比如环境变量缺失、模型响应格式变更等。

## Secret 管理

Agent 服务有大量 API Key 需要保护，包括 LLM 服务的密钥。

**GitHub Secrets 配置路径**：`Repo → Settings → Secrets and variables → Actions`

| Secret 名称 | 用途 |
|---|---|
| `ANTHROPIC_API_KEY` | Claude API 调用（eval 步骤） |
| `OPENAI_API_KEY` | OpenAI API 调用（eval 步骤） |
| `REGISTRY_USERNAME` | 阿里云 ACR / DockerHub 登录用户名 |
| `REGISTRY_PASSWORD` | 阿里云 ACR / DockerHub 密码或 Token |
| `STAGING_SSH_KEY` | 部署到 staging 服务器的 SSH 私钥 |
| `PROD_SSH_KEY` | 部署到 production 服务器的 SSH 私钥 |

在 YAML 中通过 `${{ secrets.KEY_NAME }}` 引用，GitHub Actions 会尝试遮蔽注册的 Secret，但编码、截断或其他形式的值不一定被覆盖。不得输出秘密或把它交给不可信 PR/依赖。**永远不要在 YAML 文件中硬编码任何密钥。**

## 部署策略对比

| 策略 | 原理 | 优点 | 缺点 | 适用场景 |
|---|---|---|---|---|
| 滚动更新 Rolling Update | 逐步替换旧实例 | 成本低，无需双倍资源 | 回滚慢，短暂新旧版本共存 | 大多数 API 服务 |
| 蓝绿部署 Blue-Green | 维护两套环境，流量一次性切换 | 流量可快速切回；仍取决于健康、数据/Schema兼容及连接排空 | 资源成本翻倍 | 对可用性要求高的服务 |
| 金丝雀发布 Canary | 先对小比例流量（5%~10%）上线新版本 | 风险可控，可实时观察指标 | 配置复杂，需要流量分发能力 | 大流量、高风险变更 |

## Agent 服务专项：自动化评测（Evals）作为 CI 步骤

将 Evals 内嵌到 CI 流水线是 AI 工程的核心实践。示例评测脚本：

```typescript
// scripts/eval.ts
import { runEvals } from './evals/runner';

const PASS_THRESHOLD = 0.85; // 示例固定评测口径分数，不默认等于准确率

async function main() {
  const result = await runEvals({
    testCases: './evals/cases/*.json',
    model: (() => { const id = process.env.EVAL_MODEL; if (!id) throw new Error('EVAL_MODEL required'); return id; })(), // 由受控配置固定验证过的模型版本
  });

  console.log(`Eval score: ${result.score} (threshold: ${PASS_THRESHOLD})`);

  if (!Number.isFinite(result.score) || result.score < PASS_THRESHOLD) {
    console.error('Eval failed: score below threshold, blocking deploy');
    process.exit(1); // 非 0 退出码让 GitHub Actions Job 失败
  }

  console.log('Eval passed ✓');
}

main();
```

每次 PR 使用固定 fixture 评测覆盖的行为；可信 main 上再按预算使用真实模型评测，不能据有限阈值保证所有用户场景不退化。

## 常见误区与最佳实践

**误区 1：直接向 main 分支 push 代码**
绕过了 PR review 和 CI 检查，任何一个破坏性改动都会直接部署到生产。应通过 Branch Protection Rule 强制要求 PR + CI 通过后才能合并。

**误区 2：不做 staging 测试，直接从 CI 推到 production**
staging 环境就是用来发现"只有在生产配置下才会出现的问题"的。跳过 staging 等于用生产环境做测试。

**误区 3：把 LLM API Key 写在代码或 Dockerfile ENV 中**
Dockerfile 中的 `ENV` 指令会被打入镜像层，任何拉到镜像的人都能提取密钥。应在运行时通过环境变量注入，或使用 Secrets Manager。

**误区 4：eval 只在本地跑**
模型行为具有随机性和版本依赖性，本地通过不代表 CI 环境通过。将 evals 放入 CI 流水线才能保证每次部署前都有稳定的质量基线。

## 面试要点

- **CI 和 CD 的区别**：CI 是持续集成（每次提交自动验证），CD 分持续交付（人工审批后部署）和持续部署（全自动上线）。面试时区分清楚这三个概念。
- **如何防止 Secret 泄漏**：使用平台 Secret 机制（GitHub Secrets）存储，YAML 中通过变量引用，日志主动避免输出敏感值，平台遮蔽只作辅助，定期轮换，绝不 hardcode。
- **蓝绿部署 vs 滚动更新**：蓝绿部署同时保有两套环境、流量一次性切换、流量回退可能较快但成本增加，数据状态需另行恢复；滚动更新逐步替换实例、成本低但回滚需要时间。
- **Agent CI/CD 的特殊性**：相比普通后端服务，需要在 CI 中加入 Evals 步骤，用量化指标（准确率、延迟、token 消耗）作为部署质量门控，防止模型退化。
- **数据库迁移与部署顺序**：先确认新旧代码可共存，通常先扩展兼容 Schema，再切代码、回填与校验，最后才收缩旧字段；不能盲目把破坏性迁移放到发布前。

## 练一练

### 高频考点题 1：三个概念的关系

CI、持续交付、持续部署三者的关系是？

- A. 三者互不相关，可以只做其中任意一个
- B. 持续部署是最基础的，CI 是最高级的
- C. 递进关系，先做好 CI 才能做后两者
- D. 三个名字说的是同一件事

**答案：C。** 持续交付是随时可以发布，持续部署是自动发布到生产。

### 高频考点题 2：staging 的价值

staging 环境的核心价值是？

- A. 给开发者随便试验，不用和生产一致
- B. 用接近生产的配置在上线前验证
- C. 替代生产环境对外提供服务
- D. 存放历史版本的备份

**答案：B。** 配置和生产差异越大，staging 的验证意义越小。

### 高频考点题 3：质量门控

CI 流水线里 lint 失败了，应该怎样？

- A. 记一条警告，继续部署
- B. 只阻断生产，staging 照常部署
- C. 自动跳过 lint，下次再修
- D. 阻断后续步骤

**答案：D。** 在该流水线中关键 lint 失败阻断依赖的发布步骤；无关诊断仍可运行。通过既有检查不证明不存在未知缺陷。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [商米运维工程师校招一二面：K8s 架构、Pod 重启排查与 AI 运维](../../../interview/sunmi/base/sunmi-base-1.md)
<!-- interview-source-history:end -->

## 参考资料

- [SLSA Specification v1.2](https://slsa.dev/spec/v1.2/)
- [NIST SP 800-218 Secure Software Development Framework](https://csrc.nist.gov/pubs/sp/800/218/final)
