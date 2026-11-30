import still, { meta as base } from './rag-query-rewrite-diagnose-guard-v2.aj.mjs';

export const meta = {
  name: 'rag-query-rewrite-diagnose-guard-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '原始查询进来',
    '先诊断问题出在哪，再选最小必要的变换',
    '规范化：统一写法、展开缩写、纠正拼写',
    '分解子查询：复合问题拆成几个能单独检索的小问题',
    '多查询扩展：换几种说法各查一次',
    'HyDE：先生成一段假想答案，用它去检索',
    '意图不清：直接请求澄清，不乱改',
    '改写结果都要过漂移检查，确认没改掉原意',
    '时间、权限这类硬过滤由代码构造，不交给模型改写',
    '用改写后的查询检索真实语料',
    '多路结果融合并去重',
    '只有真实文档才是答案证据；HyDE 生成的文本不进证据链',
  ],
  at: [1,2,2,3,3,3,3,8,4,4,8,5,5,8,6,6,8,7,7,8,8,8,9,9,10,10,11,11,12,12,12,0],
}));
