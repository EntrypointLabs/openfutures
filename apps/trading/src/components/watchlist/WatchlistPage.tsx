import { HomeHead } from "@/components/home/HomeHead";
import { ListEmpty, MarketRow } from "@/components/home/ListRows";
import { PredictionRows } from "@/components/positions/PredictionRows";
import { ViewBand } from "@/components/positions/ViewBand";
import { usePredict } from "@/predict/hooks";
import { watchedPredictionRows } from "@/terminal/phone/predictions";
import type { AriaBoolean, TerminalViewModel } from "@/terminal/types";

type Person = TerminalViewModel["mt"]["people"][number];

function PersonRow({ person }: { person: Person }) {
  return (
    <div className="hm-row mt-person">
      <span className="av">
        <img className="logo cpm-av" src={person.av} alt="" />
      </span>
      <span className="hm-id">
        <b className="hm-t2">
          <span className="hm-tk">{person.name}</span>
        </b>
        <small>
          <span className="hm-vol">{person.sub}</span>
        </small>
      </span>
      <span className="hm-px num">
        <b className={person.retCls}>{person.ret}</b>
        <small className="muted">30D</small>
      </span>
      <button
        type="button"
        className={person.btnCls}
        aria-pressed={person.pressed as AriaBoolean}
        aria-label={person.btnAria}
        title={person.btnAria}
        onClick={person.toggle}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ fill: "none", stroke: "currentColor" }}
        >
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
    </div>
  );
}

export function WatchlistPage({ vm }: { vm: TerminalViewModel }) {
  usePredict("watch", "tick");
  const watchedPredictions = vm.mt.keepsWatchedPredictions ? watchedPredictionRows() : [];
  const predictionList = vm.mt.keepsWatchedPredictions ? (
    <PredictionRows
      sectionCls="pmx-wlsec"
      rows={watchedPredictions}
      empty={
        watchedPredictions.length
          ? null
          : {
              title: "No Starred Predictions",
              sub: "Tap the star on any prediction market to keep it here.",
            }
      }
      onOpen={vm.mt.openPrediction}
    />
  ) : null;
  return (
    <section className={vm.mt.watchlistPageCls} aria-label="Watchlist">
      <div className="page-inner hm">
        <div className="hm-top">
          <HomeHead vm={vm} />
          <ViewBand tabs={vm.mt.wTabs} />
        </div>
        <div className="hm-sheet">
          <span className="hm-grab" aria-hidden="true" />
          {vm.mt.watchedPredictionsLead ? predictionList : null}
          {vm.mt.wMarkets ? (
            <section className="hm-markets" aria-label="Starred Markets">
              <div className="hm-list pc-list">
                {vm.mt.favRows.map((row, index) => (
                  <MarketRow key={index} row={row} suffix={vm.sfx} />
                ))}
                {vm.mt.noFav ? (
                  <ListEmpty title="No Starred Markets">
                    Tap the star on any market to keep it here.
                  </ListEmpty>
                ) : null}
              </div>
            </section>
          ) : null}
          {vm.mt.wPeople ? (
            <>
              <section className="hm-markets" aria-label="People You Watch">
                <div className="hm-list pc-list">
                  {vm.mt.people.map((person) => (
                    <PersonRow key={person.id} person={person} />
                  ))}
                  {vm.mt.noPeople ? (
                    <ListEmpty title="You Are Not Watching Anyone">
                      Pick people below to follow how they trade.
                    </ListEmpty>
                  ) : null}
                </div>
              </section>
              <section className="hm-markets mt-more" aria-label="People to Watch">
                <h2 className="mt-h2">Suggested Traders</h2>
                <div className="hm-list pc-list">
                  {vm.mt.suggest.map((person) => (
                    <PersonRow key={person.id} person={person} />
                  ))}
                </div>
              </section>
            </>
          ) : null}
          {vm.mt.watchedPredictionsLead ? null : predictionList}
        </div>
      </div>
    </section>
  );
}
