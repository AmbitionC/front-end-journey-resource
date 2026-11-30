import still, { meta as base } from './rag-hybrid-search-pipeline-v3.aj.mjs';

export const meta = {
  name: 'rag-hybrid-search-pipeline-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '用户查询进来',
    '先按租户、权限、时间等条件过滤，再去召回',
    'BM25 词法召回：精确词、型号、代码名命中率高，排出 A、B、C',
    '向量语义召回：同义改写也能找到，排出 C、A、D',
    'RRF 融合：只看名次，分数 = Σ 1/(k+名次)，两路都靠前的 A、C 排在最前',
    '重排模型再细看融合后的前几名',
    '组装进上下文，交给模型生成',
  ],
  at: [1,2,2,3,3,4,3,3,3,3,3,3,3,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,7,7,0],
}));
