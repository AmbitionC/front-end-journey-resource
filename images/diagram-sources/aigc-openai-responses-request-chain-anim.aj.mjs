import still, { meta as base } from './aigc-openai-responses-request-chain-v4.aj.mjs';

export const meta = {
  name: 'aigc-openai-responses-request-chain-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '浏览器只调自己的 /api/chat，不碰密钥',
    '你的 API 路由先登录、校验输入、查用户配额；OPENAI_API_KEY 只在服务端',
    '服务端用 SDK 调 Responses：model 读配置，设超时和有限重试',
    '返回时取 output_text，别假设 output[0] 就是文本',
    '流式输出：转成自己的 start / delta / done / error，经 SSE 下发',
    '多轮对话：previous_response_id 连上下文，instructions 不继承，每轮都给',
    '结构化输出：绑定 Schema；Schema 合规不等于业务正确',
    '错误按状态码分类：400/422 修参数，401/403 查权限，429 退避，5xx 有限重试后降级',
    '重试有前提：写操作带幂等键才自动重试',
  ],
  at: [1,2,2,3,3,4,4,2,5,6,7,8,8,8,8,8,9],
}));
