export const meta = {
  name: 'oauth2-authorization-code-pkce-flow-v2',
  article: 'knowledge/backend/auth/oauth2.md',
  alt: 'Authorization Code 加 PKCE 的时序。客户端先生成随机的 code_verifier，算出 code_challenge = SHA256(verifier)，再生成 state（OIDC 还有 nonce）。① 浏览器带 challenge 和 state 跳到授权端点；② 用户登录并同意；③ 授权服务器重定向回 redirect_uri，带一次性的 code 和原样的 state，客户端核对 state 防 CSRF；④ 客户端后端用 code 加 verifier 请求 token 端点，服务器重新哈希 verifier 和之前的 challenge 比对，被截走的 code 没有 verifier 就换不到 token；⑤ 返回 access token（OIDC 另有 id_token，要核对 nonce）；⑥ 带 access token 调资源服务器，资源服务器校验签发者、受众、过期和 scope。access token 存内存，refresh token 放 HttpOnly Cookie，不存 localStorage',
};

export default (k) => {
  const s = [];
  const lanes = [['客户端', 160, 228], ['授权服务器', 520, 156], ['资源服务器', 830, 156]];
  lanes.forEach(([t, x, y0]) => {
    s.push(k.box({ x: x - 90, y: 112, w: 180, h: 44, title: t, titleSize: 'label', tone: 'muted' }));
    s.push(`<path d="M ${x} ${y0} V 448" fill="none" stroke="${k.t.line}" stroke-width="1.2" stroke-dasharray="4 4"/>`);
  });
  s.push(k.box({ x: 40, y: 164, w: 240, h: 60, title: '生成 verifier → challenge', sub: '再加一个 state', titleSize: 'label', tone: 'info' }));
  const msgs = [
    [160, 520, 256, '① 跳转授权：challenge + state', 'accent', 340],
    [520, 160, 326, '③ 回调：code + state（核对 state）', 'accent', 340],
    [160, 520, 366, '④ code + verifier（服务端重新哈希比对）', 'warn', 340],
    [520, 160, 406, '⑤ access token', 'ok', 340],
    [160, 830, 440, '⑥ 带 token 调接口', 'ok', 680],
  ];
  msgs.forEach(([a, b, y, label, tone, lx]) => {
    s.push(k.arrow({ points: [[a, y], [b, y]], tone }));
    s.push(k.text({ x: lx, y: y - 8, text: label, size: 'label', anchor: 'middle', tone }));
  });
  s.push(k.text({ x: 536, y: 296, text: '② 用户登录并同意', size: 'label', anchor: 'start', tone: 'muted' }));

  return k.figure({
    h: 580,
    title: 'OAuth2 授权码 + PKCE：截走 code 也换不到 token',
    subtitle: 'SPA 和移动端存不住 client_secret，就用一次性的 verifier 证明“换 token 的还是发起授权的那个人”',
    body: s.join('') + k.note({ x: 40, y: 480, w: 880, h: 64, lead: '存放：', text: 'access token 放内存，refresh token 放 HttpOnly Cookie，不放 localStorage。' }),
  });
};
