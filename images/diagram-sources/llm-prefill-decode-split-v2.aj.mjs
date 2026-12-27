export const meta = {
  name: 'llm-prefill-decode-split-v2',
  article: 'knowledge/llm/basics/llm-token-context.md',
  alt: 'PD 分离与 KV 交接：Prefill 处理输入，主要影响首 Token 延迟；KV 可经缓存池复用或交接；Decode 常受显存带宽及调度影响，影响逐 Token 延迟；长输入混跑可能拖慢已有请求，排队、传输和分块调度同样重要',
};
export default (k) => k.figure({
  h: 600,
  title: 'Prefill 与 Decode 分开部署，中间交接 KV Cache',
  subtitle: '以 Mooncake 为代表的 KV 中心设计；值不值得要在实际负载下比较',
  body: [
    k.box({ x: 60, y: 130, w: 280, h: 140, title: 'Prefill 集群', sub: '批量处理输入（可分块）\n计算密集', tone: 'accent' }),
    k.box({ x: 380, y: 130, w: 200, h: 140, title: 'KV Cache 池', sub: 'CPU 内存 / SSD\n可复用公共前缀', tone: 'warn' }),
    k.box({ x: 620, y: 130, w: 280, h: 140, title: 'Decode 集群', sub: '逐步解码，反复读 KV\n常受显存带宽影响', tone: 'info' }),
    k.arrow({ points: [[340, 200], [380, 200]], tone: 'warn' }),
    k.arrow({ points: [[580, 200], [620, 200]], tone: 'warn' }),
    k.text({ x: 200, y: 306, text: '主要影响首 Token 延迟', size: 'label', tone: 'accent', anchor: 'middle', weight: 600 }),
    k.text({ x: 480, y: 306, text: '多一段传输开销', size: 'label', tone: 'warn', anchor: 'middle', weight: 600 }),
    k.text({ x: 760, y: 306, text: '主要影响逐 Token 延迟', size: 'label', tone: 'info', anchor: 'middle', weight: 600 }),
    k.box({ x: 60, y: 350, w: 840, h: 92, title: '不分开时：同一批 GPU 混跑', sub: '新来的长输入做 Prefill，可能拖慢正在输出的 Decode 请求', tone: 'bad', dashed: true }),
    k.note({ x: 40, y: 478, w: 880, h: 64, lead: '看三个数：', text: '首 Token 延迟、逐 Token 延迟、整体吞吐；分离省下的干扰要大于 KV 传输的代价。' }),
  ].join(''),
});
