// 仅当前已审数据结构题源的两处讲解直接写出对应题的答案。
// 不裁剪原图、不改文章和题干；在题册中以原图树条件和原表前两列代替，
// 原教学图、码字表、完整递推表原样进入各题答区。新全文须独立复核。
import { sha256 } from './content-review.mjs';
import { splitQuestionAnswers } from './pdf-questions.mjs';

const ARTICLE_SHAS = new Set([
  '83bc8105c9aa232e0abd05605aa995d98897ccfdeec0b635a114be05accacbb0',
  'e9583a65081c18a42066ee9035b0c9afca083e95177a3f42ccae85365b53afc2',
  '45707478b8d4b2aa5ada976d60ed33b056d8e58cfab87f80dc4f2cee142a603d',
]);
const IMG = 'https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/soe-data-structures-mcq-huffman-v1.png';
const HUFFMAN = '80f758b5261788d90d07e540d94f4c1653ed96173556fcdf5e04ae06e8e2c42a';
const RECURRENCE = '4803142a1420fa9602ef6b0e3a5993bbd4f04d838ddaa678d47aae9923d45c06';
const Q3 = '高频考点题 3：为什么四个符号不一定各用两位';
const Q9 = '高频考点题 9：哪些递推式同为线性';
const fail = () => { throw new Error('soe-data-structures-mcq 题册原文、教学图或递推表变更，须重新复核题答范围'); };

// 来自原图题设的节点、权重和左右边（原图 SHA e913da28…）。不带码字、码长或 WPL。
const TREE_INPUT = '下面使用权重 `A:2、B:3、C:7、D:8`。\n\n'
  + '原图左右摆放：根20的左孩子是D8，右孩子是12；12的左孩子是5，右孩子是C7；5的左孩子是A2，右孩子是B3。左边标0，右边标1。\n\n'
  + '*原图及完整码表见答案与解析。*';

function exactRange(markdown, start, end, digest) {
  if (markdown.split(start).length !== 2 || markdown.split(end).length !== 2) fail();
  const from = markdown.indexOf(start), to = markdown.indexOf(end);
  if (from < 0 || to <= from) fail();
  const block = markdown.slice(from, to);
  if (sha256(block) !== digest) fail();
  return block;
}

export function splitReviewedSoeData(markdown, hint) {
  if (!ARTICLE_SHAS.has(sha256(markdown)) || markdown.split(IMG).length !== 2) fail();
  const huffman = exactRange(markdown, '下面使用权重', '\n\n交换任一内部结点', HUFFMAN);
  const recurrence = exactRange(markdown, '| 编号 | 递推式 | 手算依据 | 紧确渐近阶 |', '\n\n分治不意味着', RECURRENCE);
  const rows = recurrence.split('\n');
  if (rows.length !== 8) fail();
  const inputRows = rows.map(row => {
    const parts = row.split('|');
    if (parts.length !== 6 || parts[0] || parts[5]) fail();
    return '|' + parts[1] + '|' + parts[2] + '|';
  }).join('\n');
  const input = markdown.replace(huffman, TREE_INPUT).replace(recurrence, inputRows);
  const split = splitQuestionAnswers(input, { hint });
  if (split.body.includes(IMG) || split.answers.some(a=>a.text.includes(IMG))
    || split.answers.length !== 9 || split.answers[2]?.title !== Q3 || split.answers[8]?.title !== Q9) fail();
  split.answers[2].text += '\n\n' + huffman;
  split.answers[8].text += '\n\n' + recurrence;
  return split;
}
