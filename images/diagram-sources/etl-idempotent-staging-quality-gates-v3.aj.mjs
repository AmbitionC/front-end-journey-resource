export const meta = {
  name: 'etl-idempotent-staging-quality-gates-v3',
  article: 'knowledge/data/pipeline/etl-design.md',
  alt: 'ETL 流水线的幂等设计。数据源（数据库、API、文件）按水位线做增量抽取，比如按 updated_at；原始数据原样落到不可变的 staging；质量门禁做校验和去重；转换时单条失败不能拖垮整批；加载按不可变批次用原子分区替换或稳定键确定性 upsert，才保证重跑结果一致。旁路处理三件事：坏数据进死信队列单独存，修好后重放；每一步写 checkpoint 记录进度，失败后从安全点重跑；水位线之后才到的迟到数据走回补分支。核心是幂等：同一批重跑多少次，结果都一样',
};

export default (k) => {
  const s = [];
  const st = [['数据源', 'DB · API\n文件', 'muted'], ['增量抽取', '按水位线\nupdated_at', 'info'], ['staging', '原样落地\n不可变', 'muted'], ['质量门禁', '校验 · 去重', 'warn'], ['转换', '单条失败\n不拖垮整批', 'info'], ['加载', '原子分区替换\n确定性 upsert', 'ok']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 149;
    s.push(k.box({ x, y: 130, w: 135, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 5 }));
    if (i < 5) s.push(k.arrow({ points: [[x + 135, 172], [x + 149, 172]] }));
  });
  s.push(k.text({ x: 40, y: 256, text: '旁路处理：', size: 'label', tone: 'muted' }));
  [['死信队列', '坏数据单独存\n修好后重放', 'bad'], ['checkpoint', '每步记录进度\n从安全点重跑', 'info'], ['迟到数据', '水位线之后才到\n走回补分支', 'warn']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 270, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 500,
    title: 'ETL：增量抽取、原样落地、门禁、幂等加载',
    subtitle: '检查点必须对应已安全提交的进度',
    body: s.join('') + k.note({ x: 40, y: 386, w: 880, h: 64, lead: '幂等是核心：', text: '固定输入、稳定键、确定性写入，方可保证批次重跑效果相同。' }),
  });
};
