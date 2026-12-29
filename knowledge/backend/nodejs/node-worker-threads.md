![Node Worker Threads 线程池与消息通道。主线程运行事件循环，CPU 密集任务（大 JSON 解析、embedding 计算、图像处理、压缩）会阻塞它，所以分发给固定大小的 worker 池复用，而不是每个任务新建 worker（初始化 V8 实例开销大）。任务排队，空闲 worker 取任务，通过 MessagePort 返回结果；池要处理超时、取消、worker 崩溃后替换。数据有三条通道：structured clone 默认复制一份，大数据有复制开销；transfer ArrayBuffer 转移所有权，零拷贝，原线程不能再用；SharedArrayBuffer 双方共享同一块内存，需要 Atomics 同步。worker 适合 CPU 密集的 JavaScript，普通异步 I/O 用 Node 自身的异步机制即可，不需要 worker。worker 之间不共享全局变量](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/node-worker-thread-pool-messaging-v2.dark.png)
*图：主线程只分发任务和收结果，CPU 密集的计算交给固定大小的 worker 池；数据按开销从高到低可以复制、转移或共享。*

---

Node.js 的异步 API 很适合让主线程在等待 I/O 时继续处理其他事件，但长时间 CPU 计算——例如文本分词、图像处理或本地数值任务——仍会阻塞事件循环。`worker_threads` 可以把这类 JavaScript 计算转移到独立线程；是否获益取决于任务粒度、数据传输和线程池调度成本。

## CPU 密集任务对事件循环的威胁

