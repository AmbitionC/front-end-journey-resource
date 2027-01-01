import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import test from 'node:test';
import { leafPath, readBounded } from '../scripts/resource-paths.mjs';
import { leaves } from '../scripts/validate-tree.mjs';

// Reading uses object storage. The search index currently stores utf8mb3, so
// a successful upload alone cannot prove that the same body reached search.
// Remove this check when the index and its write path support utf8mb4.
test('published knowledge bodies fit the current search index', async () => {
  const root = resolve(import.meta.dirname, '..');
  const tree = JSON.parse(await readBounded(root, 'knowledge/_tree.json', 'knowledge'));
  const incompatible = [];
  for (const leaf of leaves(tree)) {
    const path = leafPath('knowledge', leaf);
    const body = (await readBounded(root, path, 'knowledge')).toString('utf8');
    const match = /[\u{10000}-\u{10ffff}]/u.exec(body);
    if (match) incompatible.push(path + ':' + body.slice(0, match.index).split('\n').length);
  }
  assert.deepEqual(incompatible, [], '正文含当前检索索引无法保存的字符。保留示例语义，用对应语言支持的转义写法并验证渲染。');
});
