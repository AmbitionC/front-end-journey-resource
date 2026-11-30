import still, { meta as base } from './llm-open-source-deployment-stack-v3.aj.mjs';

export const meta = {
  name: 'llm-open-source-deployment-stack-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '1 模型审查：模型卡、许可证、来源与哈希',
    '2 格式与兼容：safetensors / GGUF，逐项核对架构、tokenizer、聊天模板',
    '3 选运行时：vLLM 类 GPU 服务面向多请求，llama.cpp 类适合本地',
    '4 硬件预算先算三本内存账：权重',
    'KV Cache 随上下文 × 并发增长',
    '再加激活与工作区和余量；文件小于显存不代表能跑',
    '5 服务入口：认证、限流、token 上限、超时与取消、背压',
    '6 可观测与验收：首 token 延迟、P95、KV 占用，能回滚到已知组合',
  ],
  at: [8,7,4,4,5,6,6,3,3,2,1],
}));
