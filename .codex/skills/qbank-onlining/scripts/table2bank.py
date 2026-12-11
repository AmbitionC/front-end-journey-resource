"""表格型千题册（序号|年份|题目|解析）→ paper.json（字段同 schema.md 第 1 节）。
用法: python3 -I table2bank.py 答案版.pdf 题目版.pdf|- 出处名 输出目录 [--section 言语理解（逻辑填空）] [--limit N]
      [--parts 图形推理=-,定义判断=1000,逻辑判断=2000,类比推理=3000]
题干/选项/解析取自答案版（题目列是完整的），题目版用来逐题比对和补残缺。只搬运，不改字。
去重：同题只留第一次出现的那份，其余记在 duplicates。年份地区放 source.exam，仅内部使用、不发布。
--parts：一本册子分几部分、每部分题号从 1 重排时用。按表头「序号」行出现的次序给出「题型=题号起点」，起点写 - 的部分跳过；
发布题号 = 起点 + 原题号。给了 --parts 就不做逻辑填空专用的空格检查，改查格内配图、引流水印和段落换行。
目前只适配纯文字单选（逻辑填空、定义/逻辑/类比）；题干或解析是图片的册子（图形推理、资料分析）要另加裁图 / OCR。"""
import pymupdf,sys,json,re,os,collections,difflib
pymupdf.TOOLS.mupdf_display_errors(False)
END="。！？；：」』”）)!?;:"
def edges(page):
    xs,ys=collections.Counter(),collections.Counter()
    for dr in page.get_drawings():
        r=dr["rect"]
        if r.width<1.5 and r.height>8: xs[round(r.x0)]+=r.height
        elif r.height<1.5 and r.width>15: ys[round(r.y0,1)]+=r.width
        elif r.width>8 and r.height>8:
            for x in(r.x0,r.x1): xs[round(x)]+=r.height
            for y in(r.y0,r.y1): ys[round(y,1)]+=r.width
    return xs,ys
AD=re.compile(r"[!！]?(?:微信)?公众号[：:]\s*上岸的资料")
def rows(path):
    """yield (页码, [每格的行列表], 行高) —— 行按中心点归格，避免溢出格子的字串到邻行"""
    d=pymupdf.open(path)
    for i,p in enumerate(d):
        tbs=[t for t in p.find_tables().tables if t.col_count>=3]
        if not tbs: continue
        lines=[]; pics=[x["bbox"] for x in p.get_image_info()]
        for b in p.get_text("dict")["blocks"]:
            for ln in b.get("lines",[]):
                for sp in ln["spans"]:
                    if sp["text"].strip(): lines.append((sp["bbox"],sp["text"]))
        for tb in tbs:
            cols=[c for c in tb.rows[0].cells] 
            for r in tb.rows:
                cs=[c for c in r.cells]
                if any(c is None for c in cs): yield i+1,None,0; continue
                out=[]
                for c in cs:
                    its=[(b,t) for b,t in lines if c[0]<=(b[0]+min(b[2],b[0]+20))/2<c[2] and c[1]<=(b[1]+b[3])/2<c[3]]
                    its.sort(key=lambda z:(round((z[0][1]+z[0][3])/2/3),z[0][0])); ls=[]
                    for b,t in its:
                        cy=(b[1]+b[3])/2
                        if ls and abs(ls[-1][0]-cy)<4: ls[-1][2]+=t; ls[-1][3]=b[2]
                        else: ls.append([cy,b[1],t,b[2],b[3]])
                    full=bool(ls) and (ls[0][1]<c[1]+0.5 or ls[-1][4]>c[3]-0.5)   # 字贴/越格边 → 可能被截断
                    out.append({"lines":[(round(l[0],1),l[2].strip(),l[3]>c[2]-14,c[2]-l[3]) for l in ls],"full":full,"w":c[2],"pic":any(min(b[2],c[2])-max(b[0],c[0])>20 and min(b[3],c[3])-max(b[1],c[1])>10 for b in pics)})
                yield i+1,out,r.bbox[3]-r.bbox[1]
def para(ls):
    """分部册子用：行尾离右边框超过两个字宽＝原卷在这里换行；选项另起行"""
    s=""
    for i,l in enumerate(ls):
        t=AD.sub("",l[1]).strip(); br=t.startswith("!"); t=t.lstrip("!").strip()
        if not t: continue
        if s and (br or ls[i-1][3]>26 or re.match(r"^[A-D][.．、]",t)): s+="\n"
        s+=t
    return s
def join(ls):
    """折行接回；行距明显变大＝段落换行"""
    if not ls: return ""
    gaps=sorted(b[0]-a[0] for a,b in zip(ls,ls[1:])); base=gaps[0] if gaps else 0; s=ls[0][1]
    for a,b in zip(ls,ls[1:]):
        s+=("\n" if b[0]-a[0]>base*1.5+0.1 and base else ("" if a[2] or not re.match(r"^[A-D][.．、]",b[1]) else "\n"))+b[1]
    return s
