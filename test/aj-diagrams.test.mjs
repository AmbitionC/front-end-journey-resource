import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readdirSync } from 'node:fs';
import { buildHtml, preferLightDiagrams } from '../scripts/build-materials.mjs';
import { createKit } from '../scripts/diagram-kit/kit.mjs';

const OSS = 'https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com';

test('PDF 换用 aj-diagrams 浅色版，只动资源仓 images 下的 .dark.png', () => {
  const md = `![a](${OSS}/images/x-v1.dark.png)\n![b](https://example.com/images/y.dark.png)\n![c](${OSS}/images/z.png)\n`;
  const out = preferLightDiagrams(md);
  assert.match(out, /images\/x-v1\.light\.png\)/);
  assert.match(out, /example\.com\/images\/y\.dark\.png/);
  assert.match(out, /images\/z\.png/);
});

test('buildHtml 输出里引用的是浅色版', () => {
  const tree = { label: '分类', children: [{ key: 'a', label: '文章', isLeaf: true }] };
  const built = buildHtml(tree, '父级', () => `正文\n\n![图](${OSS}/images/demo-v1.dark.png)\n`);
  assert.match(built.html, /demo-v1\.light\.png/);
  assert.doesNotMatch(built.html, /demo-v1\.dark\.png/);
});

test('每份 aj-diagrams 源码都有深浅两版产物', () => {
  const dir = new URL('../images/diagram-sources/', import.meta.url);
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.aj.mjs'))) {
    const name = f.replace(/\.aj\.mjs$/, '');
    for (const theme of ['dark', 'light'])
      assert.ok(existsSync(new URL(`../images/${name}.${theme}.png`, import.meta.url)), `缺 ${name}.${theme}.png`);
  }
});

test('面板一律最先画，不会盖住先写的箭头', () => {
  const k = createKit('dark');
  const svg = k.figure({ h: 300, body: k.arrow({ points: [[100, 40], [100, 200]] }) + k.panel({ x: 40, y: 100, w: 200, h: 150, label: '面板' }) });
  const panelAt = svg.indexOf('data-panel="1"'), arrowAt = svg.indexOf('marker-end');
  assert.ok(panelAt > 0 && arrowAt > 0 && panelAt < arrowAt, '面板矩形应排在箭头之前');
});

// 2026-12-01：Archify / Excalidraw / 旧 SVG / mermaid 导出图曾因不在迁移台账里被漏掉。
// 知识库正文里引用资源仓 images 的图，一律得是 aj-diagrams 产物，并且源码在仓库里。
test('知识库配图全部来自 aj-diagrams（有源码、引用深色版）', async () => {
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : []);
  const bad = [];
  for (const file of walk('knowledge')) {
    let fenced = false;
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
      if (fenced) return;
      for (const m of line.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
        const url = m[1];
        if (!url.startsWith(`${OSS}/images/`)) continue;
        const name = url.slice(`${OSS}/images/`.length);
        // 2026-12-14 owner：前沿速递是对大厂原文的编译，配图直接用原文里的图并注明图源，
        // 这类图统一命名 frontier-orig-*，只允许出现在 knowledge/frontier/ 下。
        if (/^frontier-orig-[\w.-]+\.(webp|gif|svg|png|jpe?g)$/.test(name) && file.includes(`${join('knowledge', 'frontier')}`)) {
          if (!existsSync(`images/${name}`)) bad.push(`${file}:${i + 1} ${name}（文件不存在）`);
          continue;
        }
        const base = name.replace(/\.dark\.png$/, '');
        if (base === name || !existsSync(`images/diagram-sources/${base}.aj.mjs`)) bad.push(`${file}:${i + 1} ${name}`);
      }
    });
  }
  assert.deepEqual(bad, [], `这些图不是 aj-diagrams 产物，按 .claude/skills/aj-diagrams 重画：\n${bad.join('\n')}`);
});
