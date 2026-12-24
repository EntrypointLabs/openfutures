import { HomeHead } from "@/components/home/HomeHead";
import { AccountRow, ListEmpty } from "@/components/home/ListRows";
import { PredictionRows } from "@/components/positions/PredictionRows";
import { ProductHeader } from "@/components/positions/ProductHeader";
import { ViewBand } from "@/components/positions/ViewBand";
import { usePredict } from "@/predict/hooks";
import { predictionPositionRows } from "@/terminal/phone/predictions";
import type { TerminalViewModel } from "@/terminal/types";

export function PositionsPage({ vm }: { vm: TerminalViewModel }) {
  usePredict("positions", "tick");
  const predictionList = vm.mt.keepsPredictions ? (
    <PredictionRows
      sectionCls="pmx-predsec"
      rows={predictionPositionRows(vm.mt.predictionsView === "hist")}
      empty={vm.mt.predictionsEmpty}
      onOpen={vm.mt.openPrediction}
    />
  ) : null;
  return (
    <section className={vm.mt.positionsPageCls} aria-label="Positions">
      <div className="page-inner hm">
        <div className="hm-top">
          <HomeHead vm={vm} />
          <ViewBand tabs={vm.mt.posTabs} />
          <ProductHeader vm={vm} />
        </div>
        <div className="hm-sheet">
          <span className="hm-grab" aria-hidden="true" />
          {vm.mt.predictionsLead ? predictionList : null}
          {vm.home?.vPositions ? (
            <section className="hm-markets" aria-label="Positions">
              <div className="hm-list pc-list">
                {(vm.home?.pos || []).map((position: any, index: number) => (
                  <AccountRow
                    key={index}
                    logo={position.logo}
                    venueLogo={position.venueLogo}
                    title={position.sym + "-PERP"}
                    lev={position.lev}
                    chipCls={position.sideCls ?? ""}
                    chip={position.side}
                    big={position.pnl}
                    bigCls={position.pnlCls}
                    small={position.roeA}
                    smallCls={position.pnlCls}
                    onOpen={position.details}
                  />
                ))}
                {vm.home?.noPos ? (
                  <ListEmpty title={vm.home?.posEmpty}>{vm.home?.posEmptySub}</ListEmpty>
                ) : null}
              </div>
            </section>
          ) : null}
          {vm.home?.vHoldings ? (
            <section className="hm-markets" aria-label="Holdings">
              <div className="hm-list pc-list">
                {(vm.home?.hold || []).map((holding: any, index: number) => (
                  <button key={index} type="button" className="hm-row" onClick={holding.open}>
                    <span className="av">
                      <img className="logo" src={holding.logo} alt="" />
                    </span>
                    <span className="hm-id">
                      <b className="hm-t2">
                        <span className="hm-tk">{holding.sym}</span>
                      </b>
                      <small className="num">{holding.amount}</small>
                    </span>
                    <span className="hm-px num">
                      <b>{holding.value}</b>
                      <small className={holding.pnlCls}>{holding.pnlA}</small>
                    </span>
                  </button>
                ))}
                {vm.home?.noHold ? (
                  <ListEmpty title="No Holdings Yet">Buy any asset and it shows up here.</ListEmpty>
                ) : null}
              </div>
            </section>
          ) : null}
          {vm.home?.vOrders ? (
            <section className="hm-markets" aria-label="Open Orders">
              <div className="hm-list pc-list">
                {(vm.home?.ords || []).map((order: any, index: number) => (
                  <AccountRow
                    key={index}
                    logo={order.logo}
                    venueLogo={order.venueLogo}
                    title={order.sym + vm.sfx}
                    chipCls={order.sideCls ?? ""}
                    chip={order.side}
                    note="Limit"
                    big={order.price}
                    small={order.filled + " filled"}
                    smallCls="muted"
                    onOpen={order.details}
                  />
                ))}
                {vm.home?.noOrd ? (
                  <ListEmpty title={vm.home?.ordEmpty}>{vm.home?.ordEmptySub}</ListEmpty>
                ) : null}
              </div>
            </section>
          ) : null}
          {vm.mt.predictionsLead ? null : predictionList}
        </div>
      </div>
    </section>
  );
}
