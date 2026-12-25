import type { CSSProperties } from "react";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { ConsolePage } from "@/components/developers/pages/types";
import { TablePager } from "@/components/developers/table";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

type Policies = DevelopersViewModel["pol"];
type Section = Policies["e"]["tiers"];
type SwitchState = Policies["allow"];

/** Edit button of a policy card, replaced by Cancel and Save while the card is being edited. */
function SectionControls({ pol, section }: { pol: Policies; section: Section }) {
  return (
    <div className="dv-ech">
      {section.view ? (
        <button
          type="button"
          className="btn sm dv-editb"
          disabled={section.dis}
          onClick={section.edit}
        >
          <Icon
            size={14}
            stroke="1.9"
            join
            d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3"
          />
          Edit
        </button>
      ) : null}
      {section.on ? (
        <>
          <span className="dv-editing">Editing</span>
          <button type="button" className="btn sm" onClick={pol.cancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary sm"
            disabled={pol.saveDis}
            onClick={pol.save}
          >
            Save
          </button>
        </>
      ) : null}
    </div>
  );
}

function Allowed({ allowed }: { allowed: boolean }) {
  return allowed ? (
    <span className="dv-yes" aria-label="Allowed">
      <Icon size={14} stroke="2.6" join d="m5 12 5 5 9-10" />
    </span>
  ) : (
    <span className="dv-no" aria-label="Not Allowed" />
  );
}

function Switch({
  state,
  label,
  onToggle,
}: {
  state: SwitchState;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className={state.cls}
      role="switch"
      aria-checked={state.str}
      aria-label={label}
      onClick={onToggle}
    >
      <i />
    </button>
  );
}

/** User Policies: tier access, leverage caps, blocked regions and withdrawal rules. */
export function PoliciesPage({ dev }: { dev: DevelopersViewModel }) {
  const pol = dev.pol;
  const { tiers, caps, regions, wd } = pol.e;
  return (
    <>
      <section className={tiers.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Access by KYC Tier
            <InfoTip tip="What each verification tier can do. Users move up a tier when they pass the checks for it." />
          </h2>
          <SectionControls pol={pol} section={tiers} />
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-tier" role="table" aria-label="Access by KYC Tier">
            <div className="dv-tr dv-th" role="row">
              <span role="columnheader">Tier</span>
              <span role="columnheader">Requirement</span>
              <span role="columnheader">Spot</span>
              <span role="columnheader">Perps</span>
              <span role="columnheader">Daily Withdrawal (USD)</span>
              <span role="columnheader">Max Leverage (x)</span>
            </div>
            {pol.tiers.map((tier, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell">
                  <b>{tier.name}</b>
                </span>
                <span role="cell" className="dv-muted">
                  {tier.req}
                </span>
                <span role="cell">
                  {tiers.on ? (
                    <Switch
                      state={tier.spot}
                      label={`${tier.name} can trade Spot`}
                      onToggle={tier.toggleSpot}
                    />
                  ) : (
                    <Allowed allowed={tier.spotOn} />
                  )}
                </span>
                <span role="cell">
                  {tiers.on ? (
                    <Switch
                      state={tier.perps}
                      label={`${tier.name} can trade Perps`}
                      onToggle={tier.togglePerps}
                    />
                  ) : (
                    <Allowed allowed={tier.perpsOn} />
                  )}
                </span>
                <span role="cell">
                  {tiers.on ? (
                    <input
                      className="dv-in num"
                      type="text"
                      inputMode="numeric"
                      aria-label={`${tier.name} daily withdrawal`}
                      value={tier.wd}
                      onChange={tier.onWd}
                    />
                  ) : (
                    <span className="num dv-val">{tier.wdTxt}</span>
                  )}
                </span>
                <span role="cell">
                  {tiers.on ? (
                    <input
                      className="dv-in num sm"
                      type="text"
                      inputMode="numeric"
                      aria-label={`${tier.name} max leverage`}
                      value={tier.lev}
                      disabled={tier.levDis}
                      onChange={tier.onLev}
                    />
                  ) : (
                    <span className="num dv-val">{tier.levTxt}</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className={caps.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Leverage Caps
            <InfoTip tip="The highest leverage any user can pick. The tier cap and the venue maximum can be lower." />
          </h2>
          <SectionControls pol={pol} section={caps} />
        </div>
        <div className="dv-cap">
          <div className="dv-cap-h">
            <span>All Markets (x)</span>
            <b className="num">{pol.cap}</b>
          </div>
          {caps.on ? (
            <>
              <input
                className="range"
                type="range"
                min="1"
                max="100"
                step="1"
                aria-label="Global Leverage Cap"
                value={pol.cap}
                onChange={pol.onCap}
                style={{ "--fill": pol.capFill + "%" } as CSSProperties}
              />
              <div className="range-scale num">
                <span>1x</span>
                <span>100x</span>
              </div>
            </>
          ) : null}
        </div>
        <div className="dv-caps">
          {pol.caps.map((cap, index) => (
            <label key={index} className="dv-field">
              <span>
                {cap.cat}
                {" (x)"}
              </span>
              {caps.on ? (
                <input
                  className="dv-in num"
                  type="text"
                  inputMode="numeric"
                  value={cap.v}
                  onChange={cap.on}
                />
              ) : (
                <b className="num dv-val">{cap.v}</b>
              )}
            </label>
          ))}
        </div>
      </section>
      <section className={regions.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Blocked Regions
            <InfoTip tip="People in these places cannot sign up or trade the listed products. Location comes from KYC and IP." />
          </h2>
          <SectionControls pol={pol} section={regions} />
        </div>
        {regions.on ? (
          <div className="dv-regadd">
            <div className="dd dv-dd dv-dd-l">
              <button
                type="button"
                className={pol.addRegion.btnCls}
                aria-haspopup="listbox"
                aria-expanded={pol.addRegion.openStr}
                aria-label={pol.addRegion.label}
                onClick={pol.addRegion.toggle}
              >
                <span>{pol.addRegion.cur}</span>
                <Icon className="dd-chev" size={14} join d="m6 9 6 6 6-6" />
              </button>
              {pol.addRegion.open ? (
                <>
                  <button
                    type="button"
                    className="dd-scrim"
                    aria-label="Close"
                    onClick={pol.addRegion.close}
                  />
                  <div className="dd-menu dv-menu" role="listbox" aria-label={pol.addRegion.label}>
                    {pol.addRegion.opts.map((opt, index) => (
                      <button
                        key={index}
                        type="button"
                        role="option"
                        aria-selected={opt.sel}
                        className={opt.cls}
                        onClick={opt.pick}
                      >
                        {opt.hasImg ? (
                          <img className="dv-flag dd-flag" src={opt.img} alt="" />
                        ) : null}
                        <span>{opt.label}</span>
                        <Icon className="dd-tick" size={14} stroke="2.4" join d="m5 12 5 5 9-10" />
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        ) : null}
        <ul className="dv-regs">
          {pol.regPager.rows.map((row, index) => (
            <li key={index}>
              <span>
                <img className="dv-flag" src={row.flag} alt="" />
                <b>{row.name}</b>
                <small>{row.scope}</small>
              </span>
              {regions.on ? (
                <button
                  type="button"
                  className="dv-icb"
                  aria-label={`Unblock ${row.name}`}
                  onClick={row.remove}
                >
                  <Icon size={14} join d="M6 6l12 12M18 6 6 18" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
        <TablePager pager={pol.regPager} />
      </section>
      <section className={wd.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Withdrawals
            <InfoTip tip="Rules for users taking money out. Limits per tier are set above." />
          </h2>
          <SectionControls pol={pol} section={wd} />
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Cooldown After First Deposit (h)</b>
              <small>New accounts wait this long before their first withdrawal.</small>
            </span>
            {wd.on ? (
              <input
                className="dv-in num"
                type="text"
                inputMode="numeric"
                aria-label="Cooldown in Hours"
                value={pol.cooldown}
                onChange={pol.onCooldown}
              />
            ) : (
              <b className="num dv-val">{pol.cooldownTxt}</b>
            )}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Saved Addresses Only</b>
              <small>Users can only withdraw to addresses they saved at least 24 hours ago.</small>
            </span>
            {wd.on ? (
              <Switch state={pol.allow} label="Saved Addresses Only" onToggle={pol.toggleAllow} />
            ) : (
              <b className="dv-val">{pol.allowTxt}</b>
            )}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Manual Review Above (USD)</b>
              <small>Larger withdrawals wait for your team in Users.</small>
            </span>
            {wd.on ? (
              <input
                className="dv-in num"
                type="text"
                inputMode="numeric"
                aria-label="Manual Review Threshold"
                value={pol.review}
                onChange={pol.onReview}
              />
            ) : (
              <b className="num dv-val">{pol.reviewTxt}</b>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export const policiesPage: ConsolePage = { Body: PoliciesPage };
