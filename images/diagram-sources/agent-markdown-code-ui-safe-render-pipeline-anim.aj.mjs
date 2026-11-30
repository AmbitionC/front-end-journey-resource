import still, { meta as base } from './agent-markdown-code-ui-safe-render-pipeline-v3.aj.mjs';

export const meta = {
  name: 'agent-markdown-code-ui-safe-render-pipeline-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '模型输出是不可信输入',
    '用 CommonMark 解析器解析成 AST，不用正则，节点带稳定 ID',
    '节点策略：按类型白名单处理，拒绝原始 HTML',
    '代码块：当文本渲染、复制原始代码，运行只进 sandbox 并要审批',
    'Mermaid 图表：strict 模式，限节点数和布局时间，失败显示原文',
    '链接与图片：用 URL API 比 host，禁 javascript: 协议，远程图点击才加载',
    '原始 HTML：尽量不进 innerHTML，子集用 sanitizer 白名单，加 CSP',
    '结果是安全 DOM：模型写什么都拿不到应用脚本、会话凭据或任意网络能力',
    '流式输出：已完成的 block 固化，只重解析最后一个',
  ],
  at: [1,2,2,2,2,3,3,4,5,6,7,4,5,6,7,8,8,9],
}));
