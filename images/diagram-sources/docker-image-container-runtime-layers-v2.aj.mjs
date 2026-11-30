export const meta = {
  name: 'docker-image-container-runtime-layers-v2',
  article: 'knowledge/backend/devops/docker-basics.md',
  alt: 'Docker 镜像、容器和运行时的分层。Dockerfile 的每条 RUN、COPY、ADD 指令生成一个只读镜像层，从下往上是基础层（FROM node alpine）、依赖层（RUN npm ci）、代码层（COPY dist），层按内容寻址，内容不变就复用构建缓存。容器启动时在镜像之上加一层可写的容器层，重启或删除后里面的改动就没了。再往下是容器运行时：用 namespace 隔离进程、网络和文件系统视图，用 cgroup 限制 CPU 和内存；所有容器共享宿主机内核，这是容器比虚拟机轻的原因。数据卷和网络在容器层之外：Volume 让数据库文件、上传文件在重启后不丢；网络负责端口映射和隔离。多阶段构建把构建环境和运行环境分开，只拷贝产物，镜像更小。层的顺序决定缓存：先拷依赖清单装依赖，再拷代码，改代码时就不用重装依赖',
};

export default (k) => {
  const s = [];
  s.push(k.box({ x: 40, y: 124, w: 460, h: 44, title: '可写容器层：重启或删除后改动就没了', titleSize: 'label', tone: 'warn', dashed: true }));
  s.push(k.panel({ x: 40, y: 184, w: 460, h: 186, label: '镜像：只读层，内容不变就复用缓存' }));
  [['代码层 · COPY dist', 'accent'], ['依赖层 · RUN npm ci', 'info'], ['基础层 · FROM node:alpine', 'muted']].forEach(([t, tone], i) => s.push(k.box({ x: 56, y: 222 + i * 48, w: 428, h: 42, title: t, titleSize: 'label', tone })));
  s.push(k.box({ x: 40, y: 388, w: 460, h: 44, title: '运行时：namespace 隔离 · cgroup 限资源', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 40, y: 448, w: 460, h: 44, title: '宿主机内核：所有容器共享', titleSize: 'label', tone: 'ok', strong: true }));

  s.push(k.box({ x: 560, y: 124, w: 360, h: 84, title: 'Volume', sub: '数据存在容器层之外\n数据库、上传文件重启不丢', titleSize: 'label', tone: 'ok' }));
  s.push(k.arrow({ points: [[560, 146], [500, 146]], tone: 'ok', dashed: true }));
  s.push(k.box({ x: 560, y: 232, w: 360, h: 58, title: 'Network', sub: '端口映射 · 网络隔离', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 560, y: 314, w: 360, h: 84, title: '多阶段构建', sub: '构建环境和运行环境分开\n只拷产物，镜像更小', titleSize: 'label', tone: 'accent' }));

  return k.figure({
    h: 620,
    title: 'Docker：只读镜像层 + 可写容器层，共享宿主机内核',
    subtitle: '容器是隔离的进程，不是一台虚拟机',
    body: s.join('') + k.note({ x: 40, y: 520, w: 880, h: 64, lead: '层顺序决定缓存：', text: '先拷依赖清单装依赖，再拷代码，改代码不用重装。' }),
  });
};
