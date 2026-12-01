export const meta = {
  name: 'control-data-plane-split-v1',
  article: 'knowledge/backend/framework/control-data-plane.md',
  alt: '以模型网关为例的控制平面与数据平面：控制平面接收管理操作，维护带版本的路由、额度和部署策略并下发；数据平面按已生效的策略版本处理每个请求，鉴权、选后端、转发，并把生效版本和健康状态上报；与控制平面失联时按显式规则使用缓存的最后有效版本或拒绝',
};
export default (k) => k.figure({
  h: 600,
  title: '控制平面管「怎么做」，数据平面做「每一次」',
  subtitle: '以模型网关为例；同一个进程也可能两种职责都有，别只看服务名判断',
  body: [
    k.panel({ x: 40, y: 112, w: 880, h: 150, label: '控制平面：低频、改配置' }),
    k.box({ x: 60, y: 160, w: 220, h: 80, title: '管理操作', sub: '改路由、调额度', tone: 'muted' }),
    k.box({ x: 340, y: 160, w: 280, h: 80, title: '策略存储', sub: '路由、额度、部署 · 版本 v12', tone: 'info' }),
    k.arrow({ points: [[280, 200], [340, 200]] }),
    k.panel({ x: 40, y: 330, w: 880, h: 150, label: '数据平面：高频、处理请求' }),
    k.box({ x: 60, y: 378, w: 220, h: 80, title: '用户请求', tone: 'muted' }),
    k.box({ x: 340, y: 378, w: 280, h: 80, title: '网关实例', sub: '按 v12 鉴权、选后端', tone: 'accent' }),
    k.box({ x: 680, y: 378, w: 220, h: 80, title: '模型后端', tone: 'muted' }),
    k.arrow({ points: [[280, 418], [340, 418]] }),
    k.arrow({ points: [[620, 418], [680, 418]] }),
    k.arrow({ points: [[440, 240], [440, 378]], tone: 'accent', label: '下发版本化策略', labelAt: [430, 300], labelAnchor: 'end' }),
    k.arrow({ points: [[520, 378], [520, 240]], dashed: true, label: '上报生效版本、健康', labelAt: [532, 300], labelAnchor: 'start' }),
    k.box({ x: 660, y: 150, w: 240, h: 100, title: '失联时怎么办', sub: '用缓存的最后有效版本\n过期后按规则拒绝', tone: 'warn' }),
    k.note({ x: 40, y: 504, w: 880, h: 56, lead: '分开的好处：', text: '两边各自扩缩容、各自设权限，控制面挂了请求还能照常走。' }),
  ].join(''),
});
