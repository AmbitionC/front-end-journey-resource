import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import parse5 from 'parse5';
import { buildHtml, createModuleRenderer } from '../scripts/build-materials.mjs';
const key='soe-data-structures-mcq';
const tree=JSON.parse(readFileSync(new URL('../soe/_tree.json',import.meta.url),'utf8'));
const leaf=tree.flatMap(n=>n.children??[]).find(n=>n.key===key);
const source=readFileSync(new URL('../soe/bank-tech/'+key+'.md',import.meta.url),'utf8');
const render=createModuleRenderer('soe',{sourceCommit:'a'.repeat(40),bookKeys:new Set([key])});
const image='https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/soe-data-structures-mcq-huffman-v1.png';
const opt={answers:'separate',module:'soe'};
const build=(text=source,opts=opt,l=leaf)=>buildHtml({label:'计算机',children:[l]},'央国企',()=>text,render,opts);
const els=(node,tag)=>node.tagName===tag?[node]:(node.childNodes??[]).flatMap(n=>els(n,tag));
const text=node=>node.nodeName==='#text'?node.value:(node.childNodes??[]).map(text).join('');
const img=node=>els(node,'img').filter(n=>n.attrs.some(a=>a.name==='src'&&a.value===image)).length;
const keys=node=>els(node,'strong').map(parse5.serialize).filter(s=>s.startsWith('答案：')).map(s=>s[3]);
const table=(node,first)=>els(node,'table').find(t=>els(t,'th')[0]&&text(els(t,'th')[0])===first);
const columns=node=>els(node,'th').map(text);
const rows=node=>els(node,'tr').slice(1).map(r=>els(r,'td').map(text));
const q3='高频考点题 3：为什么四个符号不一定各用两位',q9='高频考点题 9：哪些递推式同为线性';
const treeInput='原图左右摆放：根20的左孩子是D8，右孩子是12；12的左孩子是5，右孩子是C7；5的左孩子是A2，右孩子是B3。左边标0，右边标1。';
const cleaned=s=>s.replace(/\s+/gu,'');
function assertQuestionArticle(q){
 assert.equal(img(q),0);
 assert.equal(table(q,'符号'),undefined);
 const html=parse5.serialize(q);
 assert(!html.includes('图：读出 D=0'));
 assert(!cleaned(text(q)).includes('因此WPL为8+14+6+9=37'));
 assert(html.includes(treeInput));
 assert(html.includes('T(1)=1'));
 const r=table(q,'编号');assert(r);assert.deepEqual(columns(r),['编号','递推式']);
 assert.deepEqual(rows(r).map(x=>x[0]),['①','②','③','④','⑤','⑥']);
 assert.deepEqual(rows(r).map(x=>cleaned(x[1])),['T(n)=T(n−1)+1','T(n)=T(n/2)+1','T(n)=2T(n/2)+1','T(n)=2T(n/2)+n','T(n)=T(n−1)+n','T(n)=T(n/2)+n'].map(x=>x.replaceAll('−','-')));
 assert.deepEqual(keys(q),[]);
 assert.deepEqual(els(q,'h3').map(text).filter(x=>x.startsWith('高频考点题')).map(x=>x.match(/题\s*(\d+)/)[1]),['1','2','3','4','5','6','7','8','9']);
}
function assertAnswerArticle(a){
 assert.equal(img(a),1);assert.deepEqual(keys(a),['A','C','A','A','A','A','C','A','A']);
 assert.deepEqual(columns(table(a,'符号')),['符号','权重','码字','码长','权重×码长']);
 assert.deepEqual(columns(table(a,'编号')),['编号','递推式','手算依据','紧确渐近阶']);
 assert.equal(rows(table(a,'编号')).length,6);
 const h=parse5.serialize(a);
 assert(h.indexOf(image)>h.indexOf(q3)&&h.indexOf(image)<h.indexOf('高频考点题 4'));
 assert(h.indexOf('紧确渐近阶')>h.indexOf(q9));
}
test('已发布数据结构原文：题册只有真实树条件及原六式，答案区保留原图、码字及结果表',()=>{
 const {html,answersBook}=build();
 assertQuestionArticle(els(parse5.parse(html),'article')[0]);
 assertAnswerArticle(els(parse5.parse(answersBook.html),'article')[0]);
});
test('同一原文的附录和分册相同；inline保留完整教学图与表',()=>{
 const a=parse5.parse(build(source,{...opt,answers:'appendix'}).html);
 assertQuestionArticle(els(a,'article')[0]);assertAnswerArticle(els(a,'section').find(n=>n.attrs.some(x=>x.name==='class'&&x.value==='pdf-answers')));
 const inline=build(source,{...opt,answers:'inline'});const q=els(parse5.parse(inline.html),'article')[0];assert.equal(img(q),1);assert(table(q,'符号'));assert.equal(columns(table(q,'编号')).length,4);
});
test('候选全文漂移、修改/重复原图或修改原式时明确阻断，非目标范围不动',()=>{
 for(const s of [source+'\n',source.replace(image,image.replace('v1.png','v2.png')),source+'\n![额外]('+image+')',source.replace('T(n-1)+1','T(n-1)+2')])for(const answers of ['separate','appendix']) assert.throws(()=>build(s,{...opt,answers}),/soe-data-structures-mcq.*复核/u);
 for(const [module,l] of [['civil',leaf],['soe',{...leaf,filePath:'general'}],['soe',{...leaf,key:'other'}]]) assert.equal(img(els(parse5.parse(build(source,{...opt,module},l).html),'article')[0]),1);
});
