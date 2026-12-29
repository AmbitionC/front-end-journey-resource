![Node Stream 管道与背压。数据按块从 Readable 经 Transform 流到 Writable，每一段都有按 highWaterMark 设定的内部缓冲区。Writable 的 write() 返回 false 表示缓冲达到或超过背压阈值，上游应暂停读取；Writable 把缓冲排空后触发 drain 事件，上游再恢复。这样快速的 Readable 不会压垮慢速的 Writable，块、缓冲及处理中间状态有界时可以控制内存峰值。pipe() 会处理背压但不会自动处理错误，也不会在失败时销毁其他流；推荐用 stream.pipeline()，它把错误传播给回调或 Promise，并在失败时按规范清理仍活跃的流，避免文件句柄泄漏](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/node-stream-backpressure-flow-v3.dark.png)
*图：沿 Readable → Transform → Writable 读取数据流；`write()` 返回 `false` 时上游暂停读取，`drain` 后恢复；需统一传播错误和按规则清理仍活跃的流，可用 `pipeline()`。*

---

将大文件整体读入内存会让峰值占用随文件大小增长，在内存受限的进程中可能触发 OOM；Stream 则通过分块、缓冲区和背压把占用约束在由 `highWaterMark` 与下游消费速率共同决定的范围内。它不会自动保证固定内存，但能为文件处理和 LLM 流式响应提供可控的 I/O 管道。

## 为什么 Stream 比整体读写更高效

传统“读全部 → 处理 → 写全部”模式会让内存峰值随数据量增长，而 Stream 以**块（chunk）**传递数据：生产者（Readable）产出 chunk，消费者（Writable）增量处理，无需等待完整数据。内存中排队的数据受各阶段 `highWaterMark`、对象模式、实现和下游速度共同影响；默认值也随流类型与 Node 版本变化。

在 AI Agent 服务中，这一特性直接对应两个场景：
- **LLM 流式响应**：模型 SDK/协议通常暴露事件、delta、chunk 或 async iterable；一个增量片段不保证刚好对应一个 token。应用可以把这些增量映射为 SSE、WebSocket 消息或其他响应块，不必强制转换成经典 Node Stream。
- **大规模向量文件处理**：处理百万行 embedding 文件时，流式读取 → Transform 解析 → 流式写入数据库，避免 OOM。

## 四种 Stream 类型

