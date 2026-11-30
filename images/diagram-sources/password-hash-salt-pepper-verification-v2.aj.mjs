export const meta = {
  name: 'password-hash-salt-pepper-verification-v2',
  article: 'knowledge/backend/auth/password-encrypt.md',
  alt: '密码存储和校验流程。注册时：明文密码加上每个用户唯一的随机盐，送进慢哈希函数 Argon2id 或 bcrypt，胡椒来自独立的密钥库，不和数据库放在一起；存下来的是包含算法、参数、盐和哈希值的一串字符。登录时从右往左：先取出这个用户的盐和参数，用同样参数对输入的密码重算，再做常量时间比较；通过后如果参数已经过时，就用新参数重新哈希。哈希不是加密，不可逆，没有解密这一步；MD5 和 SHA-256 太快，GPU 每秒能猜数十亿次，不适合存密码',
};

export default (k) => {
  const s = [];
  const r1 = [['注册：明文密码', '只在内存里\n用完即丢', 'muted'], ['加唯一盐', '每个用户随机生成\n防彩虹表', 'info'], ['慢哈希 KDF', 'Argon2id / bcrypt\n胡椒来自独立密钥库', 'warn'], ['存储哈希串', '算法 · 参数\n盐 · 哈希值', 'ok']];
  r1.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 224;
    s.push(k.box({ x, y: 130, w: 208, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 3) s.push(k.arrow({ points: [[x + 208, 172], [x + 224, 172]] }));
  });
  s.push(k.arrow({ points: [[816, 214], [816, 270]] }));
  const r2 = [['取出盐和参数', '登录：连同用户\n输入的密码', 'info'], ['同参数重算', '同一个 KDF\n同一个盐和胡椒', 'warn'], ['常量时间比较', '不因提前不等\n泄露时间差', 'accent'], ['参数过时就重哈希', '登录成功时\n换成新参数', 'ok']];
  r2.forEach(([t, sub, tone], i) => {
    const x = 712 - i * 224;
    s.push(k.box({ x, y: 270, w: 208, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 3) s.push(k.arrow({ points: [[x, 312], [x - 16, 312]] }));
  });
  [['哈希不是加密', '不可逆，没有解密这一步\n泄库后也拿不回明文', 'muted'], ['为什么不用 MD5 / SHA-256', '算得太快，GPU 每秒猜数十亿次\n慢哈希故意耗时间和内存', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 400, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 620,
    title: '密码存储：加盐慢哈希，登录时重算比较',
    subtitle: '数据库里永远不存明文，也不存可解密的密文',
    body: s.join('') + k.note({ x: 40, y: 514, w: 880, h: 64, lead: '要点：', text: '盐公开但唯一，胡椒保密且单独存放，算法参数随哈希一起存。' }),
  });
};
