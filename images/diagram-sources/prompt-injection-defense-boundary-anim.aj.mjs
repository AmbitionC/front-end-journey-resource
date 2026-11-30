import still, { meta as base } from './prompt-injection-defense-boundary-v4.aj.mjs';

export const meta = {
  name: 'prompt-injection-defense-boundary-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '用户输入、网页、文件、工具返回都是不可信内容',
    '模型内只能降低概率：角色标记、输入检测、评审模型、泄露检测都可能漏判',
    '模型外由执行层强制确定性边界。① 策略：principal 和 tenant 来自受信任会话',
    '② 契约：服务端再验 Schema、范围和收件人',
    '③ 执行：限出口、凭据和次数，写操作带幂等键',
    '④ 高风险动作绑定精确参数，显式批准并审计',
    '残余攻击可能穿过概率层，执行层限定它能造成的影响',
    'System Prompt 按「可能泄露」来设计，不放密钥和隐式授权',
    '设计目标：即使模型被诱导，也越不过授权和最小权限边界',
  ],
  at: [1,1,1,1,1,2,2,2,3,3,3,4,5,6,7,7,8,9],
}));
