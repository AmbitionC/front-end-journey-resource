export const meta = {
  name: 'file-upload-service-multipart-object-flow-v3',
  article: 'knowledge/backend/api/file-upload-service.md',
  alt: '以 S3 分片上传为例的大文件上传流程。应用先验证身份、配额、大小、用途和允许类型，创建上传会话：对象 key 由服务端生成并绑定租户，返回 uploadSessionId、partSize、过期时间，按窗口签发 part 预签名 URL。客户端有界并发地把分片直传对象存储，每个 part 记录编号、字节范围、checksum 和 ETag，失败只重传该 part。断点续传前先向服务端或对象存储列出已上传的 parts 对账补缺，只对仍有效、未 Abort 也未 Complete 的 uploadId 有效；Abort 后旧会话不能恢复，重新上传要新建 uploadId。Complete 带会话版本和幂等键，状态从 uploading 条件更新为 processing 再提交，超时后先查状态。字节完整还不是 READY：还要探测真实 MIME 和魔数、限制解压和页数、做恶意软件扫描和业务校验，全部通过才原子写 READY，失败写 rejected。过期会话由定时任务 abort，对象存储再配一层生命周期兜底，避免孤儿分片一直计费。下游只读 READY 记录',
};

export default (k) => {
  const s = [];
  const st = [
    ['① 创建会话', '验身份、配额、类型\nkey 由服务端生成', 'muted', 'pending'],
    ['② 分片直传', '有界并发直传\n失败只重传那片', 'info', 'uploading'],
    ['③ Complete', '带版本和幂等键\n超时先查状态', 'accent', 'processing'],
    ['④ 服务端验收', 'MIME 魔数 · 扫描\n业务校验', 'warn', ''],
    ['⑤ READY', '原子写入后\n下游才可读', 'ok', 'ready'],
  ];
  st.forEach(([t, sub, tone, state], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 100, title: t, sub, titleSize: 'body', tone, strong: i === 4 }));
    if (state) s.push(k.text({ x: x + 80, y: 254, text: state, size: 'note', tone: 'muted', anchor: 'middle', mono: true }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 180], [x + 180, 180]] }));
  });

  s.push(k.box({ x: 220, y: 284, w: 340, h: 92, title: '断点续传：先对账再补缺', sub: '列出已上传的 parts，以权威记录为准\n只对有效、未 Abort / Complete 的 uploadId', titleSize: 'label', tone: 'info' }));
  s.push(k.arrow({ points: [[250, 284], [250, 230]], tone: 'info', dashed: true }));
  s.push(k.box({ x: 580, y: 284, w: 340, h: 92, title: '验收失败 → rejected', sub: '写稳定原因，按策略隔离或删除', titleSize: 'label', tone: 'bad' }));
  s.push(k.arrow({ points: [[610, 230], [610, 284]], tone: 'bad' }));
  s.push(k.box({ x: 40, y: 400, w: 880, h: 64, title: '过期与孤儿清理：定时任务 abort 过期会话，对象存储再配生命周期兜底', sub: 'Abort 之后旧 uploadId 不能恢复，重传要新建会话；未完成的分片会一直计费', titleSize: 'label', tone: 'muted' }));

  return k.figure({
    h: 580,
    title: '大文件上传：分片直传，服务端验收后才 READY',
    subtitle: '以 S3 Multipart Upload 为例；其他对象存储的限制和校验语义以其官方契约为准',
    body: s.join('') + k.note({ x: 40, y: 488, w: 880, h: 60, lead: '字节完整 ≠ 可用：', text: '客户端不能自己把文件标成 READY，下游也不能直接枚举 bucket 里刚上传的对象。' }),
  });
};
