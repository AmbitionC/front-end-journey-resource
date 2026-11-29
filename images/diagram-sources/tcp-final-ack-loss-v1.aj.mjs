export const meta = {
  name: 'tcp-final-ack-loss-v1',
  article: 'knowledge/network/tcpIp/tcp-handshake.md',
  alt: 'A 主动关闭并处于 TIME-WAIT，B 被动关闭并处于 LAST-ACK；最后 ACK 丢失后，B 超时重传未获确认的 FIN，A 收到重复 FIN 后再次 ACK 并重启 2MSL，B 收到确认后关闭',
};

export default (k) => {
  const a = 280, b = 690, s = [];
  const state = (side, y, title, sub) => {
    const left = side === 'A';
    s.push(k.text({ x: left ? a - 18 : b + 18, y, text: title, size: 'label', weight: 600, anchor: left ? 'end' : 'start', tone: left ? 'accent' : 'info' }));
    if (sub) s.push(k.text({ x: left ? a - 18 : b + 18, y: y + 24, text: sub, size: 'note', anchor: left ? 'end' : 'start', tone: 'muted' }));
  };
  const msg = (x1, y1, x2, y2, label, tone, dashed = false) => {
    const dir = Math.sign(x2 - x1);
    s.push(`<line x1="${x1 + dir * 5}" y1="${y1}" x2="${x2 - dir * 5}" y2="${y2}" stroke="${k.color(tone)}" stroke-width="2" ${dashed ? 'stroke-dasharray="6 5"' : ''} marker-end="url(#m-${tone})"/>`);
    s.push(k.text({ x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 15, text: label, size: 'label', weight: 600, anchor: 'middle', tone }));
  };
  s.push(k.box({ x: a - 90, y: 108, w: 180, h: 44, title: 'A 主动关闭方', titleSize: 'body', tone: 'accent' }));
  s.push(k.box({ x: b - 90, y: 108, w: 180, h: 44, title: 'B 被动关闭方', titleSize: 'body', tone: 'info' }));
  s.push(`<line x1="${a}" y1="152" x2="${a}" y2="605" stroke="${k.t.faint}" stroke-width="2"/><line x1="${b}" y1="152" x2="${b}" y2="514" stroke="${k.t.faint}" stroke-width="2"/>`);
  msg(b, 185, a, 225, 'FIN，seq=v', 'info');
  state('B', 185, 'LAST-ACK', '等待 FIN 的确认');
  state('A', 225, 'TIME-WAIT', '收到 FIN，回 ACK');
  msg(a, 260, 585, 289, 'ACK，ack=v+1 丢失', 'warn', true);
  s.push(k.text({ x: 609, y: 299, text: '×', size: 'title', tone: 'warn', anchor: 'middle', weight: 700 }));
  state('B', 335, '仍是 LAST-ACK', 'FIN 重传计时器到期');
  msg(b, 370, a, 410, '重传 FIN，seq=v', 'info');
  state('A', 410, '仍是 TIME-WAIT', '收到重复 FIN');
  msg(a, 454, b, 494, '再次 ACK，ack=v+1', 'accent');
  state('A', 468, '重启 2MSL', '从收到重复 FIN 起等待');
  state('B', 494, 'CLOSED', 'FIN 得到有效确认');
  state('A', 590, 'CLOSED', 'TIME-WAIT 超时');
  s.push(k.text({ x: 483, y: 554, text: '时间向下；不按比例', size: 'note', anchor: 'middle', tone: 'muted' }));
  return k.figure({
    h: 730,
    title: '最后 ACK 丢失：B 重传 FIN，A 再次确认',
    subtitle: '常规四报文关闭；省略已完成的前两步，假设后续 FIN 与 ACK 成功到达',
    body: s.join('') + k.note({ x: 40, y: 645, w: 880, h: 52, lead: '分清角色：', text: 'B 的 FIN 未获确认才超时重传；A 响应重复 FIN，并重新启动 2MSL。' }),
  });
};
