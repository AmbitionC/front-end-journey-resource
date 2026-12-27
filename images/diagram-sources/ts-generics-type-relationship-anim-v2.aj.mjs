import still, { meta as base } from './ts-generics-type-relationship-v3.aj.mjs';

export const meta = {
  name: 'ts-generics-type-relationship-anim-v2',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '同一个 identity 的第一种写法：any，identity(42) 得到 any，类型关系断了',
    '第二种：number | string 联合，得到联合类型，输入和输出对不上',
    '第三种：<T>(value: T) => T，输入是什么，输出就是什么',
    '泛型表达关系的工具一：约束 T extends HasLength',
    '工具二：K extends keyof T，只能取对象上真有的键',
    '工具三：默认 Box<T = unknown>，不要默认成 any',
    'key 来自用户输入时要先缩窄，再当作 keyof 用',
  ],
  at: [1,1,2,3,4,4,5,6,7],
}));
