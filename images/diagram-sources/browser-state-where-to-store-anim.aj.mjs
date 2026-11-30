import still, { meta as base } from './browser-state-where-to-store-v2.aj.mjs';

export const meta = {
  name: 'browser-state-where-to-store-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'URL：可分享、可回退的筛选，随导航走',
    '内存 state：组件瞬时交互，只活在当前页面',
    'sessionStorage：本标签页的短期草稿',
    'localStorage：非敏感偏好，同 origin 跨标签页持久',
    'IndexedDB：大量离线结构化数据，异步、有事务',
    'HttpOnly Cookie：服务器会话标识，脚本读不到，随请求自动发送',
    '长期 bearer token 别放 Web Storage：XSS 能直接读走',
  ],
  at: [0,0,0,0,0,1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4,5,5,5,5,5,6,6,6,6,6,7],
}));
