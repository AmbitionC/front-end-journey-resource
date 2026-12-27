同一个 `getProperty` 函数，读 `user.name` 得到字符串，读 `user.id` 得到数字。要是两个调用的返回类型都写成 `string | number`，读完名字还得判断它能不能转大写。泛型可以把这条关系写进签名里，让编译器沿着你选的键找到对应的类型。先看图里更小的例子，`identity` 把传入的值原样返回。

![TypeScript 泛型的作用是保留输入和输出之间的类型关系。上排对比同一个 identity 函数的三种写法：参数和返回都写 any 时，identity(42) 的结果是 any，类型关系断了；写成 number 或 string 的联合类型时，传 42 得到的仍是联合类型，输入和输出对不上；写成泛型 T 时，const n = identity(42) 推断字面量类型 42，可赋给 number，保留输入输出关系。下排是泛型表达关系的三种工具：约束 T extends HasLength，longest 传入字符串数组返回的仍是 string 数组而不是 HasLength，约束只说明最低能力；keyof，K extends keyof T，getProperty(user, name) 返回 string，也就是 T[name]，K 只能是 id 或 name；默认类型参数 Box<T = unknown>，省略时给安全默认，不要默认成 any，带默认的参数放在尾部。key 来自运行时字符串输入时要先验证缩窄，不能用 as keyof T 骗过编译器](https://font-end-journey-resources.oss-cn-hangzhou.aliyuncs.com/images/ts-generics-type-relationship-anim-v2.dark.png)
*图中 `number` 表示数值这一类。下面用 `const` 接住 `identity(42)`，还能看见更精确的类型 `42`。*

## 从 identity 看关系

在启用 `strict` 的 TypeScript 文件里试这段代码。把鼠标放到 `n` 和 `s` 上，看编辑器推断出了什么。

```ts
function identity<T>(value: T): T {
  return value;
}

const n = identity(42);    // 字面量类型 42
const s = identity('hi');  // 字面量类型 "hi"
```

`42` 是 `number` 中一个确定的值。把第一行调用改为 `identity<number>(42)`，运行时仍返回 `42`，但 `n` 的类型就放宽到了 `number`。这两种写法都让返回类型跟着 `T` 走。[TypeScript Generics Handbook](https://www.typescriptlang.org/docs/handbook/2/generics.html) 用 `identity` 解释了这种关系。

若签名写成 `(value: any) => any`，连 `identity(42).toUpperCase()` 也能通过类型检查，执行时才出错。若参数和返回值都写成 `number | string`，即便传入 `'hi'`，也得先确认结果是字符串才能调用 `toUpperCase()`。

命名在简单场景用 T/U/K/V，领域 API 用 `TData`、`TError`、`TKey` 更清楚。泛型参数只出现一次通常没有建立关系，可能直接使用具体类型或 unknown。

## 推断优先，显式参数兜底

编译器可以从实参和调用处的上下文推断 `T`。让编译器推断时，如果没有合适的候选，就会用上已声明的默认类型。常见调用通常不必写 `<...>`。

多个参数共同推断可能得到联合类型，也可能报错。若希望只用第一个参数推断 `T`，可以把第二个参数的类型写成 [`NoInfer<T>`](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-4.html#the-noinfer-utility-type)（TypeScript 5.4 起）。第二个实参仍须符合推断出的类型。

## Constraint 表达可用能力

下面的 `longest` 要直接比较两个参数的 `.length`。用 `extends` 告诉编译器，两者至少都有一个数字类型的 `length`。

```ts
interface HasLength { length: number }

function longest<T extends HasLength>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
```

`longest(['a'], ['b', 'c'])` 返回 `['b', 'c']`，类型仍是 `string[]`，可以接着用 `.join(',')`。如果把返回类型改成 `HasLength`，编译器就只知道结果有 `length`。反过来，`longest(10, 100)` 会在编译时被拒绝，因为数字没有 `length`。约束只写实现需要的最低能力。

## `keyof` 把 key 与对象连接

回到开头的 `user`。在代码里直接选字段，和从输入框接收一个未知字段，检查发生在不同时间。

```ts
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: 'Ada' };
const userName = getProperty(user, 'name'); // string
const userId = getProperty(user, 'id');     // number

function readField(key: unknown) {
  if (key !== 'id' && key !== 'name') throw new TypeError('未知字段');
  return getProperty(user, key);
}
```

`keyof typeof user` 是 `'id' | 'name'`。直接写 `getProperty(user, 'age')`，编译器会报错。`readField('age')` 却能通过编译，因为入口接受 `unknown`。运行到 `if` 才会抛出“未知字段”。通过检查后，键仍有两种可能，所以 `readField` 的返回类型是 `number | string`。

这里已知 `user` 的结构。要是对象也来自接口，还得校验它的字段和值。编译成 JavaScript 后，类型参数 `T`、`K` 以及 `as keyof typeof user` 这样的[类型断言](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions)都会被擦除，真正挡住错误输入的是那条 `if`。

## 泛型接口、类与工厂

`Result<T,E>`、`Repository<TEntity,TId>` 和 `ApiResponse<T>` 把容器行为与载荷类型分开。类的 static 成员不能直接引用类实例类型参数，因为 static 在所有实例间共享。

下面用工厂函数 `ok` 构造成功结果，让编译器从传入的值推断 `T`。

```ts
type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };

function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}
```

写下 `const result = ok(user)`，`result` 的类型就是 `Result<typeof user, never>`。检查 `result.ok` 就能区分成功和失败分支，在成功分支里取 `result.value`。单独把 `value` 和 `error` 设成可选字段，就连两者都缺的空对象也能通过检查。

## 默认类型参数

`type Box<T = unknown> = { value:T }` 让省略时有安全默认。必填参数不能放在可选默认参数后。默认应满足 constraint，并代表合理通用行为；默认 `any` 会把未指定调用变成静默逃生口。

API 演进中增加带默认的尾部类型参数通常更兼容；重排类型参数是破坏性变化。公开库需要 dts 测试验证常见推断。

## Conditional 与 Mapped Types

条件类型 `T extends U ? X : Y` 根据类型选择结果。如果左边直接写类型参数 `T`，传入联合类型时会逐个成员判断。改成 `[T] extends [U]` 就把整个联合作为一个类型判断。`infer` 可以从结构中提取类型，`ReturnType` 就用到了它。

Mapped type 遍历 `keyof T`：

```ts
type Optional<T> = { [K in keyof T]?: T[K] };
type EventHandlers<T> = {
  [K in keyof T as `on${Capitalize<string & K>}`]: (value: T[K]) => void
};
```

例如 `EventHandlers<typeof user>` 生成 `onId` 和 `onName`，前者的回调接收数字，后者接收字符串。复杂类型可以拆成中间别名，并用测试检查哪些调用应该被拒绝。

## Variance 与回调

假设猫和狗都是动物。能照顾任意动物的函数，也能接手一只狗，反过来却未必。这是参数的逆变。返回值方向相反，需要一个返回动物的函数时，可以传入返回狗的函数，这叫协变。同时读写同一 T 的接口通常需要不变性（invariance）；TypeScript 的实际可赋值性仍取决于结构类型及编译选项。`strictFunctionTypes` 对普通函数参数做严格检查，方法和构造器声明有[例外](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-2-6.html#strict-function-types)。

可变数组要格外小心。把 `Array<Dog>` 交给接收 `Array<Animal>` 的函数，它可能写入一只 `Cat`。只需要读取时，让接收方声明 `ReadonlyArray<Animal>`，它就不能通过这个参数调用 `push`。

库设计区分 `Producer<out T>` 的只读输出与 `Consumer<in T>` 的输入职责，即使不显式写 variance annotation，也让结构清楚。

## `unknown` 优于 `any`

不认识外部数据时使用 unknown，先 parse/validate 再得到 T。`JSON.parse` 或网络响应不会因为 `fetchJson<User>()` 就自动变成 User；泛型只承诺调用关系，不能验证运行时。

避免 `T = any`、双重断言和无约束 `as T`。若实现无法为任意 T 构造值，就不该返回 T；让调用者传 factory 或返回可能缺失的结构。

## 设计检查

用常见调用和错误调用做 `tsd`/dtslint 类型测试，检查推断结果和 `@ts-expect-error` 确实报错。关注错误信息：类型理论上精确但调用者看不懂，也不是好 API。

泛型设计最重要的问题是“我要保留哪条关系”。先用一句自然语言写出关系，再选择 T、constraint、keyof 或 conditional；如果说不清，就先用更简单的具体类型。

## 练一练

### 高频考点题 1：any 还是泛型

identity 函数写成参数和返回值都是 any，与写成泛型 T 相比，丢失了什么？

- A. 运行时的执行速度
- B. 函数的名称和注释
- C. 输入与输出的类型关系
- D. 参数个数

**答案：C。** 泛型保留调用者传入的具体类型；any 会切断关系，联合类型也无法表达输入 number 对应输出 number。

### 高频考点题 2：约束的作用

泛型函数要读取参数的 length，T 应该怎样声明？

- A. 约束 T 具有 length 属性
- B. 不需要声明，直接读
- C. 把 T 改成 any
- D. 把参数类型改成 string，只接收字符串

**答案：A。** 约束说明最低能力；返回 T 仍保留具体类型，返回约束接口则会丢掉额外字段。

### 高频考点题 3：keyof 的用途

函数签名中 K 约束为 keyof T，返回 T[K]，有什么好处？

- A. K 可以是任意字符串，返回值是 any
- B. K 只能是 T 的键，返回精确类型
- C. 返回值总是 string
- D. 运行时会自动校验 key

**答案：B。** 类型只在编译期生效；key 来自运行时字符串输入时，必须先验证再缩窄。

## 参考资料

- [TypeScript Handbook：Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
