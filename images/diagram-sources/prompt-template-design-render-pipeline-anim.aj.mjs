import still, { meta as base } from './prompt-template-design-render-pipeline-v3.aj.mjs';

export const meta = {
  name: 'prompt-template-design-render-pipeline-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '带类型的变量：language 走白名单、maxBullets 有上限、sourceId 由服务端生成',
    '不可信正文：限长、带来源、放进分隔区，其中的命令都是数据',
    '固定区域：开发者维护、受版本控制，写任务、成功标准、输出格式和拒答条件',
    '三部分先过 Schema 校验：输入结构对不对',
    '值域与长度：上限、白名单、限长',
    '渲染并转义：数据不逃出边界',
    '渲染后检查：没有 {{ }} 残留，token 不超预算',
    '消息适配后发送，记下版本和内容哈希；测试看最终渲染出的消息',
    '转义、分隔符、防注入是三回事：前两者都挡不住数据里的恶意自然语言',
    '版本约定：Patch 改措辞，Minor 加可选变量，Major 改 Schema、权限或工具',
    '模板本身不开放：普通用户只交结构化变量，预览和发布分离',
  ],
  at: [1,2,3,4,4,4,5,5,6,6,7,7,8,8,8,8,8,9,10,11],
}));
