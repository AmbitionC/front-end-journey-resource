import still, { meta as base } from './http-message-semantics-framing-v2.aj.mjs';

export const meta = {
  name: 'http-message-semantics-framing-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '请求的起始行：方法、路径和版本',
    '字段区：Host、Content-Type、Content-Length',
    '一个空行（CRLF）把字段和内容隔开',
    '最后是可选的内容',
    '响应结构一样：起始行是状态码，然后字段区、空行、内容',
    '语义层（RFC 9110）：方法、状态码、字段是什么意思，HTTP/1.1、2、3 共用',
    '定界层（HTTP/1.1，RFC 9112）：Content-Length 或 chunked 决定内容在哪结束',
    '如果 Content-Length 和 Transfer-Encoding 同时出现',
    '前后节点各认一个，就会切出不同边界，形成请求走私',
    '所以要按规范拒绝或规范化，发送方也不要同时发送两者',
  ],
  at: [1,1,1,2,2,2,2,3,3,4,4,5,5,5,5,5,5,5,5,5,5,5,6,7,8,9,10,8,9,10],
}));
