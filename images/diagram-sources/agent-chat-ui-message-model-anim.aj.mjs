import still, { meta as base } from './agent-chat-ui-message-model-v2.aj.mjs';

export const meta = {
  name: 'agent-chat-ui-message-model-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'Conversation：标题、owner、branch head',
    'Turn：一次用户意图及其响应范围',
    '一个 Turn 下可以有多个 Run，重新生成是 sibling run，不覆盖 #1',
    'Message 带 author 和 status，内容分 text、citation、tool、attachment',
    'Run 状态和 Message 的展示状态分开：queued、running、awaiting approval…直到终态',
    '发送消息时先乐观插入 sending，带 clientRequestId，输入框不清空',
    '服务端确认后换成 canonical ID，按服务端序号合并并去重',
    '网络失败标 failed，保留输入，重试复用同一个 clientRequestId',
    '排序看服务端序号，不按本地时间',
  ],
  at: [1,2,2,3,3,3,3,4,4,4,4,4,4,5,5,5,5,5,5,5,5,6,6,7,7,8,8,9],
}));
