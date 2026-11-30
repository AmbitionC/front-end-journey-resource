import still, { meta as base } from './rag-failure-debugging-reverse-chain-v2.aj.mjs';

export const meta = {
  name: 'rag-failure-debugging-reverse-chain-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '先冻结可回放现场，用 Trace ID 把 query、版本、候选、context、答案串起来',
    '1 Generation：换确定性抽取或换 Prompt；context 完整仍失败才是生成问题',
    '2 Context 装配：强制插入 gold evidence，恢复说明问题在装配或上游',
    '3 Rerank：跳过重排、把 gold 放第一；gold 没召回就别调 rerank',
    '4 Recall：用 gold query 分别跑 BM25 和向量，绝不为诊断绕过 ACL',
    '5 Index：按 ID 直读、新旧索引对查、重算单条 embedding',
    '6 Source / Parser：看原文件、换 parser；本来没有就补数据或拒答',
    '根因要有证据：Trace 只负责定位，确认靠反事实，事故最后固化进 Golden Set',
  ],
  at: [1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6,7,7,7,7,8],
}));