[Node.js `worker_threads` 文档](https://nodejs.org/api/worker_threads.html) 明确 worker 适合 CPU 密集型 JavaScript，普通异步 I/O 通常直接使用 Node 的异步 API 更合适；频繁任务还应池化以摊薄启动成本。


Node.js 主线程同时负责运行 JavaScript 代码和驱动事件循环（Event Loop）。一旦主线程被同步计算占据，所有等待中的 I/O 回调、计时器、HTTP 请求都无法得到调度：

```typescript
import http from 'http';

// 模拟 CPU 密集型任务：计算 1000 个向量的余弦相似度
function computeCosineSimilarityBatch(vectors: number[][]): number[] {
  const base = vectors[0];
  return vectors.slice(1).map(v => {
    const dot = v.reduce((sum, val, i) => sum + val * base[i], 0);
    const magA = Math.sqrt(base.reduce((s, x) => s + x * x, 0));
    const magB = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
    return dot / (magA * magB);
  });
}

const server = http.createServer((req, res) => {
  if (req.url === '/compute') {
    // 假设这里耗时 300ms — 在这 300ms 内所有其他 HTTP 请求全部卡住
    const vectors = generateRandomVectors(1000, 1536); // 本例设定的向量维度
    const similarities = computeCosineSimilarityBatch(vectors);
    res.end(JSON.stringify({ count: similarities.length }));
  } else {
    res.end('ok'); // 在 /compute 处理期间，这个响应也会被延迟 300ms
  }
});
```

## 三种并发方案对比

Node.js 提供三种跨越单线程限制的方式，各有适用场景：

| 维度 | Worker Threads | Child Process | Cluster |
|---|---|---|---|
| **内存共享** | 支持 `SharedArrayBuffer` | 不支持（独立进程内存） | 不支持（独立进程内存） |
| **通信方式** | `postMessage`（结构化克隆）| IPC 管道（序列化/反序列化）| IPC 管道 |
| **启动成本** | 低（线程级）| 高（进程级，需 fork）| 高（进程级）|
| **隔离性** | 弱（共享进程内存，线程共享进程资源；普通未捕获异常终止该 Worker，进程级致命故障仍可能影响全进程）| 强（独立进程地址空间，子进程异常退出通常不直接终止父进程）| 强 |
| **适用场景** | CPU 密集、频繁通信、共享大数据 | 运行独立脚本、沙箱执行、调用外部工具 | HTTP 服务多核负载均衡 |
| **Node.js 版本** | v10.5+（稳定 v12+）| 所有版本 | v0.6+ |

**选型原则：**
- 需要共享大型内存（如向量矩阵）→ Worker Threads + SharedArrayBuffer
- 需要独立执行外部脚本 → Child Process；不受信任代码还必须有操作系统级权限与资源隔离，进程本身不是沙箱
- 需要水平扩展 HTTP 服务利用多核 → Cluster（或更推荐 PM2/容器编排）

## Worker 生命周期与基础通信

```mermaid
sequenceDiagram
    participant M as 主线程 (Main Thread)
    participant W as Worker Thread

    M->>W: new Worker('./worker.js', { workerData })
    Note over W: 加载脚本，初始化 V8 实例
    W-->>M: 'online' 事件（Worker 就绪）
    M->>W: worker.postMessage(task)
    Note over W: 执行 CPU 密集计算
    W-->>M: parentPort.postMessage(result)
    M->>W: worker.terminate()（可选，强制终止）
    W-->>M: 'exit' 事件（exitCode）
```

### workerData 与 parentPort

`workerData` 是创建 Worker 时传入的初始化数据（结构化克隆；普通对象是本线程可修改的副本，SharedArrayBuffer 等仍按共享语义传递）；`parentPort` 是 Worker 内部与主线程通信的双向消息端口：

```typescript
// worker.ts — Worker 线程执行的脚本
import { workerData, parentPort, isMainThread } from 'worker_threads';

// 防止 Worker 脚本被直接运行
if (isMainThread) {
  throw new Error('这个文件只能作为 Worker 脚本运行');
}

interface WorkerInput {
  vectors: number[][];
  baseVector: number[];
}

interface WorkerOutput {
  similarities: number[];
  computeTimeMs: number;
}

function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magA = Math.sqrt(a.reduce((s, x) => s + x * x, 0));
  const magB = Math.sqrt(b.reduce((s, x) => s + x * x, 0));
  return dot / (magA * magB);
}

// 从 workerData 获取初始化参数
const { vectors, baseVector } = workerData as WorkerInput;

const start = Date.now();
const similarities = vectors.map(v => cosineSimilarity(baseVector, v));
const computeTimeMs = Date.now() - start;

// 计算完成后通知主线程
parentPort!.postMessage({ similarities, computeTimeMs } satisfies WorkerOutput);
```

```typescript
// main.ts — 主线程
import { Worker } from 'worker_threads';
import path from 'path';

function runVectorWorker(
  vectors: number[][],
  baseVector: number[]
): Promise<{ similarities: number[]; computeTimeMs: number }> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(path.resolve(__dirname, './worker.js'), {
      workerData: { vectors, baseVector },
    });

    let gotResult = false;
    worker.on('message', (result) => { gotResult = true; resolve(result); });
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (!gotResult) reject(new Error(`Worker 未返回结果，退出码: ${code}`));
    });
  });
}

// 主线程保持响应，Worker 在后台计算
async function handleRequest(vectors: number[][], baseVector: number[]) {
  console.log('开始向量计算，主线程继续处理其他请求...');
  const result = await runVectorWorker(vectors, baseVector);
  console.log(`计算完成，耗时 ${result.computeTimeMs}ms，结果数: ${result.similarities.length}`);
  return result;
}
```

## SharedArrayBuffer 与 Atomics

`postMessage` 使用结构化克隆（Structured Clone）传输数据，传输大型数组时会有复制开销。`SharedArrayBuffer` 允许主线程和 Worker 线程共享同一块内存，配合 `Atomics` 进行原子操作避免竞争条件：（参见 [HTML structured clone algorithm](https://html.spec.whatwg.org/multipage/structured-data.html#structured-cloning)）

```typescript
import { Worker, isMainThread, workerData, parentPort } from 'worker_threads';

const VECTOR_DIM = 1536;
const VECTOR_COUNT = 1000;

if (isMainThread) {
  // 分配共享内存：Float32Array，每个向量 1536 个 float32
  const sharedBuffer = new SharedArrayBuffer(
    VECTOR_COUNT * VECTOR_DIM * Float32Array.BYTES_PER_ELEMENT
  );
  const sharedVectors = new Float32Array(sharedBuffer);

  // 主线程填充数据（实际场景来自数据库或文件）
  for (let i = 0; i < sharedVectors.length; i++) {
    sharedVectors[i] = Math.random();
  }

  // Worker 可以直接读取共享内存，无需复制数据
  const worker = new Worker(__filename, {
    workerData: {
      sharedBuffer,     // 传递 SharedArrayBuffer 引用（零拷贝）
      vectorCount: VECTOR_COUNT,
      vectorDim: VECTOR_DIM,
    },
  });

  worker.on('message', (result: { topK: number[] }) => {
    console.log('Top-K 相似向量索引:', result.topK);
  });

} else {
  // Worker 线程：直接访问共享内存，无需反序列化
  const { sharedBuffer, vectorCount, vectorDim } = workerData as {
    sharedBuffer: SharedArrayBuffer;
    vectorCount: number;
    vectorDim: number;
  };

  const vectors = new Float32Array(sharedBuffer);
  const baseVector = vectors.slice(0, vectorDim); // 第一个向量作为查询向量

  const similarities: Array<{ index: number; score: number }> = [];
  for (let i = 1; i < vectorCount; i++) {
    const v = vectors.slice(i * vectorDim, (i + 1) * vectorDim);
    const dot = baseVector.reduce((sum, val, j) => sum + val * v[j], 0);
    // 简化：假设已归一化，直接用点积作为余弦相似度
    similarities.push({ index: i, score: dot });
  }

  similarities.sort((a, b) => b.score - a.score);
  const topK = similarities.slice(0, 10).map(s => s.index);

  parentPort!.postMessage({ topK });
}
```

**`Atomics` 的使用场景：** 当多个线程需要对共享内存中的同一位置进行读-改-写操作时，`Atomics.add`、`Atomics.compareExchange` 等单个原子操作不可分割；复合业务不变量还需要恰当的同步协议，Atomics 不会自动消除所有数据竞争。

## 线程池模式（Thread Pool Pattern）

为每个任务创建新 Worker 的开销较大（需要初始化 V8 实例），生产环境应使用**线程池**复用 Worker：

```typescript
import { Worker } from 'worker_threads';
import path from 'path';

interface Task<T, R> {
  data: T;
  resolve: (result: R) => void;
  reject: (error: Error) => void;
}

class WorkerPool<T, R> {
  private workers = new Set<Worker>();
  private queue: Task<T, R>[] = [];
  private idleWorkers: Worker[] = [];
  private active = new Map<Worker, Task<T, R>>();
  private closed = false;

  constructor(
    private readonly workerScript: string,
    private readonly poolSize: number
  ) {
    if (!Number.isInteger(poolSize) || poolSize < 1) throw new RangeError('Invalid pool size');
    for (let i = 0; i < poolSize; i++) this.addWorker();
  }

  private addWorker(): void {
    const worker = new Worker(path.resolve(this.workerScript));
    this.workers.add(worker);

    worker.on('message', (result: R) => {
      const task = this.active.get(worker);
      if (!task) return; // 本例约定每个任务恰有一条结果消息
      this.active.delete(worker);
      task.resolve(result); // 先结清当前 worker 的任务
      if (!this.closed) {
        this.idleWorkers.push(worker);
        this.dispatch();
      }
    });

    let failure: Error | undefined;
    worker.on('error', (err) => { failure = err; });
    worker.on('exit', (code) => {
      this.workers.delete(worker);
      this.idleWorkers = this.idleWorkers.filter(w => w !== worker);
      const task = this.active.get(worker);
      this.active.delete(worker);
      const err = failure ?? new Error(`Worker exited: ${code}`);
      task?.reject(err);
      if (this.closed) return;
      // 无任务也退出通常意味着脚本启动/生命周期错误；停止池避免无限重建
      if (!task) { void this.destroy(); return; }
      try { this.addWorker(); this.dispatch(); }
      catch { void this.destroy(); }
    });

    this.idleWorkers.push(worker);
  }

  private dispatch(): void {
    while (!this.closed && this.idleWorkers.length && this.queue.length) {
      const worker = this.idleWorkers.pop()!;
      const task = this.queue.shift()!;
      this.active.set(worker, task);
      try { worker.postMessage(task.data); }
      catch (err) {
        this.active.delete(worker);
        task.reject(err as Error);
        this.idleWorkers.push(worker);
      }
    }
  }

  run(data: T): Promise<R> {
    if (this.closed) return Promise.reject(new Error('Pool closed'));
    return new Promise<R>((resolve, reject) => {
      this.queue.push({ data, resolve, reject });
      this.dispatch();
    });
  }

  async destroy(): Promise<void> {
    if (this.closed) return;
    this.closed = true;
    const err = new Error('Pool closed');
    for (const task of this.queue.splice(0)) task.reject(err);
    for (const task of this.active.values()) task.reject(err);
    this.active.clear();
    await Promise.allSettled([...this.workers].map(w => w.terminate()));
  }
}

// 使用示例：Agent 服务中的向量计算线程池（worker 单独编译）
const vectorPool = new WorkerPool<number[][], number[]>(
  './vector-worker.js',
  4 // 示例值，按真实可用并行度和内存测量
);
// vector-worker.ts 单独文件：用 parentPort.on('message', ...) 接收每个任务，
// 每个任务只 postMessage 一条结果，不能复用上节仅处理 workerData 的一次性脚本。
```

> 生产场景推荐使用成熟的线程池库如 `piscina`，它提供完整的任务队列、Worker 健康检查和负载均衡功能。

## AI Agent 服务中的典型应用

在构建 AI Agent 后端时，以下场景特别适合 Worker Threads：

```typescript
// 场景：并行处理多个文档的 embedding 计算（本地模型）
import { Worker } from 'worker_threads';
import os from 'os';

interface EmbeddingTask {
  documentId: string;
  text: string;
}

interface EmbeddingResult {
  documentId: string;
  embedding: number[];
}

// 将大批量文档分片，分配给多个 Worker 并行处理
async function batchComputeEmbeddings(
  documents: EmbeddingTask[]
): Promise<EmbeddingResult[]> {
  if (documents.length === 0) return [];
  const workerCount = Math.min(Math.max(1, os.availableParallelism() - 1), documents.length);
  const chunkSize = Math.ceil(documents.length / workerCount);

  const chunks = Array.from({ length: workerCount }, (_, i) =>
    documents.slice(i * chunkSize, (i + 1) * chunkSize)
  );

  const workerPromises = chunks
    .filter(chunk => chunk.length > 0)
    .map(
      chunk =>
        new Promise<EmbeddingResult[]>((resolve, reject) => {
          const worker = new Worker('./embedding-worker.js', {
            workerData: { documents: chunk },
          });
          let gotResult = false;
          worker.on('message', (result) => { gotResult = true; resolve(result); });
          worker.on('error', reject);
          worker.on('exit', code => {
            if (!gotResult) reject(new Error(`Worker exited before result: ${code}`));
          });
        })
    );

  const results = await Promise.all(workerPromises);
  return results.flat();
}
```

## 常见误解

**误解 1：Worker Threads 共享全局变量**
Worker 线程有独立的 V8 堆，`global` 对象、模块缓存、事件监听器完全隔离。可用消息传递进行克隆或受支持对象的所有权转移，也能通过 SharedArrayBuffer 显式共享字节。

**误解 2：Worker Threads 适合 I/O 密集型任务**
I/O 密集型任务应交给 Node.js 原生的异步 I/O（libuv 已经在后台处理），创建 Worker 处理 I/O 反而增加通信开销。Worker Threads 的价值在于 **CPU 密集型**计算。

**误解 3：Worker 中可以访问 `require.main`、`__dirname` 等**
Worker 脚本与普通模块相同，可以使用 `__dirname`、`__filename`。但 `isMainThread` 为 `false`，应使用它区分主线程和 Worker 环境。

**误解 4：`terminate()` 立即停止 Worker 执行**
`terminate()` 会尽快停止 Worker，但应等待返回的 Promise / exit 事件确认退出，不承诺同步终止、清理或回滚外部副作用。优雅退出应通过消息协商，让 Worker 自行退出。

## 最佳实践

- **使用 `piscina` 等成熟线程池库**：自己实现线程池容易出现任务泄漏和 Worker 状态管理问题。
- **避免传输大型对象**：`postMessage` 会深拷贝数据，传输 10 MB 的 JSON 有显著开销；改用 `SharedArrayBuffer` 或 `Transferable` 对象（`ArrayBuffer` 可转移所有权，零拷贝）。
- **线程池大小按可用并行度、任务与内存测定**：保留主线程和其他工作负载的调度余量；单核也应避免算出 0 个 worker。
- **Worker 脚本用 `isMainThread` 守护**：防止 Worker 脚本被误作为主脚本执行。
- **监控 Worker 健康状态**：监听 `exit` 事件，异常退出（非 0 退出码）时及时补充新 Worker。
- **TypeScript 项目中编译 Worker 脚本**：通常先编译为运行时可执行的 JavaScript；使用 TypeScript loader 时须按该 Node 版本配置入口/loader，不能把 workerData 当成执行代码的开关。

## 面试重点

1. **Worker Threads、Child Process、Cluster 三者的适用场景**：内存共享/通信频率/隔离需求是选型的三个维度。
2. **SharedArrayBuffer 为什么需要 COOP/COEP 头？** 浏览器环境中 Spectre 漏洞导致浏览器限制了 SAB，需要 `Cross-Origin-Opener-Policy` 和 `Cross-Origin-Embedder-Policy` 响应头（Node.js 环境无此限制）。
3. **如何实现 Worker 线程池？** 核心是维护空闲 Worker 队列和待处理任务队列，Worker 完成任务后检查队列并立即派发下一个任务。
4. **`postMessage` 的 Transferable 对象是什么？** `ArrayBuffer` 可以作为 Transferable 传输——转移后原线程失去所有权，目标线程获得，实现零拷贝。
5. **Worker Threads 中能使用所有 Node.js 模块吗？** 大部分可以，但 `cluster` 模块仅主线程有效；Worker 内的 `process.exit()` 只停止当前线程；主线程退出则是进程级行为。优雅退出仍应先清理任务、通信及外部资源。
6. **AI Agent 场景下为何需要 Worker Threads？** 本地 embedding 计算、向量相似度搜索、文本分词等 CPU 密集操作如果在主线程执行，会阻塞所有并发 LLM 请求的调度。

## 练一练

### 高频考点题 1：CPU 密集任务

Node.js 主线程跑一个耗时 5 秒的 CPU 计算，会怎样？

- A. 不影响其他请求，因为 Node.js 是异步的
- B. Node.js 会自动把它放到其他线程
- C. 事件循环被阻塞，其他请求都要等
- D. 只会让这一个请求变慢

**答案：C。** 异步只对 I/O 有效，CPU 计算会占住主线程。

### 高频考点题 2：选型

需要在独立进程执行外部脚本，并另加 OS 安全隔离，优先用哪种 Node 方式？

- A. Child Process
- B. Worker Threads
- C. 直接在主线程 eval
- D. Cluster

**答案：A。** 独立进程提供单独地址空间，但不保证不受信任代码的安全；共享大块内存的计算更适合 Worker Threads。

### 高频考点题 3：线程间共享内存

Worker 之间要共享一大块数据而不复制，可以用什么？

- A. SharedArrayBuffer
- B. workerData
- C. 全局变量
- D. 先 JSON.stringify 再通过 postMessage 传递

**答案：A。** 传递普通对象默认经过结构化克隆；SharedArrayBuffer 仍共享同一字节区，受支持的 ArrayBuffer 也可通过 transferList 转移而非共享。

## 参考资料

- [Node.js worker_threads API](https://nodejs.org/api/worker_threads.html)
- [HTML structured clone algorithm](https://html.spec.whatwg.org/multipage/structured-data.html#structured-cloning)
