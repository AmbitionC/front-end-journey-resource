import still, { meta as base } from './object-storage-presigned-upload-v2.aj.mjs';

export const meta = {
  name: 'object-storage-presigned-upload-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '① 客户端向业务服务申请上传',
    '② 业务服务认证、查配额，建 pending object；签名锁定方法、类型和大小',
    '③ 返回短期 PUT 签名',
    '④ 客户端直传对象存储，不经过业务服务',
    '⑤ 发完成通知，可能重复到达',
    '⑥ 服务端用 HEAD 校验大小、类型和 hash',
    '⑦ 校验通过才标记 ready；扫描完成前隔离下载，200 不等于可用',
    '版本：删除只留 delete marker，数据库记正在使用的 versionId',
    '生命周期：清理过期 pending 和未完成的 multipart',
    '完成回调要幂等：pending → ready 只能发生一次',
  ],
  at: [0,0,0,1,2,3,4,5,6,7,8,9,10],
}));
