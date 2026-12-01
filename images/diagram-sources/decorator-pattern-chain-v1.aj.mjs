export const meta = {
  name: 'decorator-pattern-chain-v1',
  article: 'knowledge/backend/framework/decorator-pattern.md',
  alt: '装饰器的对象组合：客户端只认 TextReader 接口，调用 PrefixReader.read，它委托内层 UpperReader，UpperReader 再委托 TextSource；TextSource 返回 hello，经 UpperReader 变成 HELLO，再经 PrefixReader 变成 > HELLO 返回客户端',
};
const X = [40, 276, 512, 748];
export default (k) => k.figure({
  h: 440,
  title: '装饰器：一层包一层，调用往里走，结果往外加工',
  subtitle: '四个对象都实现 TextReader.read()；箭头是调用和委托，不是继承',
  body: [
    k.box({ x: X[0], y: 150, w: 172, h: 80, title: '客户端', sub: '只认 TextReader', tone: 'muted' }),
    k.box({ x: X[1], y: 150, w: 172, h: 80, title: 'PrefixReader', sub: '持有 inner', tone: 'accent' }),
    k.box({ x: X[2], y: 150, w: 172, h: 80, title: 'UpperReader', sub: '持有 inner', tone: 'accent' }),
    k.box({ x: X[3], y: 150, w: 172, h: 80, title: 'TextSource', sub: '基础实现', tone: 'info' }),
    ...[0, 1, 2].map((i) => k.arrow({ points: [[X[i] + 172, 176], [X[i + 1], 176]], label: 'read()', labelAt: [X[i] + 204, 140] })),
    ...[0, 1, 2].map((i) => k.arrow({ points: [[X[i + 1], 208], [X[i] + 172, 208]], tone: 'ok', dashed: true })),
    k.text({ x: X[3] + 86, y: 290, text: '"hello"', size: 'body', tone: 'ok', anchor: 'middle', mono: true }),
    k.text({ x: X[2] + 86, y: 290, text: '"HELLO"', size: 'body', tone: 'ok', anchor: 'middle', mono: true }),
    k.text({ x: X[1] + 86, y: 290, text: '"> HELLO"', size: 'body', tone: 'ok', anchor: 'middle', mono: true }),
    k.text({ x: X[0] + 86, y: 290, text: '拿到 "> HELLO"', size: 'body', tone: 'ok', anchor: 'middle' }),
    k.text({ x: X[2] + 86, y: 320, text: '转大写', size: 'label', tone: 'muted', anchor: 'middle' }),
    k.text({ x: X[1] + 86, y: 320, text: '加前缀', size: 'label', tone: 'muted', anchor: 'middle' }),
    k.note({ x: 40, y: 356, w: 880, h: 52, lead: '额外行为来自组合：', text: '想要哪些功能就包哪几层，不用为每种组合写子类。' }),
  ].join(''),
});
