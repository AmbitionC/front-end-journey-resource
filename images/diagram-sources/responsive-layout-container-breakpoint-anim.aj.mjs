import still, { meta as base } from './responsive-layout-container-breakpoint-v2.aj.mjs';

export const meta = {
  name: 'responsive-layout-container-breakpoint-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'viewport 层用 @media 决定页面分几栏',
    '同一个卡片放进宽的主栏容器：图文横排',
    '放进窄的侧栏容器：自动改成竖排',
    '@container 看父容器宽度，不猜设备',
    'Flex / Grid：一条轴分配用 Flex，两条轴对齐用 Grid',
    '允许缩小防撑破：min-inline-size: 0、minmax(0, 1fr)',
    'clamp()：字号和间距在上下限之间平滑缩放',
    '输入方式用 hover / pointer 判断，不用宽度猜触屏',
    '验收时拖宽度找溢出，放大后内容不该被裁掉',
  ],
  at: [1,2,3,2,2,2,3,3,3,4,4,5,6,7,8,9],
}));
