import { Dropdown } from "@/components/developers/agents/parts";
import { SheetHead } from "@/components/developers/sheets/SheetHead";
import { InfoTip } from "@/components/common/InfoTip";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

/** Create Agent. */
export function AgentSheet({ dev }: { dev: DevelopersViewModel }) {
  const form = dev.af;
  if (!form) {
    return null;
  }
  return (
    <>
      <SheetHead title="Create Agent" close={dev.close} />
      <div className="dv-sh-b">
        <label className="dv-field">
          <span>Name</span>
          <input
            className="dv-in wide"
            type="text"
            placeholder="Treasury Rebalancer"
            value={form.name}
            onChange={form.onName}
            autoFocus
          />
        </label>
        <div className="dv-field">
          <span>Purpose</span>
          <div className="au-chips" role="radiogroup" aria-label="Purpose">
            {form.purposes.map((purpose, index) => (
              <button
                key={index}
                type="button"
                role="radio"
                className={purpose.cls}
                aria-checked={purpose.on}
                onClick={purpose.pick}
              >
                {purpose.label}
              </button>
            ))}
          </div>
        </div>
        <div className="dv-field">
          <span className="h-i">
            Sponsor
            <InfoTip tip="The person who answers for this agent. They get its alerts and cannot approve its requests." />
          </span>
          <Dropdown model={form.sponsorDD} />
        </div>
        <div className="dv-field">
          <span className="h-i">
            Access
            <InfoTip tip="API gives the agent keys for REST and WebSocket. MCP lets Claude, Cursor or your own agent connect to the MCP server." />
          </span>
          <div className="dv-seg" role="group" aria-label="Access">
            {form.access.map((access, index) => (
              <button
                key={index}
                type="button"
                className={access.cls}
                aria-pressed={access.pressed}
                onClick={access.pick}
              >
                {access.label}
              </button>
            ))}
          </div>
        </div>
        <div className="dv-field">
          <span className="h-i">
            Allowance
            <InfoTip tip="The most it can do. Anything over a limit waits for approval. Leave leverage at 0 for agents that do not trade." />
          </span>
          <div className="dv-perms">
            {form.limits.map((limit, index) => (
              <label key={index} className="dv-perm-r dv-lim-r">
                <b>{limit.label}</b>
                <input
                  className="dv-in"
                  type="text"
                  inputMode="decimal"
                  aria-label={limit.label}
                  value={limit.val}
                  onChange={limit.on}
                />
              </label>
            ))}
          </div>
        </div>
        <div className="dv-field">
          <span>Expires</span>
          <Dropdown model={form.expDD} />
        </div>
      </div>
      <div className="dv-sh-f">
        <button type="button" className="btn" onClick={dev.close}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={form.ctaDis}
          onClick={form.submit}
        >
          Create Agent
        </button>
      </div>
    </>
  );
}
