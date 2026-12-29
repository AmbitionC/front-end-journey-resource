大文件上传不应让应用服务器先完整接收再转发对象存储。更可扩展的方式是：应用创建受限上传会话和 PENDING 元数据，客户端使用短时预签名直接上传各 part，对象存储记录校验信息，客户端提交完成请求后，应用验证完整性与内容，最后才把文件标记 READY。

[Amazon S3 Multipart Upload Overview](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)将流程分为 initiate、upload parts、complete 或 abort，并用 upload ID 标识一次上传。这里用 S3 作为具体实现例子，其他对象存储的限制、ETag 和校验语义需要查其官方契约。

![以 S3 分片上传为例的大文件上传流程。应用先验证身份、配额、大小、用途和允许类型，创建上传会话：对象 key 由服务端生成并绑定租户，返回 uploadSessionId、partSize、过期时间，按窗口签发 part 预签名 URL。客户端有界并发地把分片直传对象存储，每个 part 记录编号、字节范围、checksum 和 ETag，失败只重传该 part。断点续传前先向服务端或对象存储列出已上传的 parts 对账补缺，只对仍有效、未 Abort 也未 Complete 的 uploadId 有效；Abort 后旧会话不能恢复，重新上传要新建 uploadId。Complete 带会话版本和幂等键，状态从 uploading 条件更新为 processing 再提交，超时后先查状态。字节完整还不是 READY：还要探测真实 MIME 和魔数、限制解压和页数、做恶意软件扫描和业务校验，全部通过才原子写 READY，失败写 rejected。过期会话由定时任务 abort，对象存储再配一层生命周期兜底，避免孤儿分片一直计费。下游只读 READY 记录](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/file-upload-service-multipart-object-flow-v3.dark.png)
*图：以 S3 分片为例，续传只对仍有效、未 Abort / Complete 的 uploadId 对账补缺；上传完成后仍须服务端验收，客户端不能直接设 READY。*

## 领域状态与身份

一个上传会话至少包含：

~~~json
{
  "uploadSessionId": "upl_01J...",
  "tenantId": "t_7",
  "objectKey": "tenant/t_7/uploads/upl_01J...",
  "state": "pending",
  "uploadId": "provider-upload-id",
  "expectedSize": 734003200,
  "partSize": 16777216,
  "expectedChecksum": "sha256:...",
  "contentTypeClaim": "video/mp4",
  "expiresAt": "2026-07-17T05:00:00Z",
  "version": 1
}
~~~

对象 key 由服务端生成并绑定租户，客户端不能选择任意路径。文件名只作为展示元数据，经过规范化和长度限制；不能参与磁盘路径或权限判断。状态可为 pending、uploading、processing、ready、rejected、aborted 和 expired。

## 创建受限会话

应用验证身份、配额、文件大小、业务用途和允许类型，再调用对象存储 initiate。返回 uploadSessionId、partSize、part 数上限、过期时间和按需签发 part URL 的接口。预签名应绑定 bucket/key、partNumber、uploadId、方法和较短有效期；内容长度及 checksum 约束须由该供应商签名合同实际覆盖并验证，不能只相信客户端声明。

不要一次生成数万个长期 URL；客户端按窗口获取，既降低泄露面也便于撤销。会话取消或用户权限撤回后，应用停止签发新 URL，并按会话状态调用 abort；单纯停止签发不会立即使已签 URL 失效，正在上传的 part 仍需对账。

## 分片规划

partSize 需满足供应商最小/最大 part 和总 part 数限制，同时考虑网络重试、浏览器内存和并发。客户端并行数有界，例如 4–8；每个 part 从固定 offset 读取，失败只重传该 part。

客户端记录 partNumber、字节范围、checksum、ETag 和完成时间。相同 partNumber 重传时通常覆盖先前 part，因此恢复前先向服务端或对象存储列出已上传 parts，以权威记录对账。不要只相信浏览器 localStorage。

## 完整性校验

### 换成阿里云 OSS：分片与断点续传分开说明

