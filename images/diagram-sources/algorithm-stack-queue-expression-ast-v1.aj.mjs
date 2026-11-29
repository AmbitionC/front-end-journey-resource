export const meta = {
  name: 'algorithm-stack-queue-expression-ast-v1',
  article: 'knowledge/cs/algorithm/algorithm-stack-queue.md',
  alt: '教材表达式先分词，用运算符栈与值或AST片段栈按括号、优先级和元数构造AST，再进行类型检查和短路求值；图中两栈是刚读完10且尚未处理右括号的快照，不是最终状态。',
};

export default (k) => k.figure({
  h: 760,
  title: '表达式：两栈先构树，逻辑运算再短路求值',
  subtitle: '教材合同：! > 比较 > 相等 > && > ||；! 是一元运算；不支持一元负号',
  body: [
    k.box({ x: 40, y: 130, w: 270, h: 80, title: '(a > 10) && !flag', sub: '构造的教学输入', titleSize: 'body' }),
    k.arrow({ points: [[310, 170], [376, 170]] }),
    k.box({ x: 380, y: 130, w: 210, h: 80, title: '词法分析', sub: '标识符、常量、符号', titleSize: 'body' }),
    k.arrow({ points: [[485, 210], [485, 240], [290, 240], [290, 296]] }),
    k.arrow({ points: [[485, 240], [640, 240], [640, 296]] }),
    k.text({ x: 40, y: 270, text: '快照：读完 10\n右括号尚未处理\n栈顶在右', size: 'label', tone: 'muted' }),
    k.box({ x: 180, y: 300, w: 220, h: 90, title: '(  >', sub: '运算符栈', titleSize: 'body', tone: 'info' }),
    k.box({ x: 520, y: 300, w: 240, h: 90, title: 'a  |  10', sub: '值 / AST 片段栈', titleSize: 'body', tone: 'accent' }),
    k.arrow({ points: [[290, 390], [290, 418], [430, 418], [430, 436]] }),
    k.arrow({ points: [[640, 390], [640, 418], [530, 418], [530, 436]] }),
    k.box({ x: 340, y: 440, w: 280, h: 80, title: '遇 )：归约 >，移除 (', sub: '剩余 token 继续按规则构树', titleSize: 'body' }),
    k.arrow({ points: [[480, 520], [480, 542], [380, 542], [380, 560]] }),
    k.box({ x: 180, y: 565, w: 400, h: 85, title: '&& ( >(a,10), !(flag) )', sub: '完整输入对应的 AST 结构', titleSize: 'body', tone: 'accent' }),
    k.arrow({ points: [[580, 608], [656, 608]] }),
    k.box({ x: 660, y: 565, w: 260, h: 85, title: '类型检查与求值 → true', sub: '本例 a = 12，flag = false', titleSize: 'body' }),
    k.note({ x: 40, y: 690, w: 880, h: 50, lead: '分开处理', text: '两栈只构树；&& / || 求值时依据左子树结果决定是否访问右子树。' }),
  ].join(''),
});
