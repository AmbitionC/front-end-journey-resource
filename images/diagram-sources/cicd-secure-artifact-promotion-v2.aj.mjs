export const meta = {
  name: 'cicd-secure-artifact-promotion-v2',
  article: 'knowledge/backend/devops/cicd-pipeline.md',
  alt: 'CI/CD 安全流水线与制品晋级。提交走 PR 和分支保护；构建只做一次，得到制品；然后跑单元测试和 Agent 评测（evals）；安全扫描检查依赖漏洞和泄露的密钥；生成 SBOM 记录制品来源并签名防篡改。制品存进仓库，用 digest 固定、不可变；同一个制品依次晋级到 staging、经过人工审批、再到 production，各环境不重新构建，只换配置，密钥从密钥管理服务取。生产出问题时回滚到上一个签名版本',
};

export default (k) => {
  const s = [];
  const st = [['提交', 'PR + 分支保护', 'muted'], ['构建', '只构建一次\n得到制品', 'info'], ['测试与评测', '单测 · evals', 'info'], ['安全扫描', '依赖漏洞\n泄露的密钥', 'warn'], ['SBOM + 签名', '记录来源\n防篡改', 'accent']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  s.push(k.arrow({ points: [[840, 214], [840, 240], [160, 240], [160, 270]] }));
  const pr = [[40, 240, '制品仓库', 'digest 固定\n不可变', 'accent', true], [340, 160, 'staging', '同一个制品', 'info', false], [540, 160, '审批', '人工把关', 'warn', false], [740, 180, 'production', '同一个 digest', 'ok', false]];
  pr.forEach(([x, w, t, sub, tone, strong], i) => {
    s.push(k.box({ x, y: 270, w, h: 84, title: t, sub, titleSize: 'label', tone, strong }));
    if (i < 3) s.push(k.arrow({ points: [[x + w, 312], [pr[i + 1][0], 312]] }));
  });
  s.push(k.arrow({ points: [[830, 354], [830, 384], [160, 384], [160, 354]], tone: 'bad', dashed: true }));
  s.push(k.text({ x: 300, y: 410, text: '出问题：回滚到上一个签名版本', size: 'label', tone: 'bad' }));

  return k.figure({
    h: 550,
    title: 'CI/CD：构建一次，同一个签名制品逐级晋级',
    subtitle: '每一步都留下可审计的记录：谁构建、扫了什么、谁批准',
    body: s.join('') + k.note({ x: 40, y: 446, w: 880, h: 64, lead: '晋级的是同一个制品：', text: '各环境不重新构建，只换配置；密钥从密钥管理里取。' }),
  });
};
