import still, { meta as base } from './agent-sandbox-capability-boundary-v2.aj.mjs';

export const meta = {
  name: 'agent-sandbox-capability-boundary-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'Agent 请求跑一段代码',
    '策略服务校验身份、租户、审批与预算，只发窄能力',
    '能力不可转授、会过期：只读 3 个文件、只能 GET 一个 origin、限时 30 秒、绑定 job ID',
    '沙箱一次一环境：非特权用户、seccomp 白名单、资源预算、网络默认拒绝',
    '输出检查：限字节、剥控制字符，当数据不当指令',
    '返回调用方，摘要写进审计日志',
    '不继承宿主环境：不复制环境变量、HOME 或云凭证',
  ],
  at: [1,2,3,3,3,3,3,3,4,4,4,4,4,2,3,4,5,6,5,6,7],
}));
