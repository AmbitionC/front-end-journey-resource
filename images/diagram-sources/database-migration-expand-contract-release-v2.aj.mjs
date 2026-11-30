export const meta = {
  name: 'database-migration-expand-contract-release-v2',
  article: 'knowledge/backend/storage/database-migration.md',
  alt: '数据库迁移的 Expand、Migrate、Contract 三段。动手前先识别风险：表多大、写入多快、语句拿什么锁、会不会重写整表、旧版本怎么读写、回填怎么限速、失败怎么观测。Expand 只做向后兼容的增加：加可空列、新表、在线建索引，旧版本可以忽略新结构；门禁是旧版本集成测试通过。Migrate 先部署兼容版本（双写或读新兼容旧），再按稳定主键分页小批量回填，可限速、可暂停、每批保存游标；门禁是延迟、错误率、复制延迟不越线，读切换前新旧结果一致。Contract 是最后一步：所有旧实例、异步消费者、报表、脚本和回滚版本都不再依赖旧结构后，先停写旧字段观察，再删兼容代码，最后删旧结构；门禁是依赖扫描为零。回滚窗口内不做不可逆的删除',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 112, w: 880, h: 56, title: '先识别风险：表大小 · 写入速率 · 拿什么锁 · 是否重写整表 · 旧版本怎么读写 · 回填限速', titleSize: 'label', tone: 'muted' }));
  const ph = [['① Expand', '只做兼容的增加\n可空列 · 新表\n在线建索引', 'info', '旧版本测试通过'], ['② Migrate', '部署兼容版本\n按主键小批量回填\n可限速 · 可暂停', 'accent', '指标不越线 · 结果一致'], ['③ Contract', '旧依赖全部退出后\n先停写 · 删兼容代码\n最后删旧结构', 'warn', '依赖扫描为零']];
  ph.forEach(([t, sub, tone, gate], i) => {
    const x = 40 + i * 304;
    s.push(k.box({ x, y: 196, w: 272, h: 130, title: t, sub, titleSize: 'body', tone, strong: true }));
    s.push(k.box({ x, y: 344, w: 272, h: 52, title: `门禁：${gate}`, titleSize: 'label', tone: 'ok' }));
    s.push(k.arrow({ points: [[x + 136, 326], [x + 136, 344]], tone: 'ok' }));
    if (i < 2) s.push(k.arrow({ points: [[x + 272, 261], [x + 304, 261]] }));
  });

  return k.figure({
    h: 530,
    title: '数据库迁移：先加、再迁、最后才删',
    subtitle: '每一段都保证新旧两个版本的应用能同时正常运行',
    body: s.join('') + k.note({ x: 40, y: 432, w: 880, h: 64, lead: '删除是最后一步：', text: '异步消费者、报表、脚本和回滚版本也算旧依赖；回滚窗口内不做不可逆删除。' }),
  });
};
