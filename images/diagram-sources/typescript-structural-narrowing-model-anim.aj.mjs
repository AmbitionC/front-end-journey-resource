import still, { meta as base } from './typescript-structural-narrowing-model-v2.aj.mjs';

export const meta = {
  name: 'typescript-structural-narrowing-model-anim',
  article: base.article,
  alt: `可逐步播放。${base.alt}`,
};

export default (k) => (k.mode === 'still' ? still(k) : k.stepify(still, {
  steps: [
    '结构化兼容看成员不看名字：pixel 有 x、y、color，就能赋给 Point',
    '但对象字面量直接赋值时，仍做额外属性检查',
    '判别联合按字段缩小：switch (state.status) 进 idle 或 loading 分支',
    'success 分支才能用 data，error 分支才能用 error，default 用 never 做穷尽检查',
    '泛型保留输入输出关系：first<T>、mapValue<T, U>',
    'T 从实参推断、贯穿输入输出；只用一次的类型参数别硬泛型化',
    '类型擦除边界：外部数据运行时没有类型，先当 unknown',
    '经 parser 校验后才成为可信的 User，失败走显式错误',
    '断言只改编译器视角，不做运行时检查',
  ],
  at: [1,3,5,1,1,1,1,2,2,3,3,3,4,4,4,5,5,6,6,7,7,7,7,8,8,8,8,9],
}));
