export const meta = {
  name: 'python-environment-package-resolution-v3',
  article: 'knowledge/data/python/python-env.md',
  alt: 'Python 依赖从声明到运行的路径。pyproject.toml 声明直接依赖和版本范围；解析器（pip 或 uv）挑出一组互相兼容的版本；完整锁文件固定所支持目标环境的依赖版本等信息，约束文件仅对选中包限定版本；虚拟环境 .venv 隔离安装到自己的 site-packages；解释器按自己的 sys.path 查找模块，通常包含 .venv 的 site-packages，脚本目录等可能在此前。三处不要混：系统 Python 别往里 pip install；每个项目一个 .venv，互不干扰；同一配置的下载与 wheel 缓存可共享，减少重复下载与构建。用 python -m pip 确保装进当前解释器；CI 和生产按锁文件安装，不在线上重新解析',
};

export default (k) => {
  const s = [];
  const st = [['pyproject.toml', '直接依赖\n版本范围', 'info'], ['解析器', 'pip / uv\n挑兼容版本', 'accent'], ['锁文件', '钉死全部\n确切版本', 'ok'], ['虚拟环境', '.venv 隔离\nsite-packages', 'warn'], ['解释器运行', 'sys.path\n按顺序查模块', 'muted']];
  st.forEach(([t, sub, tone], i) => {
    const x = 40 + i * 180;
    s.push(k.box({ x, y: 130, w: 160, h: 84, title: t, sub, titleSize: 'label', tone, strong: i === 2 }));
    if (i < 4) s.push(k.arrow({ points: [[x + 160, 172], [x + 180, 172]] }));
  });
  [['系统 Python', '操作系统自己在用\n别往里 pip install', 'warn'], ['每个项目一个 .venv', '版本互不干扰\n删了可以重建', 'ok'], ['下载 / wheel 缓存', '同配置可共享\n省下载和构建', 'muted']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 296, y: 260, w: 288, h: 84, title: t, sub, titleSize: 'label', tone })));
  [['python -m pip', '确保装进当前解释器\n而不是另一个 pip', 'info'], ['复现', 'CI 和生产按锁文件安装\n不在线上重新解析', 'accent']].forEach(([t, sub, tone], i) => s.push(k.box({ x: 40 + i * 450, y: 390, w: 430, h: 84, title: t, sub, titleSize: 'label', tone })));

  return k.figure({
    h: 610,
    title: 'Python 环境：声明、解析、锁定、隔离',
    subtitle: '「我这能跑」多半是环境没对齐',
    body: s.join('') + k.note({ x: 40, y: 504, w: 880, h: 64, lead: '分工：', text: '范围写在 pyproject，可复现的解析结果写入锁文件，目标平台仍需验证。' }),
  });
};
