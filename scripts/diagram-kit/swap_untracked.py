# 用法：python3 swap_untracked.py batchId plan.json（在资源仓根目录运行）
# 给台账里没有记录的旧图换新（Archify / Excalidraw / 旧 SVG / mermaid 导出图等，2026-12-01 起）。
# plan.json: [{"article","old","new","caption"}]；old 是文章里旧图文件名（含扩展名）。
# 图片 alt 取新源码 meta.alt，图下说明换成 caption（原来没有就插一行）；台账追加一条 rendered 记录。
import json,hashlib,re,sys,os
sha=lambda f: hashlib.sha256(open(f,'rb').read()).hexdigest()
batch,plan=sys.argv[1],json.load(open(sys.argv[2]))
ledger='.codex/diagram-migration-history.json'
d=json.load(open(ledger))
manifest=open('knowledge/pdf-static-images.json').read()
for p in plan:
  art,old,new,cap=p['article'],p['old'],p['new'],p['caption']
  src=f'images/diagram-sources/{new}.aj.mjs'
  alt=re.search(r"alt: '(.*)',\n",open(src).read()).group(1)
  lines=open(art).read().split('\n')
  idx=[i for i,l in enumerate(lines) if f'/images/{old})' in l]
  assert len(idx)==1,(art,old,idx)
  i=idx[0]
  lines[i]=f'![{alt}](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/{new}.dark.png)'
  nxt=lines[i+1] if i+1<len(lines) else ''
  if nxt.startswith('*') and nxt.endswith('*') and len(nxt)>2: lines[i+1]=f'*{cap}*'
  else: lines.insert(i+1,f'*{cap}*')
  open(art,'w').write('\n'.join(lines))
  oldp=f'images/{old}'
  d['records'].append({
    "key": os.path.basename(art)[:-3], "articlePath": art, "status": "rendered",
    "legacyAssets": [{"path": oldp, "sha256": sha(oldp) if os.path.exists(oldp) else None, "provenance": "untracked_static_diagram"}],
    "renderer": "aj-diagrams", "diagramType": "themed-svg", "batchId": batch,
    "replacementAssets": [{"source":src,"sourceSha256":sha(src),"darkPng":f"images/{new}.dark.png","lightPng":f"images/{new}.light.png","darkSha256":sha(f"images/{new}.dark.png"),"lightSha256":sha(f"images/{new}.light.png")}],
  })
  manifest,c=re.subn(r'("articlePath": "'+re.escape(art)+r'",\s*"articleSha256": ")[a-f0-9]{64}',lambda m:m.group(1)+sha(art),manifest)
  print(art, old, '->', new, 'manifest', c)
open('knowledge/pdf-static-images.json','w').write(manifest)
open(ledger,'w').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
