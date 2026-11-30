import still, { meta as base } from './rag-citation-claim-evidence-ledger-v2.aj.mjs';

export const meta = {
  name: 'rag-citation-claim-evidence-ledger-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '答案：「产品支持功能 A，并且所有地区默认开启」',
    '先拆成原子声明：支持功能 A；所有地区默认开启',
    '来源账本按 sourceId@version 加片段区间记录证据 e1、e2',
    'e1 说「功能 A 已在正式版发布」，支持声明 1',
    'e2 只说「部分企业客户可开启」，和声明 2 范围不符',
    '没有证据的声明要删掉、改写或拒答：「现有资料只能确认 A」',
    '评估看两项：覆盖率，和引用是否真的支持声明',
    '引用 ID 只能来自服务端账本，模型不能自由编 [1]',
  ],
  at: [1,2,2,2,3,3,3,4,5,6,6,7,7,8],
}));
