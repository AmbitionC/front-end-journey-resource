export const meta = {
  name: 'llm-pd-request-lifecycle-v1',
  article: 'knowledge/llm/basics/llm-open-source-deployment.md',
  alt: '一次正常 PD 分离请求的逻辑阶段：调用方把请求发给网关，网关分别派发预填充给 P 节点、派发解码给 D 节点并预留 KV 槽位；P 与 D 握手后 P 把算好的 KV Cache 传给 D，D 在缓存就绪后逐 token 输出给网关，网关流式返回调用方',
};
const X = [120, 360, 600, 840];
const NAMES = [['调用方', 'muted'], ['网关 / Router', 'info'], ['Prefill 节点 P', 'accent'], ['Decode 节点 D', 'accent']];
const msg = (k, a, b, y, label, opt = {}) =>
  k.arrow({ points: [[X[a] + (b > a ? 6 : -6), y], [X[b] + (b > a ? -6 : 6), y]], label, ...opt });
export default (k) => k.figure({
  h: 640,
  title: 'PD 分离的一次请求：P 算 KV，D 接着生成',
  subtitle: '逻辑阶段示意；D 节点选择、槽位预留与并行时机依运行时版本和策略而定',
  body: [
    ...NAMES.map(([n, tone], i) => k.box({ x: X[i] - 100, y: 116, w: 200, h: 60, title: n, tone })),
    ...X.map((x) => k.arrow({ points: [[x, 176], [x, 530]], tone: 'faint', dashed: true, head: false })),
    msg(k, 0, 1, 222, '请求'),
    msg(k, 1, 2, 262, '派发预填充', { tone: 'accent' }),
    msg(k, 1, 3, 312, '派发解码、预留 KV 槽位', { tone: 'accent', labelAt: [480, 302] }),
    msg(k, 2, 3, 362, '握手', { both: true }),
    msg(k, 2, 3, 412, '传 KV Cache', { tone: 'warn' }),
    msg(k, 3, 1, 462, '逐 token 输出', { tone: 'ok', dashed: true, labelAt: [720, 452] }),
    msg(k, 1, 0, 506, '流式返回', { tone: 'ok', dashed: true }),
    k.note({ x: 40, y: 556, w: 880, h: 56, lead: '分离不白送：', text: '多了握手、槽位和 KV 传输；网络慢或输入短时，收益可能被抵消。' }),
  ].join(''),
});
