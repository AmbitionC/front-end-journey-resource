import still, { meta as base } from './rag-loader-parser-layout-tree-v2.aj.mjs';

export const meta = {
  name: 'rag-loader-parser-layout-tree-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    'Loader 取回并解码：超时、大小上限、校验和，MIME 按内容探测',
    '交出 LoadedAsset，Parser 先用原生文本层',
    '质量检查：字符覆盖率、乱码比例、坐标重叠或越界',
    '只对低质量页做 OCR，结果带置信度，是观测不是事实',
    '输出版面树：标题、段落都带页码、坐标和阅读顺序',
    '表格保留行列、表头和合并单元格；图像记资产 ID 和说明',
    'OCR 出的脚注带置信度，并回指正文段落',
    '只有坐标没有顺序，多栏 PDF 会交叉拼接',
    '质量门禁：看覆盖率和顺序，绝不交空文档去 embedding',
  ],
  at: [1,2,2,2,3,3,4,4,5,5,5,5,5,5,5,5,6,6,6,6,7,7,8,9],
}));
