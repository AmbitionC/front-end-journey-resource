export const meta = {
  name: 'docker-image-container-runtime-layers-v3',
  article: 'knowledge/backend/devops/docker-basics.md',
  alt: 'Docker 镜像只读，容器在其上增加独立可写层。同一容器停止或重启仍保留该层，删除容器才会失去该层的数据；Volume 将需要保留的数据放在容器层之外。Linux 容器共享所在运行环境的内核，用 namespace 隔离视图，用 cgroup 管理资源。多阶段构建只把所需产物和运行依赖复制到最终镜像。',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 124, w: 460, h: 44, title: '可写层：重启保留，删除容器才丢失', titleSize: 'label', tone: 'warn', dashed: true }));
  s.push(k.panel({ x: 40, y: 184, w: 460, h: 186, label: '镜像：只读层，缓存核对指令与输入' }));
  [['代码层 · COPY dist', 'accent'], ['依赖层 · RUN npm ci', 'info'], ['基础层 · FROM node:alpine', 'muted']].forEach(([t, tone], i) => s.push(k.box({ x: 56, y: 222 + i * 48, w: 428, h: 42, title: t, titleSize: 'label', tone })));
  s.push(k.box({ x: 40, y: 388, w: 460, h: 44, title: '运行时：namespace 隔离 · cgroup 限资源', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 40, y: 448, w: 460, h: 44, title: '宿主机内核：所有容器共享', titleSize: 'label', tone: 'accent', strong: true }));

  s.push(k.box({ x: 560, y: 124, w: 360, h: 84, title: 'Volume', sub: '数据存在容器层之外\n替换容器后仍可复用原数据', titleSize: 'label', tone: 'accent' }));
  s.push(k.arrow({ points: [[560, 146], [500, 146]], tone: 'accent', dashed: true }));
  s.push(k.box({ x: 560, y: 232, w: 360, h: 58, title: 'Network', sub: '端口映射 · 网络隔离', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 560, y: 314, w: 360, h: 84, title: '多阶段构建', sub: '构建环境和运行环境分开\n只拷所需产物与运行依赖', titleSize: 'label', tone: 'accent' }));

  return k.figure({
    h: 620,
    title: 'Docker：只读镜像层 + 可写容器层，共享宿主机内核',
    subtitle: '容器是隔离的进程，不是一台虚拟机',
    body: s.join('') + k.note({ x: 40, y: 520, w: 880, h: 64, lead: '层顺序决定缓存：', text: '先拷依赖清单装依赖，再拷代码，改代码不用重装。' }),
  });
};
