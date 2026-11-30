import still, { meta as base } from './rag-latency-budget-degrade-v2.aj.mjs';

export const meta = {
  name: 'rag-latency-budget-degrade-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '排队时间也要计入预算',
    '路由：约 40 ms',
    '关键词、向量、表格三路并行召回，耗时取最慢一路，约 160 ms',
    '重排：约 220 ms，是检索里最贵的一段',
    '组装：按证据分配 token，控制上下文长度',
    '生成：首 token 约 900 ms，占大头',
    '容量压力下显式降级。正常是 Full：全链路',
    'Degraded：少变体、少候选，走快路径或缓存，并在响应里标明',
    'Abstain：高风险或证据不足就直接拒答；不静默换旧索引',
    '离线摄取另记一本账：解析、OCR、分块看新鲜度和吞吐，删除和 ACL 更新优先',
  ],
  at: [0,1,1,2,2,4,4,5,5,6,6,2,3,4,5,6,3,3,3,3,7,7,8,8,9,9,9,10,10,10,10,0],
}));
