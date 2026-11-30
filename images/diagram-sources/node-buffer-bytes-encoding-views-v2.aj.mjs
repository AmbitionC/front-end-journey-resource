export const meta = {
  name: 'node-buffer-bytes-encoding-views-v2',
  article: 'knowledge/backend/nodejs/node-buffer.md',
  alt: 'Buffer 是字节视图。一块底层 ArrayBuffer 内存可以同时被 Buffer、Uint8Array 和 subarray 切片引用，改切片会改到原数据；Buffer.from(buf) 才会复制出一份独立内存。创建方式：Buffer.alloc 分配并清零，安全；Buffer.allocUnsafe 不清零，更快，但读之前必须写满，否则可能泄露旧内存；Buffer.from 从字符串、数组或已有 buffer 创建。编码：同一个字符串在 utf8、base64、hex 下字节不同，中文“中”在 UTF-8 里是三个字节 e4 b8 ad。按字节切分时可能把一个多字节字符切成两半，直接 toString 会得到替换字符，跨块解码要用 StringDecoder 或 TextDecoder 的流式模式保留边界状态',
};

export default (k) => {
  const s = [];
  s.push(k.text({ x: 40, y: 126, text: '同一块内存，多个视图', size: 'label', tone: 'muted' }));
  const bytes = ['e4', 'b8', 'ad', '41', '42', '43'];
  bytes.forEach((b, i) => s.push(k.box({ x: 40 + i * 70, y: 140, w: 62, h: 44, title: b, titleSize: 'label', tone: i < 3 ? 'accent' : 'muted' })));
  s.push(k.box({ x: 40, y: 196, w: 412, h: 36, title: 'Buffer / Uint8Array：整段', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 250, y: 244, w: 202, h: 36, title: 'subarray(3)：共享', titleSize: 'label', tone: 'warn' }));
  s.push(k.text({ x: 40, y: 266, text: '改切片 = 改原数据', size: 'label', tone: 'warn' }));
  s.push(k.box({ x: 40, y: 296, w: 412, h: 36, title: 'Buffer.from(buf)：复制出独立内存', titleSize: 'label', tone: 'ok' }));

  s.push(k.box({ x: 500, y: 120, w: 420, h: 100, title: '“中” 的 UTF-8 是 3 个字节', sub: 'e4 b8 ad\n同一字符串在 base64、hex 下字节也不同', titleSize: 'label', tone: 'accent' }));
  s.push(k.box({ x: 500, y: 236, w: 200, h: 96, title: '切在中间', sub: 'e4 b8 | ad\ntoString → �', titleSize: 'label', tone: 'bad' }));
  s.push(k.box({ x: 720, y: 236, w: 200, h: 96, title: '流式解码', sub: 'StringDecoder\n保留边界状态', titleSize: 'label', tone: 'ok' }));

  const c = [['alloc', '清零 · 安全', 'ok'], ['allocUnsafe', '不清零 · 快，读前必须写满', 'warn'], ['from', '从字符串/数组/buffer', 'info']];
  c.forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 360, w: 288, h: 60, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 540,
    title: 'Buffer：字节视图，切片共享内存，编码决定字节',
    subtitle: 'JavaScript 字符串是 Unicode，Buffer 处理的是原始字节',
    body: s.join('') + k.note({ x: 40, y: 444, w: 880, h: 64, lead: 'allocUnsafe 的风险：', text: '没写满就读，可能把进程里的旧内存（包括密钥）读出来。' }),
  });
};
