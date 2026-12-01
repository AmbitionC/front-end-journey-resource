import still, { meta as base } from './frontend-state-ownership-v2.aj.mjs';

export const meta = {
  name: 'frontend-state-ownership-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'URL state：筛选、分页放在 query string，前进后退自然同步',
    'local UI：焦点、展开、弹窗放在最近的组件，不外传',
    'form draft：未提交输入归表单 owner，提交后才进服务端',
    'client domain：跨组件流程放 Context 或 store，按变化频率拆分',
    'server state：远端实体的副本放 query cache，过期后 invalidate 再 refetch',
    'external：浏览器 API、WebSocket 走订阅适配层，卸载时清理订阅',
    '派生值不存第二份：用 selector 从单一真相源算出来',
    '全局不等于持久化，也不等于权威；状态放在能覆盖所有消费者的最低 owner',
  ],
  at: [0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6,7,8],
}));
