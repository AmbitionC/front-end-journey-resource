export const meta = {
  name: 'rag-table-retrieval-schema-values-v1',
  article: 'knowledge/llm/rag/rag-table-retrieval.md',
  alt: '问题先在授权范围内检索Schema，再按需补充行或列取值，校验生成的查询后由数据库计算，样例行不充当全量答案',
};

export default (k) => k.figure({
  h: 640,
  title: 'Text2SQL：Schema 定结构，取值补条件，SQL 做计算',
  subtitle: '读图顺序：先缩小授权结构，再判断是否缺少实际取值；向量召回不是全量查询',
  body: [
    k.box({ x: 40, y: 126, w: 210, h: 76, title: '自然语言问题', sub: '例：US 有多少城市？', titleSize: 'body' }),
    k.arrow({ points: [[250, 164], [286, 164]], tone: 'accent' }),
    k.box({ x: 286, y: 126, w: 330, h: 76, title: '授权范围内检索 Schema', sub: '表、列、类型、允许的 join 与口径', titleSize: 'body', tone: 'accent' }),
    k.arrow({ points: [[616, 164], [656, 164]], tone: 'accent' }),
    k.box({ x: 656, y: 126, w: 264, h: 76, title: '确认条件取值', sub: 'country 实际怎样存？', titleSize: 'body' }),
    k.arrow({ points: [[788, 202], [788, 246]], tone: 'info' }),
    k.box({ x: 534, y: 246, w: 386, h: 90, title: '按需：样例行 / 列去重取值', sub: 'US → United States；不需时跳过', titleSize: 'body', tone: 'info' }),
    k.arrow({ points: [[534, 291], [448, 291], [448, 388]], tone: 'accent' }),
    k.arrow({ points: [[450, 202], [450, 226], [358, 226], [358, 388]], tone: 'accent' }),
    k.box({ x: 40, y: 246, w: 258, h: 90, title: '索引投入按缺口选择', sub: '表多：缩 Schema；行多：查计划', titleSize: 'body', tone: 'info' }),
    k.box({ x: 286, y: 388, w: 330, h: 82, title: '生成计划与 SQL，再校验', sub: '字段、值、join、权限、预算', titleSize: 'body', tone: 'accent' }),
    k.arrow({ points: [[616, 429], [656, 429]], tone: 'accent' }),
    k.box({ x: 656, y: 388, w: 264, h: 82, title: '数据库执行并返回证据', sub: '全量范围内计数 / 聚合', titleSize: 'body', tone: 'ok' }),
    k.note({ x: 40, y: 536, w: 880, h: 66, lead: '不要数 top-k：', text: '召回样例用于理解字段值；总数、排序和聚合由受控查询计算。' }),
  ].join(''),
});
