export const meta = {
  name: 'frontier-anthropic-memory-pokemon-contrast-v1',
  article: 'knowledge/frontier/frontier-anthropic-agent-memory-dreaming.md',
  alt: '让模型玩宝可梦红，约一万步时对比两种记忆方式：Sonnet 3.7 什么都记，写了 413 个文件、约 98 万字符，连金钱、位置这种屏幕上就能看到的东西也记，很快过期，只拿到 1 枚徽章；Fable 5 只记屏幕上看不到的东西，比如策略、计划和验证过的规则，只有 10 个文件、约 4.3 万字符，拿到 4 枚徽章。',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 130, w: 420, h: 260, label: 'Sonnet 3.7：什么都记', tone: 'bad' }));
  s.push(k.panel({ x: 500, y: 130, w: 420, h: 260, label: 'Fable 5：只记看不到的', tone: 'accent' }));
  const stat = (x, tone, a, b, c) => {
    s.push(k.box({ x: x + 24, y: 170, w: 180, h: 80, title: a[0], sub: a[1], titleSize: 'heading', tone }));
    s.push(k.box({ x: x + 216, y: 170, w: 180, h: 80, title: b[0], sub: b[1], titleSize: 'heading', tone }));
    c.forEach((t, i) => s.push(k.text({ x: x + 24, y: 290 + i * 30, text: t, size: 'body', tone: i === c.length - 1 ? tone : 'sec', weight: i === c.length - 1 ? 600 : 400 })));
  };
  stat(40, 'bad', ['413 个文件', '约 98 万字符'], ['1 枚徽章', '约第一万步时'], ['每场战斗、道具、NPC 各一个文件', '连金钱、位置也记，很快过期', '有一段 17 步只顾整理文件', '结论：记得多，反而被拖累']);
  stat(500, 'accent', ['10 个文件', '约 4.3 万字符'], ['4 枚徽章', '约第一万步时'], ['只记策略、计划、验证过的规则', '屏幕上能看到的一律不记', '一个总文件放当前目标', '结论：记得少而准，走得更远']);
  return k.figure({
    h: 530,
    title: '记得多不等于记得好：宝可梦实验里的两种记忆',
    subtitle: '同样给一个可读写的记忆文件夹，看两个模型各自记了什么',
    body: s.join('') + k.note({ x: 40, y: 420, w: 880, h: 64, lead: '写记忆是在预测未来：', text: '值得记的是以后会用到、又没法当场看到的东西；当场能看到的状态一记就过期。' }),
  });
};
