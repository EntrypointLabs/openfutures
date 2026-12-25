import { Dropdown, EditActions } from "@/components/developers/agents/parts";
import { SortHeads, TablePager } from "@/components/developers/table";
import type { ConsolePage } from "@/components/developers/pages/types";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

type AgentDetail = NonNullable<DevelopersViewModel["ag"]["detail"]>;

const PAUSE_ICON = "M8 5v14M16 5v14";

function AgentList({ dev }: { dev: DevelopersViewModel }) {
  const ag = dev.ag;
  return (
    <>
      {ag.allPaused ? (
        <div className="dv-note dv-note-row">
          <span>
            <b>All agents are paused.</b>
            {" Their keys return 403 agent_paused and their MCP sessions are closed."}
          </span>
          <button type="button" className="btn sm" onClick={ag.resumeAll}>
            Resume Agents
          </button>
        </div>
      ) : null}
      {ag.hasAppr ? (
        <section className="dv-card dv-tcard">
          <div className="dv-ch">
            <h2 className="h-i">
              Waiting for Approval
              <InfoTip tip="Agent requests over their allowance. Money moves also show in Treasury. An agent never approves, and a sponsor cannot approve their own agent." />
            </h2>
          </div>
          <div className="dv-tw">
            <div className="dv-t dv-t-agq" role="table" aria-label="Agent Requests Waiting for Approval">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={dev._h.agq} />
              </div>
              {ag.appr.map((request, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell" className="dv-ucol">
                    <b>{request.agent}</b>
                    <small>{request.sponsorLine}</small>
                  </span>
                  <span role="cell" className="dv-ucol">
                    <b>{request.kind}</b>
                    <small>{request.dest}</small>
                  </span>
                  <span role="cell" className="num">
                    {request.amt}
                  </span>
                  <span role="cell" className="dv-muted num">
                    {request.exp}
                  </span>
                  <span role="cell" className="dv-acts">
                    <button type="button" className="btn sm dv-rej" onClick={request.reject}>
                      Reject
                    </button>
                    {request.canApprove ? (
                      <button type="button" className="btn btn-primary sm" onClick={request.approve}>
                        Approve
                      </button>
                    ) : null}
                    {request.cantApprove ? (
                      <span className="dv-wait h-i">
                        Needs Another Approver
                        <InfoTip tip={request.why} />
                      </span>
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Agents
            <InfoTip tip="Each agent has its own keys, a sponsor on your team and an allowance. Agents can trade and move funds within it, and never approve, change keys, team, security, policies or webhooks." />
          </h2>
        </div>
        {ag.hasRows ? (
          <div className="dv-tw">
            <div className="dv-t dv-t-ag" role="table" aria-label="Agents">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={ag.heads} />
              </div>
              {ag.rows.map((row, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell" className="dv-ucol">
                    <button type="button" className="dv-lnk" onClick={row.open}>
                      <b>{row.name}</b>
                    </button>
                    <small>{row.purpose}</small>
                  </span>
                  <span role="cell">{row.sponsor}</span>
                  <span role="cell" className={row.stCls}>
                    {row.status}
                  </span>
                  <span role="cell" className="num dv-usedc">
                    <span>
                      {row.used}
                      <small className="dv-of">
                        {" of "}
                        {row.perDay}
                      </small>
                    </span>
                    <i className={row.usedCls} aria-hidden="true">
                      <i style={{ width: `${row.usedPct}%` }} />
                    </i>
                  </span>
                  <span role="cell" className="dv-muted num">
                    {row.last}
                  </span>
                  <span role="cell" className="dv-acts">
                    {row.canPause ? (
                      <button type="button" className="btn sm" onClick={row.pause}>
                        Pause
                      </button>
                    ) : null}
                    {row.canResume ? (
                      <button type="button" className="btn sm" onClick={row.resume}>
                        Resume
                      </button>
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {ag.noRows ? (
          <div className="dv-empty">
            <b>No Agents Yet</b>
            <span>Create one to give an AI agent its own keys and allowance on this account.</span>
            <button type="button" className="btn btn-primary sm" onClick={ag.create}>
              Create Agent
            </button>
          </div>
        ) : null}
        <TablePager pager={ag.pager} />
      </section>
    </>
  );
}

function AllowanceInput({
  label,
  value,
  onChange,
  wide,
}: {
  label: string;
  value: string;
  onChange: AgentDetail["ad"]["on"]["perAction"];
  wide?: boolean;
}) {
  return (
    <input
      className={wide ? "dv-in wide" : "dv-in"}
      type="text"
      inputMode={wide ? "text" : "decimal"}
      aria-label={label}
      value={value}
      onChange={onChange}
    />
  );
}

function AgentDetailView({ dev, detail }: { dev: DevelopersViewModel; detail: AgentDetail }) {
  const { d, dd, ad, e } = detail;
  return (
    <>
      {d.paused ? (
        <div className="dv-note dv-note-row">
          <span>
            <b>
              {d.name}
              {" is paused."}
            </b>
            {" Its keys return 403 agent_paused. Reads still work."}
          </span>
          <button type="button" className="btn sm" onClick={d.resume}>
            Resume
          </button>
        </div>
      ) : null}
      <section className={e.det.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Details
            <InfoTip tip="Who this agent is and who answers for it. The sponsor gets every alert and cannot approve this agent's requests." />
          </h2>
          <EditActions section={e.det} />
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Name</b>
            </span>
            {e.det.view ? <b className="dv-val">{d.name}</b> : null}
            {e.det.on ? (
              <input
                className="dv-in wide"
                type="text"
                aria-label="Agent Name"
                value={dd.name}
                onChange={dd.onName}
              />
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Purpose</b>
            </span>
            {e.det.view ? <b className="dv-val">{d.purpose}</b> : null}
            {e.det.on ? <Dropdown model={dd.purposeDD} /> : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Sponsor</b>
            </span>
            {e.det.view ? <b className="dv-val">{d.sponsor}</b> : null}
            {e.det.on ? <Dropdown model={dd.sponsorDD} /> : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Access</b>
            </span>
            {e.det.view ? <b className="dv-val">{d.access}</b> : null}
            {e.det.on ? (
              <div className="dv-seg" role="group" aria-label="Access">
                {dd.accessSeg.map((access, index) => (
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
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Status</b>
            </span>
            <b className={d.stCls}>{d.status}</b>
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Created</b>
            </span>
            <span className="dv-val dv-val-r num">{d.created}</span>
          </div>
        </div>
      </section>
      <section className={e.al.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Allowance
            <InfoTip tip="The most this agent can do. Anything over a limit is parked for a person to approve, and approving one request never raises the allowance. Expires within 90 days." />
          </h2>
          <EditActions section={e.al} />
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Per Action (USD)</b>
            </span>
            {e.al.view ? <b className="dv-val num">{d.al.perAction}</b> : null}
            {e.al.on ? (
              <AllowanceInput label="Per Action (USD)" value={ad.perAction} onChange={ad.on.perAction} />
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Per Day (USD)</b>
            </span>
            {e.al.view ? <b className="dv-val num">{d.al.perDay}</b> : null}
            {e.al.on ? (
              <AllowanceInput label="Per Day (USD)" value={ad.perDay} onChange={ad.on.perDay} />
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Max Leverage (x)</b>
            </span>
            {e.al.view ? <b className="dv-val num">{d.al.lev}</b> : null}
            {e.al.on ? (
              <AllowanceInput label="Max Leverage (x)" value={ad.lev} onChange={ad.on.lev} />
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Markets</b>
            </span>
            {e.al.view ? <b className="dv-val ">{d.al.markets}</b> : null}
            {e.al.on ? (
              <AllowanceInput label="Markets" value={ad.markets} onChange={ad.on.markets} wide />
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Destinations</b>
            </span>
            {e.al.view ? <b className="dv-val ">{d.al.dests}</b> : null}
            {e.al.on ? (
              <AllowanceInput label="Destinations" value={ad.dests} onChange={ad.on.dests} wide />
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Used Today (USD)</b>
            </span>
            <span className="dv-val dv-val-r num">{d.used}</span>
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Expires</b>
            </span>
            {e.al.view ? <b className="dv-val num">{d.expires}</b> : null}
            {e.al.on ? <Dropdown model={ad.expDD} /> : null}
          </div>
        </div>
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Keys
            <InfoTip tip="Agent keys start with ofa_ and work over REST, WebSocket and MCP. Each key is shown once." />
          </h2>
          <button type="button" className="btn sm" onClick={d.newKey}>
            <Icon size={14} join d="M12 5v14M5 12h14" />
            Create Key
          </button>
        </div>
        {d.hasKeys ? (
          <div className="dv-tw">
            <div className="dv-t dv-t-agk" role="table" aria-label="Agent Keys">
              <div className="dv-tr dv-th" role="row">
                <SortHeads heads={dev._h.agk} />
              </div>
              {d.keys.map((key, index) => (
                <div key={index} className="dv-tr" role="row">
                  <span role="cell">
                    <b>{key.key}</b>
                  </span>
                  <span role="cell" className="dv-muted num">
                    {key.created}
                  </span>
                  <span role="cell" className="dv-muted num">
                    {key.used}
                  </span>
                  <span role="cell" className="dv-muted num">
                    {key.exp}
                  </span>
                  <span role="cell" className="dv-acts">
                    <button type="button" className="btn sm dv-danger" onClick={key.revoke}>
                      Revoke
                    </button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        {d.noKeys ? (
          <div className="dv-empty">
            <b>
              {"No keys in "}
              {dev.env}
              {" mode"}
            </b>
            <span>Create one to connect this agent.</span>
          </div>
        ) : null}
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Activity
            <InfoTip tip="Everything this agent did and what the allowance decided. The same entries are in Logs." />
          </h2>
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-aga" role="table" aria-label="Agent Activity">
            <div className="dv-tr dv-th" role="row">
              <SortHeads heads={dev._h.aga} />
            </div>
            {d.act.map((entry, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell" className="dv-muted num">
                  {entry.when}
                </span>
                <span role="cell">{entry.ch}</span>
                <span role="cell" className="dv-ucol">
                  <b>{entry.action}</b>
                  <small>{entry.detail}</small>
                </span>
                <span role="cell" className="num">
                  {entry.amt}
                </span>
                <span role="cell" className={entry.decCls}>
                  {entry.dec}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/** Agents: requests waiting for approval and the agent list, or one agent's detail view. */
export function AgentsPage({ dev }: { dev: DevelopersViewModel }) {
  const detail = dev.ag.detail;
  return detail ? <AgentDetailView dev={dev} detail={detail} /> : <AgentList dev={dev} />;
}

function AgentsActions({ dev }: { dev: DevelopersViewModel }) {
  const ag = dev.ag;
  const d = ag.detail?.d;
  if (d) {
    return (
      <>
        {d.canPause ? (
          <button type="button" className="btn dv-pa" onClick={d.pause}>
            <Icon size={15} join d={PAUSE_ICON} />
            Pause
          </button>
        ) : null}
        {d.paused ? (
          <button type="button" className="btn dv-pa" onClick={d.resume}>
            <Icon size={15} join d="M7 5l12 7-12 7z" />
            Resume
          </button>
        ) : null}
        <button type="button" className="btn dv-pa dv-danger" onClick={d.revoke}>
          Revoke
        </button>
      </>
    );
  }
  return (
    <>
      {ag.canPauseAll ? (
        <button type="button" className="btn dv-pa" onClick={ag.pauseAll}>
          <Icon size={15} join d={PAUSE_ICON} />
          Pause All Agents
        </button>
      ) : null}
      <button type="button" className="btn btn-primary dv-pa" onClick={ag.create}>
        <Icon join d="M12 5v14M5 12h14" />
        Create Agent
      </button>
    </>
  );
}

function AgentsBack({ dev }: { dev: DevelopersViewModel }) {
  if (!dev.ag.detail) {
    return null;
  }
  return (
    <button type="button" className="dv-back" onClick={dev.ag.back}>
      <Icon stroke="1.8" join d="M10 7 5 12l5 5M5 12h14" />
      <span>All Agents</span>
    </button>
  );
}

export const agentsPage: ConsolePage = { Body: AgentsPage, Actions: AgentsActions, Back: AgentsBack };
