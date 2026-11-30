import still, { meta as base } from './jwt-validation-trust-boundary-v3.aj.mjs';

export const meta = {
  name: 'jwt-validation-trust-boundary-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'JWT 三段：header、payload、signature，用点连起来',
    '前两段只是 Base64URL 编码，谁都能读；签名覆盖前两段，改一处就验签失败',
    '服务端验证按顺序走，一步失败就终止',
    '① 固定算法白名单，不信 token 自带的 alg',
    '② 从受信公钥集合里按 kid 选密钥',
    '③ 验签：确认没被篡改',
    '④ 校验 claims：iss、aud、exp、sub；⑤ 验签不等于有权，还要查当前授权',
    'Access Token 期限短；Refresh Token 由服务端原子轮换、只用一次',
    '撤销的取舍：短过期到期前仍有效，即时撤销靠 jti 黑名单或 tokenVersion',
  ],
  at: [1,1,1,1,1,2,2,2,3,4,4,5,5,6,6,7,7,7,7,8,8,9],
}));
