# 文章里的 SVG 图换成 aj-diagrams PNG 后，pdf-static-images.json 里对应的 svg 条目就没有出处了：删掉并同步 expectedCount。
import json
p='knowledge/pdf-static-images.json'; d=json.load(open(p))
keep=[]
for e in d['entries']:
  if e['kind']=='svg' and e['sourceText'] not in open(e['articlePath']).read():
    print('drop', e['id']); continue
  keep.append(e)
d['entries']=keep; d['expectedCount']=len(keep)
open(p,'w').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