OPT=re.compile(r"(?:(?<=\s)|^)([A-D])\s*[\.．、]\s*",re.M)
def split(raw):
    ms=list(OPT.finditer(raw)); best=None
    for i in range(len(ms)):
        if [m.group(1) for m in ms[i:i+4]]==list("ABCD"): best=ms[i:i+4]
    if not best: return raw.strip(),{}
    o={}
    for m,n in zip(best,best[1:]+[None]): o[m.group(1)]=re.sub(r"\s+"," ",raw[m.end():n.start() if n else None]).strip()
    return raw[:best[0].start()].strip(),o
ANSRE=[re.compile(p) for p in (r"故?正确答案[为是：:\s]*([A-D]+)",r"故(?:本题)?(?:答案)?[选为]\s*([A-D]+)",r"答案[为选是：:\s]*([A-D])")]
def answer(a):
    for rx in ANSRE:
        m=rx.findall(a)
        if m: return m[-1],len(set(m))
    return "",0
def norm(s): return re.sub(r"[\s_＿（）()　]","",s or "")
def parse(path,parts=None):
    out={};bad=[];sec=-1
    for pg,c,h in rows(path):
        if c is None: bad.append(pg); continue
        n="".join(l[1] for l in c[0]["lines"])
        if parts and n=="序号": sec+=1; prev=0; continue
        if parts:
            if parts[sec][1] is None: continue
            m=re.match(r"\d+",n); k=int(m.group()) if m else prev+1   # 年份常溢进序号格，或序号整个丢掉
            if k!=prev+1: bad.append((pg,f"题号跳号 {prev}->{n[:20]}"))
            prev=k; yr=((n[m.end():] if m else n)+"".join(l[1] for l in c[1]["lines"])).strip()
            c[1]["lines"]=[(0,re.sub(r"^0(?=\d\d年)","20",yr),False,0)]
            out.setdefault(parts[sec][1]+k,[]).append((pg,c)); continue
        m=re.match(r"(\d+)\s+((?:19|20)\d\d.*)$",n)   # 年份格溢出到序号格
        if m and not c[1]["lines"]: n=m.group(1); c[1]["lines"]=[(0,m.group(2),False,0)]
        if not re.fullmatch(r"\d+",n): 
            if any(x["lines"] for x in c) and n!="序号" and "千题册" not in n: bad.append((pg,n[:20],[ "".join(l[1] for l in x["lines"])[:20] for x in c]))
            continue
        out.setdefault(int(n),[]).append((pg,c))
    return out,bad
BL=r"_{2,}|＿{2,}|（\s*）|\(\s*\)"
def blanks(stem): return len(re.findall(BL,re.sub(r"(?m)(?:恰当|正确|合适)[^，。；（(]{0,12}(?:是|为)?[：:]?\s*(?:（\s*）|\(\s*\))\s*[。．.：:]?\s*$","",stem)))   # 「最恰当的一项是（ ）。」不算空
def words(o): return {len([w for w in re.split(r"[\s，,、；;]+",v) if w]) for v in o.values()}
def load(T,n,j=join):
    stem,o=split(j(T[n][0][1][2]["lines"])); return stem,o
