export const meta = {
  name: 'backup-restore-rpo-rto-drill-v2',
  article: 'knowledge/backend/ops/backup-restore.md',
  alt: '数据库备份与恢复的闭环。先定目标：RPO 是最多允许丢失多久的数据，RTO 是多久内恢复服务。然后定期做基础备份，持续归档 WAL，以便按时间点恢复；按 3-2-1 原则保留多份副本，放在不同故障域，且至少一份不受生产账号的删除权限控制。最后在隔离环境做恢复演练：恢复、校验、计时；演练结果反过来修正容量、保留期和运行手册。不同事故要不同的恢复方式：误删一行，按时间点恢复到旁库再挑数据回写；整库损坏，用基础备份加重放 WAL；账号被攻破或被勒索删除，只能靠不受生产账号控制的不可变副本。保留期要覆盖发现延迟：误写一个月后才发现，只留七天就救不回来。备份成功不等于能恢复',
};

export default (k) => {
  const s = [];
  const st = [['定目标', 'RPO：丢多少\nRTO：多久恢复', 'accent'], ['基础备份', '定期全量', 'info'], ['WAL 归档', '持续归档\n可按时间点恢复', 'info'], ['3-2-1 副本', '不同故障域\n一份删不掉', 'warn'], ['隔离演练', '恢复 · 校验\n计时', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 4 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.arrow({ points: [[840, 214], [840, 240], [120, 240], [120, 214]], tone: 'ok', dashed: true }));
  s.push(k.text({ x: 160, y: 266, text: '演练结果反过来修正容量、保留期和运行手册', size: 'label', tone: 'ok' }));
  s.push(k.text({ x: 40, y: 310, text: '不同事故，恢复方式不同：', size: 'label', tone: 'muted' }));
  [['误删一行', '按时间点恢复到旁库\n再挑数据回写', 'muted'], ['整库损坏', '基础备份\n+ 重放 WAL', 'muted'], ['账号被攻破 / 勒索', '只能靠不受生产账号\n控制的不可变副本', 'bad']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 324, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 550,
    title: '备份与恢复：从 RPO/RTO 倒推，靠演练证明',
    subtitle: '备份成功不等于数据可恢复',
    body: s.join('') + k.note({ x: 40, y: 440, w: 880, h: 64, lead: '保留期要覆盖发现延迟：', text: '误写一个月后才发现，只留七天就救不回来。' }),
  });
};
