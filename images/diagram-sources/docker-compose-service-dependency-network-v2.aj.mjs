export const meta = {
  name: 'docker-compose-service-dependency-network-v2',
  article: 'knowledge/backend/devops/docker-compose.md',
  alt: 'Docker Compose 的 Agent 服务栈。同一项目的服务都在一个共享网络里，服务名就是 hostname：agent-api 按服务名连接 postgres:5432，并把 3000 端口映射到宿主机；postgres 配了 healthcheck（pg_isready），数据放在命名卷 pgdata；redis 做任务队列；qdrant 是向量库，数据放在命名卷。depends_on 加上 condition: service_healthy 才会等依赖真正就绪再启动 api。命名卷在 docker compose down 时保留，加 -v 才删除。.env 文件不进 Git，密钥单独注入。depends_on 只表达启动顺序，不保证依赖一直可用，应用仍然要重试连接。Compose 主要用于本地开发和集成测试，不是生产部署',
};

export default (k) => {
  const s = [];
  s.push(k.panel({ x: 40, y: 112, w: 620, h: 330, label: '项目网络：服务名就是 hostname' }));
  s.push(k.box({ x: 70, y: 156, w: 240, h: 84, title: 'agent-api', sub: '连 postgres:5432\nports 3000:3000', titleSize: 'label', tone: 'accent', strong: true }));
  s.push(k.box({ x: 380, y: 156, w: 250, h: 84, title: 'postgres', sub: 'healthcheck: pg_isready\n命名卷 pgdata', titleSize: 'label', tone: 'info' }));
  s.push(k.box({ x: 70, y: 330, w: 240, h: 84, title: 'redis', sub: '任务队列', titleSize: 'label', tone: 'muted' }));
  s.push(k.box({ x: 380, y: 330, w: 250, h: 84, title: 'qdrant', sub: '向量库\n命名卷 qdrant_data', titleSize: 'label', tone: 'muted' }));
  s.push(k.arrow({ points: [[310, 198], [380, 198]] }));
  s.push(k.arrow({ points: [[190, 240], [190, 330]] }));
  s.push(k.arrow({ points: [[280, 240], [280, 285], [505, 285], [505, 330]] }));
  s.push(k.box({ x: 690, y: 112, w: 230, h: 112, title: 'depends_on', sub: '加 condition:\nservice_healthy\n才等到真就绪', titleSize: 'label', tone: 'warn' }));
  s.push(k.box({ x: 690, y: 240, w: 230, h: 84, title: '命名卷', sub: 'down 时保留\ndown -v 才删', titleSize: 'label', tone: 'ok' }));
  s.push(k.box({ x: 690, y: 340, w: 230, h: 102, title: '配置与密钥', sub: '.env 不进 Git\n密钥单独注入', titleSize: 'label', tone: 'bad' }));

  return k.figure({
    h: 580,
    title: 'Docker Compose：一份 YAML 拉起整套本地依赖',
    subtitle: '主要用于本地开发和集成测试，不是生产部署',
    body: s.join('') + k.note({ x: 40, y: 474, w: 880, h: 64, lead: '只管启动顺序：', text: 'depends_on 不保证依赖一直可用，应用仍要重试连接。' }),
  });
};
