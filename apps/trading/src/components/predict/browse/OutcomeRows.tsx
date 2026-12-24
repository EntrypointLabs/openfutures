import type { Market, Outcome } from "@/predict/types";
import { OutcomeIcon } from "../MarketIcon";
import { Chance, YesNoButton } from "./parts";

export function OutcomeRows({ market, outcomes }: { market: Market; outcomes: Outcome[] }) {
  return outcomes.map((outcome) => (
    <div key={outcome.id} className="pmb-row">
      <span className="pmb-row-n">
        <OutcomeIcon market={market} outcome={outcome} size={24} />
        <span className="pm-oname">{outcome.name}</span>
      </span>
      <Chance market={market} outcome={outcome} className="pmb-row-p" />
      <YesNoButton market={market} outcome={outcome} side="yes" className="pmb-yn">
        Yes
      </YesNoButton>
      <YesNoButton market={market} outcome={outcome} side="no" className="pmb-yn">
        No
      </YesNoButton>
    </div>
  ));
}
