import { HomeHead } from "@/components/home/HomeHead";
import { AccountRow, ListEmpty } from "@/components/home/ListRows";
import { ProductHeader } from "@/components/positions/ProductHeader";
import type { TerminalViewModel } from "@/terminal/types";

export function ActivityPage({ vm }: { vm: TerminalViewModel }) {
  return (
    <section className="page page-mt page-mact" aria-label="Activity">
      <div className="page-inner hm">
        <div className="hm-top">
          <HomeHead vm={vm} />
          <ProductHeader vm={vm} />
        </div>
        <div className="hm-sheet">
          <span className="hm-grab" aria-hidden="true" />
          <section className="hm-markets" aria-label="Activity">
            <div className="hm-list pc-list">
              {(vm.mlist?.hist || []).map((trade: any, index: number) => (
                <AccountRow
                  key={index}
                  logo={trade.logo}
                  venueLogo={trade.venueLogo}
                  title={trade.sym + vm.sfx}
                  chipCls={trade.sideCls ?? ""}
                  chip={trade.action}
                  note={trade.time}
                  big={trade.big}
                  bigCls={trade.pnlCls}
                  small={trade.sub}
                  smallCls="muted"
                  onOpen={trade.details}
                />
              ))}
              {vm.mt.noAct ? (
                <ListEmpty title="No Activity Yet">
                  Trades you make show up here, newest first.
                </ListEmpty>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