Node 同时提供维护者记录的 [WHATWG Web Streams API](https://nodejs.org/api/webstreams.html)；它与经典 Node Stream 的对象和背压接口不同，互操作时应使用官方适配方法而不是假定两者可直接混用。


| 类型 | 方向 | 可读 | 可写 | 典型示例 |
|---|---|---|---|---|
| `Readable` | 只读 | 是 | 否 | `fs.createReadStream`、HTTP 请求体、`process.stdin` |
| `Writable` | 只写 | 否 | 是 | `fs.createWriteStream`、HTTP 响应、`process.stdout` |
| `Duplex` | 双向独立 | 是 | 是 | TCP socket、`net.Socket`（读写缓冲区相互独立） |
| `Transform` | 双向转换 | 是 | 是 | `zlib.createGzip`、加密流、自定义解析器（读写共享内部状态）|

`Duplex` 和 `Transform` 的区别：Duplex 的读写两端相互独立（像一根双向管道中的两根独立水管），Transform 的写入端直接产生读取端的输出（像过滤器）。

## Flowing 模式与 Paused 模式

Readable Stream 对消费暴露 flowing/paused 两种模式，底层 `readableFlowing` 还区分初始 null、false 与 true 三种状态：

**Paused / 非 flowing 模式**：初始 `readableFlowing` 为 null，主动拉取时可用 readable 事件配合 `.read()`；进入 false 后内部缓冲仍可能积累，并不等于底层资源完全停止。

**Flowing 模式**：一旦切换，Stream 尽可能快地推送数据。切换触发条件：
- 添加 `data` 事件监听器
- 调用 `.resume()`
- 通过 `.pipe()` 连接到 Writable

```typescript
import { createReadStream } from 'fs';

const readable = createReadStream('/var/log/agent.log', { encoding: 'utf8' });

// 方式 1：Flowing 模式（监听 data 事件）
readable.on('data', (chunk: string) => {
  process.stdout.write(chunk);
});
readable.on('end', () => console.log('读取完成'));

// 方式 2：Paused 模式（独立 Stream，实际使用二选一）
const pullReadable = createReadStream('/var/log/agent.log', { encoding: 'utf8' });
pullReadable.on('readable', () => {
  let chunk: string | null;
  while ((chunk = pullReadable.read(1024)) !== null) {
    process.stdout.write(chunk);
  }
});
```

## pipe() 与 pipeline()

### pipe()

[`readable.pipe(writable)`](https://nodejs.org/api/stream.html) 将 Readable 的输出自动流入 Writable，内置背压处理（Writable 写不过来时自动暂停 Readable）。但 `pipe()` 不会替你完成整条链路的统一错误治理：某一环报错后，是否以及如何清理其他流取决于调用方的错误处理，遗漏处理可能留下未关闭资源。

```typescript
import { createReadStream, createWriteStream } from 'fs';
import { createGzip } from 'zlib';

// 危险：任意流报错不会销毁其他流
createReadStream('large-embeddings.jsonl')
  .pipe(createGzip())
  .pipe(createWriteStream('large-embeddings.jsonl.gz'));
```

### pipeline()（推荐）

`stream.pipeline()` 是 Node.js 10+ 引入的标准化管道函数，会把错误传播给 callback/Promise，并在失败时按 [Node.js Stream API](https://nodejs.org/api/stream.html#streampipelinesource-transforms-destination-callback) 的规则销毁仍需关闭的流。已经发出 `end`/`close` 或 `finish`/`close` 的流属于例外；pipeline 还可能留下部分事件监听器，因此“销毁所有流且无副作用”并不准确。

```typescript
import { createReadStream, createWriteStream } from 'fs';
import { createGzip } from 'zlib';
import { pipeline } from 'stream/promises'; // Node.js 15+ 提供 Promise 版本

async function compressFile(input: string, output: string): Promise<void> {
  await pipeline(
    createReadStream(input),
    createGzip(),
    createWriteStream(output)
  );
  console.log(`压缩完成: ${output}`);
}
// 任意环节出错 → Promise reject；仍活跃的流按 pipeline 规则清理
```

## 背压机制 (Backpressure)

背压是 Stream 的核心安全机制，防止快速 Readable 压垮慢速 Writable。

**工作原理：**
1. `writable.write(chunk)` 返回 `false` 表示这次写入后缓冲达到或超过 `highWaterMark`，这是背压阈值，不是内存硬上限
2. Readable 应停止生产（调用 `readable.pause()`）
3. Writable 缓冲区排空后触发 `drain` 事件
4. Readable 收到信号后恢复（`readable.resume()`）

```mermaid
sequenceDiagram
    participant R as Readable
    participant W as Writable

    R->>W: write(chunk1) → true（缓冲未满）
    R->>W: write(chunk2) → true
    R->>W: write(chunk3) → false（达到或超过 highWaterMark）
    Note over R: readable.pause() 停止读取
    W-->>R: emit('drain')（缓冲排空）
    Note over R: readable.resume() 恢复读取
    R->>W: write(chunk4) → true
```

```typescript
import { Readable, Writable } from 'stream';

function manualPipeWithBackpressure(readable: Readable, writable: Writable): void {
  readable.on('data', (chunk: Buffer) => {
    const canContinue = writable.write(chunk);
    if (!canContinue) {
      readable.pause();                       // 背压：暂停读取
      writable.once('drain', () => {
        readable.resume();                    // 缓冲排空后恢复
      });
    }
  });
  readable.on('end', () => writable.end());
}
```

`highWaterMark` 可以在创建 Stream 时自定义，单位是字节（对象模式下是对象数量）：

```typescript
// 适合网络流式传输的小缓冲区，减少延迟
const readable = createReadStream('data.bin', { highWaterMark: 4096 });

// 适合高吞吐批量写入的大缓冲区
const writable = createWriteStream('output.bin', { highWaterMark: 64 * 1024 });
```

## 自定义 Transform Stream

Transform Stream 是最常用的自定义流类型，适用于数据解析、格式转换、加密/解密等场景。

```typescript
import { Transform, TransformCallback } from 'stream';
import { StringDecoder } from 'node:string_decoder';

interface ParsedLogEntry {
  timestamp: string;
  level: string;
  message: string;
}

/**
 * JSONL（JSON Lines）解析 Transform Stream
 * 输入：包含不完整行的 Buffer chunks
 * 输出：解析后的 ParsedLogEntry 对象（对象模式）
 *
 * 在 AI Agent 服务中可用于流式解析 LLM 输出的结构化日志
 */
class JsonLineParser extends Transform {
  private buffer = '';
  private decoder = new StringDecoder('utf8');

  constructor() {
    super({
      readableObjectMode: true,  // 输出端：对象模式
      writableObjectMode: false, // 输入端：Buffer/string
    });
  }

  _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    this.buffer += this.decoder.write(chunk);
    const lines = this.buffer.split('\n');
    // 最后一个元素可能是不完整的行，留存到下一个 chunk
    this.buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const parsed = JSON.parse(trimmed) as ParsedLogEntry;
        this.push(parsed); // 向可读端推送对象
      } catch (error) {
        callback(error as Error); // 非空坏行不是合法 JSONL；本例失败关闭
        return;
      }
    }
    callback();
  }

  _flush(callback: TransformCallback): void {
    // 处理文件末尾没有换行符的最后一行
    const trimmed = (this.buffer + this.decoder.end()).trim();
    if (trimmed) {
      try {
        this.push(JSON.parse(trimmed) as ParsedLogEntry);
      } catch (error) {
        callback(error as Error);
        return;
      }
    }
    callback();
  }
}

// 使用示例：流式解析 AI Agent 的结构化日志
async function parseAgentLogs(logPath: string): Promise<void> {
  const { pipeline } = await import('stream/promises');
  const { createReadStream } = await import('fs');
  const { Writable } = await import('stream');

  const parser = new JsonLineParser();
  let entryCount = 0;

  const sink = new Writable({
    objectMode: true,
    write(entry: ParsedLogEntry, _enc, cb) {
      if (entry.level === 'ERROR') {
        console.error(`[${entry.timestamp}] ${entry.message}`);
      }
      entryCount++;
      cb();
    },
  });

  await pipeline(createReadStream(logPath), parser, sink);
  console.log(`处理了 ${entryCount} 条日志`);
}
```

JSONL 按行解析前须保留 UTF-8 跨块状态；生产还需设置最大单行大小及坏行策略，不能把无换行的超大输入任意累积。

## AI Agent 服务中的流式 LLM 响应

模型提供商的 streaming 接口常以异步迭代器或 Web Stream 暴露事件/chunk；事件中的文本 delta 可能为空，也可能包含一个 token 的一部分或多个 token。Node 服务可以直接迭代 SDK 返回值并写入 SSE 响应；只有在需要接入既有 `pipeline`、Transform 或背压链路时，才有必要适配成经典 Node Stream。

```typescript
import OpenAI from 'openai';
import { IncomingMessage, ServerResponse } from 'http';
import { once } from 'node:events';

const openai = new OpenAI();

async function streamLLMResponse(
  req: IncomingMessage,
  res: ServerResponse,
  userMessage: string
): Promise<void> {
  // 设置 SSE 响应头
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  const stop = new AbortController();
  const onClose = () => stop.abort();
  res.once('close', onClose);
  try {
    const stream = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: userMessage }],
      stream: true,
    }, { signal: stop.signal });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta && !res.write(`data: ${JSON.stringify({ type: 'delta', text: delta })}\n\n`)) {
        await once(res, 'drain', { signal: stop.signal });
      }
    }
    if (!stop.signal.aborted) res.end('data: [DONE]\n\n');
  } catch {
    if (!stop.signal.aborted) res.destroy(); // 头已发送，不能改为普通 JSON 错误响应
  } finally {
    res.off('close', onClose);
  }
}
```

## Stream 核心事件

| 事件 | 所属类型 | 触发时机 | 常见用途 |
|---|---|---|---|
| `data` | Readable | 有新 chunk 可消费（Flowing 模式）| 实时处理数据块 |
| `readable` | Readable | 缓冲区有数据可读（Paused 模式）| 手动拉取模式下的信号 |
| `end` | Readable | 所有数据已消费完毕 | 完成统计、关闭资源 |
| `finish` | Writable | 所有数据已被 Writable 实现处理 | 不等同磁盘 fsync 或对端业务确认 |
| `drain` | Writable | 内部缓冲区排空，可继续写入 | 背压恢复信号 |
| `error` | 所有类型 | 流发生错误 | 错误处理（务必监听） |
| `close` | 所有类型 | 底层资源（如文件描述符）已关闭 | 最终清理 |
| `pipe` / `unpipe` | Writable | 被 pipe 连接 / 断开 | 调试管道结构 |

## 常见误解

**误解 1：`pipe()` 会自动处理错误**
`pipe()` 本身不建立完整的错误传播链；中间 Transform 抛出 `error` 时，需要应用负责其他流的关闭。独立文件/压缩管道通常优先用 `pipeline()`；但复用流、HTTP `IncomingMessage`/response socket 等场景要先评估 pipeline 的 destroy 行为和残留监听器，必要时显式编排生命周期。

**误解 2：Stream 一定比整体读写快**
Stream 的主要价值是增量处理和控制内存峰值，不保证总 I/O 时间更短。对能安全放入内存的数据，一次性读取可能减少分块与事件调度开销，也可能受缓存、系统调用和后续处理影响；分界点必须在目标机器、数据大小与处理链上基准测试，不能用固定文件阈值判断。

**误解 3：`readable.on('data')` 和 `readable.read()` 可以混用**
监听 `data` 事件会将流切换到 Flowing 模式，此后调用 `.read()` 可能返回 `null`。两种模式不应混用。

**误解 4：`objectMode` 时 `highWaterMark` 的单位是字节**
对象模式下 `highWaterMark` 的单位是**对象数量**，默认值是 16（而非 16 KB）。

## 最佳实践

- **默认从 `pipeline()` 开始，但检查边界**：文件与一次性转换链通常合适；HTTP 响应、可复用流和自定义关闭协议需验证 destroy/监听器行为。
- **在一个地方处理错误**：使用 pipeline 的 Promise/callback 记录错误；只有组件确实拥有该流时才额外监听，避免重复消费同一错误。
- **适当调整 `highWaterMark`**：小缓冲可能降低排队但不必然降低时延，大缓冲可能提升吞吐；按真实分块、负载和内存预算测量。
- **Transform 的 `_flush` 不要忘记**：处理末尾不完整数据是最容易遗漏的地方。
- **对象模式慎用**：对象模式的 Stream 无法直接通过 HTTP 响应输出，需要在管道末尾序列化回 Buffer/string。
- **按交互需求选择流式响应**：长生成且需要尽早展示时可评估 streaming、SSE 或 chunked transfer；短结构化响应、需要完整校验或原子返回时，缓冲后一次发送也可能更合适。

## 面试重点

1. **`pipe()` 和 `pipeline()` 的区别**：错误传播、默认清理、已关闭流例外、dangling listeners 与 HTTP socket 边界。
2. **背压是什么？如何工作？** `write()` 返回 `false` → `pause()` → `drain` 事件 → `resume()`，防止内存溢出。
3. **Duplex 和 Transform 的区别**：Transform 是 Duplex 的特例：写入经过转换产生读取端输出；两侧仍可有独立缓冲。
4. **如何自定义 Transform Stream？** 实现 `_transform(chunk, encoding, callback)` 和 `_flush(callback)` 两个方法。
5. **`highWaterMark` 在对象模式和 Buffer 模式下单位有何不同？** 对象模式是对象数，Buffer 模式是字节数。
6. **增量输出在 AI 服务中的实现选择**：提供商可能返回事件、delta、chunk、async iterable 或 Web Stream；根据下游协议与背压需求决定直接迭代、写 SSE，还是适配为经典 Node Stream。

## 练一练

### 高频考点题 1：为什么用 Stream

处理一个 10GB 的文件，用 Stream 而不是整体读入，主要好处是？

- A. 文件内容会被自动压缩
- B. 读取速度一定会快上十倍以上
- C. 正常遵守背压、块及中间状态有界时，内存无需随文件总量线性增长
- D. 不需要磁盘

**答案：C。** 按块及背压控制缓冲；若处理器累积全部输入则仍可能耗尽内存。可边读边处理。

### 高频考点题 2：Duplex 和 Transform

Duplex 和 Transform 的区别是？

- A. 两者完全一样
- B. 前者读写独立，后者由输入变换出输出
- C. Transform 只能读，Duplex 只能写入数据
- D. Duplex 只能用于文件

**答案：B。** TCP socket 是典型的 Duplex，gzip 压缩是典型的 Transform。

### 高频考点题 3：Paused 模式

Readable Stream 默认处于什么模式？

- A. Flowing 模式，自动推送数据
- B. 初始不自动流动，按选择的消费者方式读取
- C. 关闭模式，必须手动打开才能读
- D. 没有模式之分

**答案：B。** 绑定 data 事件或调用 pipe 等会切换到 Flowing 模式。

## 参考资料

- [Node.js Stream API](https://nodejs.org/api/stream.html)
- [Node.js Web Streams API](https://nodejs.org/api/webstreams.html)
