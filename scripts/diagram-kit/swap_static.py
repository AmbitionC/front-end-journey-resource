# 用法：python3 swap_static.py batchId plan.json（在资源仓根目录运行）
# plan.json: [{"key","old","new","caption"}]；old 是文章里旧图文件名（含扩展名），
# 图片 alt 取新源码 meta.alt，图下说明换成 caption；台账改 rendered 并登记新图。
import json,hashlib,re,sys
sha=lambda f: hashlib.sha256(open(f,'rb').read()).hexdigest()
batch,plan=sys.argv[1],json.load(open(sys.argv[2]))
d=json.load(open('.codex/diagram-migration-history.json'))
recs={}
def walk(o):
  if isinstance(o,dict):
    if 'articlePath' in o and 'status' in o: recs.setdefault(o['key'],[]).append(o)
    for v in o.values(): walk(v)
  elif isinstance(o,list):
    for v in o: walk(v)
walk(d)
manifest=open('knowledge/pdf-static-images.json').read()
for p in plan:
  key,old,new,cap=p['key'],p['old'],p['new'],p['caption']
  rec=recs[key][0]; art=rec['articlePath']
  src=f'images/diagram-sources/{new}.aj.mjs'
  alt=re.search(r"alt: '(.*)',\n",open(src).read()).group(1)
  lines=open(art).read().split('\n')
  idx=[i for i,l in enumerate(lines) if f'/images/{old})' in l]
  assert len(idx)==1,(key,old,idx)
  i=idx[0]
  lines[i]=f'![{alt}](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/{new}.dark.png)'
  if i+1<len(lines) and lines[i+1].startswith('*') and lines[i+1].endswith('*'): lines[i+1]=f'*{cap}*'
  else: lines.insert(i+1,f'*{cap}*')
  open(art,'w').write('\n'.join(lines))
  for r in recs[key]:
    r.update({"status":"rendered","renderer":"aj-diagrams","diagramType":"themed-svg","batchId":batch})
    r['replacementAssets']=[{"source":src,"sourceSha256":sha(src),"darkPng":f"images/{new}.dark.png","lightPng":f"images/{new}.light.png","darkSha256":sha(f"images/{new}.dark.png"),"lightSha256":sha(f"images/{new}.light.png")}]
  manifest,c=re.subn(r'("articlePath": "'+re.escape(art)+r'",\s*"articleSha256": ")[a-f0-9]{64}',lambda m:m.group(1)+sha(art),manifest)
  print(key, art, 'manifest', c)
open('knowledge/pdf-static-images.json','w').write(manifest)
open('.codex/diagram-migration-history.json','w').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
