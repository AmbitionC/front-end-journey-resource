export const meta = {
  name: 'async-job-queue-pdf-model-action-v1',
  article: 'knowledge/backend/api/async-job-queue.md',
  alt: 'PDF 异步任务先校验文件并建立持久 Job，Worker 依次解析、调用模型、验证动作及执行方法，客户端凭 jobId 查询；副作用结果未知时先对账。',
};

export default (k) => k.figure({
  h: 560,
  title: 'PDF 长任务：持久状态贯穿解析、模型与动作',
  subtitle: '教学方案：模型提出结构化结果，应用验证后才执行',
  body: [
    k.box({x:40,y:130,w:200,h:70,title:'上传与受理',sub:'校验文件、身份与配额'}),
    k.box({x:370,y:130,w:220,h:70,title:'Job 与待发通知',sub:'持久保存后返回 202',tone:'accent'}),
    k.box({x:720,y:130,w:200,h:70,title:'客户端查状态',sub:'jobId → 进度与终态'}),
    k.arrow({points:[[240,165],[370,165]],label:'建立任务'}),
    k.arrow({points:[[590,165],[720,165]],label:'状态地址'}),
    k.frame({x:40,y:255,w:880,h:175}),
    k.box({x:65,y:310,w:180,h:70,title:'解析 PDF',sub:'摘要、版本与产物'}),
    k.box({x:290,y:310,w:180,h:70,title:'调用模型',sub:'输出需结构校验'}),
    k.box({x:515,y:310,w:180,h:70,title:'验证动作',sub:'白名单、参数与授权',tone:'accent'}),
    k.box({x:740,y:310,w:155,h:70,title:'执行方法',sub:'幂等与结果账本'}),
    k.arrow({points:[[480,200],[480,235],[270,235],[270,285],[155,285],[155,310]],label:'可靠调度',labelAt:[360,225]}),
    k.arrow({points:[[245,345],[290,345]]}),
    k.arrow({points:[[470,345],[515,345]]}),
    k.arrow({points:[[695,345],[740,345]]}),
    k.text({x:480,y:465,text:'每阶段持久记录；方法响应丢失 → 先查询或对账',anchor:'middle',size:'body',tone:'warn'}),
    k.note({x:40,y:490,w:880,lead:'边界',text:'202 只表示受理；浏览器断线不丢任务，副作用重试必须受控。'}),
  ].join(''),
});