OSS 的基本流程同样是初始化取得 `UploadId`、上传带编号的分片、再按编号提交合并；失败时只重传失败分片。[OSS 分片上传](https://www.alibabacloud.com/help/en/oss/user-guide/multipart-upload)说明了这三个操作。上图的状态边界仍适用，但不能把 S3 的参数、校验算法或限制直接当成 OSS 契约。

网络断开后，恢复所需的不只是百分比，还包括原上传身份、文件身份和已确认分片。SDK 的 checkpoint 是这份恢复进度，不等于业务文件已经 READY。以 [OSS Java SDK 的断点续传](https://www.alibabacloud.com/help/en/oss/user-guide/resumable-upload)为例，`UploadFileRequest` 启用 checkpoint 后，由 `uploadFile` 管理恢复；checkpoint 损坏或本地文件已改变时不能继续复用原进度。服务端应保护 checkpoint 的存取，并为上传设置有界并发和重试。

[Browser.js SDK](https://www.alibabacloud.com/help/en/oss/developer-reference/resumable-upload-9)则在 `multipartUpload` 的进度回调中提供 checkpoint，恢复时传回它；浏览器还需取得同一个未变更的本地文件，不能认为存下 JSON 就持有文件字节。临时 STS 凭据和 CORS 也要正确配置，前端不能放长期 AccessKey。不同 SDK 的暂停、取消和清理语义须分别核对；暂停等待恢复与终止 multipart 会话是不同操作。

面试表达可沿“会话与分片编号 → 保存确认进度 → 断网后核对并补传 → 合并及验收 → 放弃会话清理”展开。这是通用设计顺序，实际项目用了哪个 SDK、如何保存 checkpoint 和并发多少，应由自己的实现记录说明。

[Amazon S3 Checking Object Integrity](https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity-upload.html)描述了上传 checksum 与服务端验证能力。具体算法、full-object 与 composite checksum、ETag 是否代表 MD5 等行为随 API 和加密方式不同；不要把 ETag 一律当文件内容哈希。

客户端可计算每 part checksum，服务端记录对象存储返回的 ETag/checksum；Complete 时提交有序 part 清单。应用校验 part 数、顺序、总大小和完整对象 checksum。若产品需要内容寻址或强审计，使用明确 SHA-256，而不是推断供应商 ETag。

## 原子完成

Complete API 使用上传会话版本和幂等键。服务端先把状态从 uploading 条件更新为 processing，再向对象存储提交 Complete。网络 timeout 后可能不知道 Complete 是否成功，应查询 upload 状态或对象元数据对账，不能盲目再次创建新对象。

对象成功组合只是“字节完整”，还不是 READY。后续检查：

- 探测真实 MIME 和魔数，不只信 Content-Type 与扩展名；
- 解压、文档页数、图像尺寸和媒体时长有上限；
- 恶意软件和内容安全扫描；
- 租户、对象 key、加密、保留和访问策略；
- 业务级解析与 Schema 校验。

所有检查通过后原子写 READY 和发布对象版本；失败写 rejected 与稳定原因，并按策略隔离或删除。下游只读取 READY 记录，不能直接枚举 bucket 中刚上传的对象。

## Abort、过期与孤儿清理

Multipart 上传在 complete 或 abort 前会持续占用已上传 parts。[Multipart Upload Overview](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)明确指出需要完成或停止上传，生命周期规则也可清理不完整 multipart。

应用定时扫描 expiresAt，仅将尚未进入 Complete 的 pending/uploading 会话条件更新为 expired，再 abort；processing 应先对账已有对象/完成状态，不能与完成者竞争后误删已发布对象；对象存储配置更长的兜底生命周期，避免扫描器故障造成永久费用。清理延迟指标与存储账单对账。客户端主动取消走同一路径，操作幂等。 以S3分片上传为例，Abort终止的是当前uploadId，不能再用该ID续传或Complete；重新上传需新建会话，不能把Abort当暂停。只有仍有效的未完成上传，才可查询已确认parts并补传缺失块。 在途分片可能与Abort发生竞争，应按供应商契约查询并确认清理完成，必要时重复停止操作。

## 下载与访问控制

READY 文件的下载 URL 同样短时、按主体和用途签发。敏感文件不使用永久公开 URL；响应设置安全 Content-Type、Content-Disposition 和缓存策略。预览和转码产物使用独立 key 与来源版本，源文件删除时按保留规则处理派生物。

对象加密、密钥和地区由数据分类决定。日志记录 session、对象摘要和主体，不记录预签名 URL，因为 URL 本身是 bearer credential。

## 客户端恢复体验

客户端保存 uploadSessionId 与本地文件指纹，刷新后向服务端查询已完成 part，再只传缺失块。文件发生变化则创建新会话，不复用旧 parts。进度按已确认字节计算；上传 100% 后显示“正在验证”，直到 READY。

错误明确区分 URL 过期、配额、part checksum、会话过期、扫描拒绝和服务不可用。URL 过期只重新签发当前 part，不重新 initiate 整个上传。

## 安全与测试

测试覆盖越权 objectKey、超大文件、并发 part 覆盖、错误 checksum、重复 Complete、Complete timeout、取消竞争、会话过期、压缩炸弹、伪造 MIME、扫描服务故障和生命周期清理。断言客户端无法直接写 READY，非 READY 对象不能被业务读取。

指标包括创建/完成/放弃率、各 part 重试、上传与处理时长、checksum 失败、扫描拒绝、孤儿字节、清理延迟和每租户存储。Trace 从 session 创建关联到 Complete 与验证任务，但不传播预签名秘密。

## 小结

文件上传服务是一套状态协议：服务端创建受限会话，客户端直传有编号和校验的 parts，Complete 对账完整对象，再经过类型、安全和业务验证后发布 READY。Abort、恢复和生命周期清理同样是主流程，不能等账单异常时再补。

## 练一练

### 高频考点题 1：大文件上传的路径

大文件上传，比较好的架构是？

- A. 应用服务器先完整接收文件，再转发到对象存储
- B. 应用签发受限会话，客户端分片直传对象存储
- C. 把文件转成 base64 放进 JSON 请求体
- D. 让用户通过邮件把文件发给管理员

**答案：B。** 应用不经手大流量字节，只负责鉴权、配额、会话和完成后的检查。

### 高频考点题 2：对象 key 谁决定

上传对象的存储 key 应该由谁生成？

- A. 客户端，可以自由指定路径
- B. 直接使用用户上传的原始文件名
- C. 服务端生成并绑定租户
- D. 由对象存储随机生成，应用不管

**答案：C。** 客户端选路径可能覆盖别人的文件或穿越目录。

### 高频考点题 3：合并完成之后

分片合并完成，对象已经完整。此时状态可以直接是 READY 吗？

- A. 不行，还要检测真实类型、扫描等
- B. 可以，字节完整就是可用
- C. 可以，只要 ETag 对得上就行
- D. 不行，必须等用户手动确认

**答案：A。** 字节完整只是第一步，还要探测真实 MIME 和魔数、恶意内容扫描后才 READY。

## 出现于（热度来源）

<!-- interview-source-history:start -->
- [字节 AI 全栈一面：断点续传与代码回归](../../../interview/bytedance/base/bytedance-base-73.md)
- [松鼠 AI 一面：分片上传、Java 基础与异步大模型链路](../../../interview/songshu/ai/songshu-ai-1.md)
- [大疆后端开发一面：用例生成 Agent 深挖、WebSocket 与上传架构](../../../interview/dji/base/dji-base-1.md)
- [腾讯 Agent 实习一面：RAG、工具与通信](../../../interview/tencent/ai/tencent-ai-10.md)
<!-- interview-source-history:end -->

## 参考资料

- [阿里云 OSS：分片上传](https://www.alibabacloud.com/help/en/oss/user-guide/multipart-upload)
- [阿里云 OSS：SDK 断点续传](https://www.alibabacloud.com/help/en/oss/user-guide/resumable-upload)
- [阿里云 OSS：Browser.js 断点续传](https://www.alibabacloud.com/help/en/oss/developer-reference/resumable-upload-9)

- [Amazon S3：Uploading and copying objects using multipart upload](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)
- [Amazon S3：Checking object integrity for data uploads](https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity-upload.html)
- [Amazon S3：AbortMultipartUpload API](https://docs.aws.amazon.com/AmazonS3/latest/API/API_AbortMultipartUpload.html)
