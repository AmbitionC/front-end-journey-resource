export const meta = {
  name: "project-ga-customize-six-points-v1",
  article: "project/general-agent/ga-customize.md",
  alt: "扩展接口的六个扩展点：一个带 setup 函数的扩展文件，通过 system、tool、rule、disable、command、on 六个入口分别接到系统提示词、工具注册表、权限闸门、斜杠命令和执行循环上，内核本身不改",
};

const rows = [
  ["api.system", "换角色、加说明"],
  ["api.tool", "加领域工具"],
  ["api.disable", "拿掉内置工具"],
  ["api.rule", "收紧或放行权限"],
  ["api.command", "加斜杠命令"],
  ["api.on", "拦截、改写、收工检查"],
];
const Y0 = 150, STEP = 62, H = 46;
const rowY = (i) => Y0 + i * STEP;

export default (k) => k.figure({
  h: 560,
  title: "一个扩展文件，六个入口，内核不改",
  subtitle: "扩展只能通过 api 登记东西，拿不到内核对象",
  body: [
    k.panel({ x: 620, y: 112, w: 300, h: 424, label: "已有部件（代码不动）" }),
    k.box({ x: 40, y: 280, w: 150, h: 96, title: "扩展文件", sub: "setup(api)", tone: "accent", strong: true }),
    k.arrow({ points: [[190, 328], [214, 328]], head: false }),
    k.arrow({ points: [[214, rowY(0) + H / 2], [214, rowY(5) + H / 2]], head: false }),
    ...rows.map(([name, sub], i) => [
      k.arrow({ points: [[214, rowY(i) + H / 2], [236, rowY(i) + H / 2]] }),
      k.box({ x: 240, y: rowY(i), w: 130, h: H, title: name, titleSize: "label" }),
      k.text({ x: 382, y: rowY(i) + H / 2 + 6, text: sub, size: "note", tone: "sec" }),
    ].join("")),
    k.box({ x: 650, y: rowY(0), w: 240, h: H, title: "系统提示词" }),
    k.box({ x: 650, y: rowY(1), w: 240, h: STEP + H, title: "工具注册表" }),
    k.box({ x: 650, y: rowY(3), w: 240, h: H, title: "权限闸门", tone: "warn" }),
    k.box({ x: 650, y: rowY(4), w: 240, h: H, title: "斜杠命令" }),
    k.box({ x: 650, y: rowY(5), w: 240, h: H, title: "执行循环", tone: "info" }),
    ...rows.map((_, i) => k.arrow({ points: [[556, rowY(i) + H / 2], [646, rowY(i) + H / 2]] })),
  ].join(""),
});
