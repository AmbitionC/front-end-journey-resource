客服在屏幕上看到“余额到账，卡款待核”。恰好顾客又补了一句“再试一下吧”。你最需要查的只有一个编号，`K204/B/card`。

## 两种事故，窗口里看到的完全一样

第一种，客服程序把卡指令记成待核，刚要把请求交给渠道就退出了。第二种，渠道已经把钱退回，程序在接到回执前退出了。两种事故留在客服数据库里的状态都可以是 `unknown`。

直接补发，在第二种事故里可能重复给钱。直接写成成功，又会让第一种事故里的顾客一直等。这个时候应当先把“发生了什么”和“我知道发生了什么”分开记录。

<iframe src="https://www.agent-journey.cn/archify/project-return-ledger.html" title="原号对账，渠道单独提交与部分退款交接" width="100%" height="760" loading="lazy"></iframe>

## 在两次提交之间切一刀

```python
from returns.ledger import Ledger
from returns.orders import manifest_book, lookup, setup, approve_all

b = manifest_book()
with Ledger() as d:
    setup(d, b, (0, 0))
    approved = approve_all(d, b, lookup(b), 1)[0]
    balance, card = d.reserve(approved)
    d.dispatch(balance)
    order = d.take(card)
    print(d.reconcile(card), d.bank.issued("B"))
    d.bank.accept(order)
    print(d.receipt("B")["confirmed"], d.bank.issued("B"))
    print(d.reconcile(card), d.receipt("B")["confirmed"])
```

第一行是 `unknown 2291`。余额已经入账，渠道还没有收到卡指令。第二行变成 `2291 14984`。观察者能看见渠道已处理两路，但客服仍只确认了余额。最后一行是 `paid 14984`。查账改变了客服掌握的信息，没有产生第二次入账。

这里用一个文件的不同表模拟客服和渠道，两边分开提交。它保留了两次提交之间的故障窗口，省去了部署两个服务的步骤。真要检验进程退出，`tests/test_ledger.py` 里的 `test_crash_after_committed_effect` 会在子进程完成渠道提交后用 `os._exit(77)` 直接退出。父进程重新打开同一份临时数据库，先证明再次发送被拒，随后只按旧号查。

## 通知先到两次，失败消息反而后到

[Stripe 的事件处理文档](https://docs.stripe.com/webhooks)说明同一事件可能重复送达，接收顺序也未必等于事件发生顺序。本练习让通知只触发一次核对。原号、渠道、金额与权威状态必须全部吻合，旧消息不能把确认成功的记录改回失败。

```sh
python -m returns --case pending --inspect
python -m returns --case rejected --inspect
```

两份交接单都只剩卡款 126.93 元，但下一步不同。处理中等渠道给出终态。明确拒绝则移交人工处理剩余义务。两种情况下都保留原占位。余额不再重退。

如果渠道回答“找不到”，这会比收到拒绝更麻烦。旧进程也许只是卡住，几分钟后还会抵达。本地程序不能靠等待足够久就断定这件事不会发生。`Provider.block_missing` 模拟了一项很强的渠道能力。渠道先确认旧号从未受理，再永久登记为拒绝。即使旧进程回来，也只能读到那条拒绝。已经在处理或已经完成的指令都不允许这样封存。

## 哪些保证到这里就结束

[幂等请求的公开说明](https://docs.stripe.com/api/idempotent_requests)有具体的保留条件。这个小程序则假设原指令可以永久查询，拒付和退款还共用一份渠道限额。生产环境未必具备这两项条件。迟到的真实拒付、封单之后的外部妥投，都可能需要额外的争议处理和追偿，不能靠撤销数据库事务把已付的钱变回来。

面试时请对方指定一个退出时刻。先说哪张表已经提交，再说哪个动作还允许做。只要能把“看不到回执”拆成上面两种事故，原号查询、保留占位和人工接管为什么缺一不可，就很容易解释。

## 再难一点，渠道查询也失败

假设原先那笔卡款实际已退，第一次查账超时。等客服再次追查，渠道的旧号索引已经过期。下面用标准库替换两次查询结果。练习不发送 HTTP 请求，也没有真的改变渠道的保存期限。

```python
from unittest.mock import patch
from returns.bank import Provider
from returns.ledger import Ledger, Refused
from returns.orders import manifest_book, lookup, setup, approve_all

with Ledger() as d:
    b = manifest_book()
    setup(d, b, (0, 0))
    approval = approve_all(d, b, lookup(b), 1)[0]
    balance, card = d.reserve(approval)
    d.dispatch(balance)
    d.dispatch(card, reply=False)
    with patch.object(Provider, "inspect", side_effect=TimeoutError("504")):
        try:
            d.reconcile(card)
        except TimeoutError:
            print("timeout", d.receipt("B")["due"])
    with patch.object(Provider, "inspect", return_value=None):
        print("expired", d.reconcile(card))
        d.alert("B", "history_unavailable")
        try:
            d.dispatch(card)
        except Refused as err:
            print(err)
        print(d.transfer_case("B", "M918")["outstanding"][0]["fen"])
    print("actual", d.bank.issued("B"))
```

超时后仍有 12693 分待核。第二次返回空记录，状态仍是 `unknown`。尝试重发会被 `lookup_only` 拦下。移交后，验收者才查看独立的实付记录，发现本次两路实际共退了 14984 分。

这里不能调用上一节的封号操作。旧索引查不到和渠道证明旧号从未受理是两回事。真正要继续结案，必须取得独立清算材料或由渠道人工确认。没有这份能力时，允许留下未结事项。程序本身不会从一个空结果推断出“索引已过期”，例子里的告警由值班人明确登记。
