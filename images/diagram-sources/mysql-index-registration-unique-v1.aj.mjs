export const meta = {
  name: 'mysql-index-registration-unique-v1',
  article: 'knowledge/backend/database/mysql-index.md',
  alt: '两个注册请求都先查到手机号不存在，A 插入并提交后，B 再写相同规范手机号被唯一键拒绝；先查结果不能替代写入约束。',
};

export default (k) => k.figure({
  h: 590,
  title: '并发注册：先查都为空，写入仍只能成功一个',
  subtitle: '教学交错：同一非空规范手机号；图中 A 先提交',
  body: [
    k.box({ x: 45, y: 125, w: 240, h: 70, title: '请求 A：查询', sub: '未找到手机号' }),
    k.box({ x: 675, y: 125, w: 240, h: 70, title: '请求 B：查询', sub: '也未找到手机号' }),
    k.box({ x: 345, y: 255, w: 270, h: 100, title: '数据库唯一约束', sub: 'NOT NULL + UNIQUE', tone: 'accent' }),
    k.arrow({ points: [[165, 195], [165, 285], [345, 285]], label: 'A 插入并提交', labelAt: [230, 270], tone: 'accent' }),
    k.arrow({ points: [[795, 195], [795, 320], [615, 320]], label: 'B 随后插入', labelAt: [730, 305] }),
    k.box({ x: 45, y: 410, w: 240, h: 70, title: 'A：注册成功', sub: '已有账户保留', tone: 'accent' }),
    k.box({ x: 675, y: 410, w: 240, h: 70, title: 'B：重复键冲突', sub: '应用按合同处理', tone: 'bad' }),
    k.arrow({ points: [[405, 355], [405, 445], [285, 445]], tone: 'accent' }),
    k.arrow({ points: [[555, 355], [555, 445], [675, 445]], tone: 'bad' }),
    k.note({ x: 45, y: 520, w: 870, lead: '关键', text: '查询便于反馈；最终写入约束维持唯一性。未提交竞争还可能等待或死锁。' }),
  ].join(''),
});
