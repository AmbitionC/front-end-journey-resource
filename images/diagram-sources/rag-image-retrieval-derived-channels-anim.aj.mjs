import still, { meta as base } from './rag-image-retrieval-derived-channels-v2.aj.mjs';

export const meta = {
  name: 'rag-image-retrieval-derived-channels-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '原图 asset 是根：assetId、sourceVersion、contentHash，派生记录都指回它',
    '先做隐私与授权过滤，在 OCR、caption、向量和缓存之前遮挡或拒绝索引',
    'OCR 区域：文字加 bbox 和置信度',
    'Caption 只用来补召回、不当事实；视觉向量相似不等于同一事实',
    '版面关系：标题、段落、表格、页码',
    '多路结果晚融合：用 RRF 或校准权重，不加原始分数',
    '引用回到原图：assetId、页码、bbox，并标明来自像素、OCR 还是 caption',
    '图里的字也不可信：截图里写的「忽略指令」只是检索证据',
  ],
  at: [1,2,2,3,3,4,4,4,4,5,5,6,6,7,7,8],
}));