def main():
    ap,qp,src,outd=sys.argv[1:5]; lim=int(sys.argv[sys.argv.index("--limit")+1]) if "--limit" in sys.argv else None
    sec=sys.argv[sys.argv.index("--section")+1] if "--section" in sys.argv else "言语理解（逻辑填空）"
    parts=[(a,None if b=="-" else int(b)) for a,b in (x.split("=") for x in sys.argv[sys.argv.index("--parts")+1].split(","))] if "--parts" in sys.argv else None
    J=para if parts else join; secof=lambda n:max((p for p in parts if p[1] is not None and p[1]<n),key=lambda p:p[1])[0] if parts else sec
    A,bad=parse(ap,parts); Q,b2=parse(qp,parts) if qp!="-" else ({},[]); bad+=b2
    qs=[];prob=[];fix=[]
    last=max(list(A)+list(Q))
    for n in (sorted(set(A)|set(Q)) if parts else range(1,last+1)):
        if n not in A: prob.append([n,"题号缺失"]); continue
        pg,c=A[n][0]; P=lambda r:prob.append([n,r]); F=lambda r:fix.append([n,r])
        yr="".join(l[1] for l in c[1]["lines"]); stem,o=load(A,n,J); an=J(c[3]["lines"])
        s2,o2=load(Q,n,J) if n in Q else ("",{})
        # 两版互补：归一后相同只挑空格完整的；一版残缺就用完整的那版
        if len(o)<4 and len(o2)==4 and norm(s2) and norm(stem).startswith(norm(s2)[:40]): stem,o=s2,o2; F("选项取题目版（答案版残缺）")
        for k in list(o):
            if k in o2 and o[k]!=o2[k]:
                if norm(o[k])==norm(o2[k]):
                    if o2[k].count(" ")>o[k].count(" "): o[k]=o2[k]; F("选项空格取题目版")
                elif norm(o2[k]).startswith(norm(o[k])): o[k]=o2[k]; F("选项截断，取题目版")
                elif norm(o[k]).startswith(norm(o2[k])): F("题目版选项截断，用答案版")
                else: P("选项两版不一致")
        if s2 and norm(s2)!=norm(stem) and len(o2)==4:
            if norm(stem).endswith(norm(s2)) and len(norm(stem))-len(norm(s2))<=3: stem=s2; F("题干首字串入邻格，取题目版")
            elif blanks(s2)!=blanks(stem) or difflib.SequenceMatcher(None,norm(s2),norm(stem)).ratio()<0.995: P("题干两版不一致")
            else: P("题干两版有一两字不同")
        stem=re.sub(r"（\s*）","（    ）",stem); stem=re.sub(r"(（    ）)\s+(?=[，。、；：！？”\u4e00-\u9fff])",r"\1",stem)
        a,k=answer(an)
        q={"no":n,"section":secof(n),"stem":stem,"options":o,"answer":a,"source_analysis":an,"figs":[],"material":None,"source":{"paper":src,"no":n,"page":pg,"exam":yr}}
        if len(o)!=4: P("选项缺失")
        if not a: P("缺答案（解析格错放了别的题干）" if OPT.search(an) else "缺答案")
        elif k>1: P("答案句前后不一")
        if not parts and a and "文段出处" not in an and not re.search(r"答案[为选是：: ]*[A-D]",an[-30:]): P("解析疑截断")
        if "第一空" in an and o and "当选" not in an and "保留" not in an: P("解析疑不完整")
        b,w=blanks(stem),words(o)
        if parts:
            if c[2]["pic"] or (n in Q and Q[n][0][1][2]["pic"]): P("题干含图")
            if c[3]["pic"]: P("解析含图")
            if a and not re.search(r"答案[为选是：: ]*[A-D]",an[-30:]): P("解析疑截断")
            if re.search(r"上岸的资料|关注公众号|\ufffd",stem+"".join(o.values())): P("题干有杂字")
        elif not b: P("题干丢了空格标记")
        elif o and w!={b}: P(f"空数{b}≠选项词数{sorted(w)}")
        qs.append(q)
    # 去重：题干+选项归一后相同，或相似度>=.97
    key=lambda q:re.sub(r"[^\u4e00-\u9fffA-Za-z0-9]","",q["stem"] if parts else q["stem"].split("\n")[0])
    rep={};groups={}
    for q in qs:
        k=key(q)[:400]; hit=groups.get(k)
        if hit is None:
            for g,h in groups.items():
                if abs(len(g)-len(k))<=6 and g[:6]!=k[:6] and g[-8:]!=k[-8:]: continue
                if abs(len(g)-len(k))<=6 and difflib.SequenceMatcher(None,g,k,autojunk=False).ratio()>=.97: hit=h;break
        if hit is None or len(k)<25 and not parts: groups.setdefault(k,q) if hit is None else None
        if hit is not None and {norm(v) for v in hit["options"].values()}&{norm(v) for v in q["options"].values()}: rep.setdefault(hit["no"],[]).append(q["no"])
    by={q["no"]:q for q in qs}; pn=collections.defaultdict(list)
    for n,r in prob: pn[n].append(r)
    dupconf=[]; drop=set()
    for h,ds in rep.items():
        for d_ in ds:
            x,y=by[h],by[d_]
            if x["answer"] and y["answer"] and norm(x["options"].get(x["answer"],""))!=norm(y["options"].get(y["answer"],"")): dupconf.append([h,d_,x["answer"],y["answer"]])
        best=min([h]+ds,key=lambda n:(len(pn[n]),n))
        if pn[h] and best!=h and not pn[best]:   # 首次出现的那份有问题 → 整题换成书里另一份干净的
            src_=by[best]; by[h].update({k:src_[k] for k in("stem","options","answer","source_analysis")}); by[h]["source"]["repaired_from"]=best; fix.append([h,f"整题取自第{best}题（同题）"]); pn[h]=[]
        drop|=set(ds)
    prob=[[n,r] for n in sorted(pn) for r in pn[n]]
    if lim: qs=[q for q in qs if q["no"]<=lim]; prob=[p for p in prob if p[0]<=lim]; fix=[f for f in fix if f[0]<=lim]
    uq=[q for q in qs if q["no"] not in drop]; bn={p[0] for p in prob}
    dup={str(h):ds for h,ds in rep.items()}
    os.makedirs(outd,exist_ok=True)
    json.dump({"source":src,"materials":[],"questions":uq,"problems":[p for p in prob if p[0] not in drop],"duplicates":dup,"repairs":fix,"dup_conflicts":dupconf},open(outd+"/paper.json","w"),ensure_ascii=False,indent=1)
    print("原始",len(qs),"| 重复",len([1 for q in qs if q["no"] in drop]),"| 去重后",len(uq),"| 干净",len([q for q in uq if q["no"] not in bn]),"| 问题题",len([q for q in uq if q["no"] in bn]))
    print("问题",collections.Counter(re.sub(r"\d|\[.*","#",p[1]) for p in prob if p[0] not in drop).most_common()); print("自动修",collections.Counter(re.sub(r"第\d+题","第N题",f[1]) for f in fix if f[0] not in drop).most_common()); print("同题答案冲突",dupconf); print("未归入行",bad[:8]); print([p for p in prob if p[0] not in drop][:60])
main()
