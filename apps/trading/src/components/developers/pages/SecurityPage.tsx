import { DropdownField } from "@/components/developers/DropdownField";
import { SortHeads } from "@/components/developers/table";
import type { ConsolePage } from "@/components/developers/pages/types";
import { InfoTip } from "@/components/common/InfoTip";
import { Icon } from "@/components/developers/Icon";
import type { DevelopersViewModel } from "@/terminal/developers/viewModel";

const EDIT_ICON = "M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3";
const COPY_ICON = "M9 9h11v11H9zM5 15H4V4h11v1";

type Security = DevelopersViewModel["sec"];
type Editor = Security["e"]["rules"];

function EditControls({ editor, cancel }: { editor: Editor; cancel: () => void }) {
  return (
    <>
      {editor.view ? (
        <button type="button" className="btn sm dv-editb" disabled={editor.dis} onClick={editor.edit}>
          <Icon size={14} stroke="1.9" join d={EDIT_ICON} />
          Edit
        </button>
      ) : null}
      {editor.on ? (
        <>
          <span className="dv-editing">Editing</span>
          <button type="button" className="btn sm" onClick={cancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary sm"
            disabled={editor.saveDis}
            onClick={editor.save}
          >
            Save
          </button>
        </>
      ) : null}
    </>
  );
}

/** Security: your sign-in methods, organization sign-in rules, SSO, domains and sessions. */
export function SecurityPage({ dev }: { dev: DevelopersViewModel }) {
  const sec = dev.sec;
  const { rules: rulesEditor, sso: ssoEditor, ses: sessionsEditor } = sec.e;
  return (
    <>
      <section className="dv-card">
        <div className="dv-ch">
          <h2 className="h-i">
            Your Account
            <InfoTip tip="How you sign in. Every member manages their own passkeys, authenticator app and recovery codes." />
          </h2>
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Passkeys</b>
              <small>{sec.pkTxt}</small>
            </span>
            <button type="button" className="btn sm" onClick={sec.addPk}>
              <Icon size={14} join d="M12 5v14M5 12h14" />
              Add Passkey
            </button>
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Authenticator App</b>
              <small>{sec.totpTxt}</small>
            </span>
            <em className={sec.totpCls}>{sec.totpSt}</em>
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Recovery Codes</b>
              <small className="num">{sec.recTxt}</small>
            </span>
            <button type="button" className="btn sm" onClick={sec.regen}>
              Regenerate
            </button>
          </div>
        </div>
      </section>
      <section className={rulesEditor.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Sign-In Rules
            <InfoTip tip="Applies to every member of this organization the next time they log in." />
          </h2>
          <div className="dv-ech">
            <EditControls editor={rulesEditor} cancel={sec.cancel} />
          </div>
        </div>
        <div className="dv-rows">
          {sec.rules.map((rule, index) => (
            <div key={index} className="dv-row">
              <span className="dv-row-l">
                <b>{rule.label}</b>
              </span>
              {rulesEditor.view ? <span className={rule.txtCls}>{rule.txt}</span> : null}
              {rulesEditor.on ? (
                <button
                  type="button"
                  className={rule.sw.cls}
                  role="switch"
                  aria-checked={rule.sw.str}
                  aria-label={rule.label}
                  disabled={rule.fixed}
                  onClick={rule.toggle}
                >
                  <i />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </section>
      <section className={ssoEditor.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Single Sign-On
            <InfoTip tip="Members with a verified domain log in through your identity provider. Enforced blocks every other way in for them." />
          </h2>
          <div className="dv-ech">
            {ssoEditor.view ? (
              <button type="button" className="btn sm" onClick={sec.testSso}>
                {sec.testing ? <span className="au-spin" aria-hidden="true" /> : null}
                Test Connection
              </button>
            ) : null}
            <EditControls editor={ssoEditor} cancel={sec.cancel} />
          </div>
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Status</b>
            </span>
            {ssoEditor.view ? <em className={sec.ssoCls}>{sec.ssoTxt}</em> : null}
            {ssoEditor.on ? (
              <div className="dv-seg" role="group" aria-label="SSO status">
                {sec.ssoSeg.map((status, index) => (
                  <button
                    key={index}
                    type="button"
                    className={status.cls}
                    aria-pressed={status.pressed}
                    onClick={status.pick}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Identity Provider</b>
            </span>
            {ssoEditor.view ? <b className="dv-val">{sec.idp}</b> : null}
            {ssoEditor.on ? <DropdownField dropdown={sec.idpDD} className="dd dv-dd " /> : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Metadata URL</b>
            </span>
            {ssoEditor.view ? <span className="dv-val dv-trunc">{sec.meta}</span> : null}
            {ssoEditor.on ? (
              <input
                className="dv-in wide"
                type="text"
                aria-label="Metadata URL"
                value={sec.metaD}
                onChange={sec.onMeta}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
              />
            ) : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l h-i">
              <b>ACS URL</b>
              <InfoTip tip="Paste this into your identity provider as the single sign-on URL." />
            </span>
            <button type="button" className="dv-idb dv-trunc" onClick={sec.copyAcs}>
              <span>{sec.acs}</span>
              <Icon size={15} stroke="1.8" join d={COPY_ICON} />
            </button>
          </div>
          <div className="dv-row">
            <span className="dv-row-l h-i">
              <b>Entity ID</b>
              <InfoTip tip="Paste this into your identity provider as the audience." />
            </span>
            <button type="button" className="dv-idb" onClick={sec.copyEnt}>
              <span>{sec.ent}</span>
              <Icon size={15} stroke="1.8" join d={COPY_ICON} />
            </button>
          </div>
        </div>
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Verified Domains
            <InfoTip tip="Prove you own a domain with a DNS TXT record. Members with a verified domain can be required to use SSO." />
          </h2>
          {sec.domView ? (
            <button type="button" className="btn sm" onClick={sec.addDom}>
              <Icon size={14} join d="M12 5v14M5 12h14" />
              Add Domain
            </button>
          ) : null}
        </div>
        {sec.domAdding ? (
          <div className="dv-dom-add">
            <input
              className="dv-in wide"
              type="text"
              placeholder="example.com"
              aria-label="Domain"
              value={sec.domD}
              onChange={sec.onDom}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
              autoFocus
            />
            <button type="button" className="btn sm" onClick={sec.cancelDom}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary sm" disabled={sec.domDis} onClick={sec.saveDom}>
              Add
            </button>
          </div>
        ) : null}
        <div className="dv-tw">
          <div className="dv-t dv-t-dom" role="table" aria-label="Verified Domains">
            <div className="dv-tr dv-th" role="row">
              <SortHeads heads={dev._h.dom} />
            </div>
            {sec.doms.map((domain, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell">{domain.d}</span>
                <span role="cell">
                  <em className={domain.stCls}>{domain.st}</em>
                </span>
                <span role="cell">
                  <button type="button" className="dv-idb dv-trunc" onClick={domain.copy}>
                    <span>{domain.txt}</span>
                    <Icon size={15} stroke="1.8" join d={COPY_ICON} />
                  </button>
                </span>
                <span role="cell" className="dv-acts">
                  {domain.pending ? (
                    <button type="button" className="btn sm" onClick={domain.verify}>
                      Verify
                    </button>
                  ) : null}
                  {domain.canRemove ? (
                    <button type="button" className="btn sm dv-danger" onClick={domain.remove}>
                      Remove
                    </button>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className={sessionsEditor.cls}>
        <div className="dv-ch">
          <h2 className="h-i">
            Sessions
            <InfoTip tip="How long members stay signed in. Shorter limits apply at the next request." />
          </h2>
          <div className="dv-ech">
            <EditControls editor={sessionsEditor} cancel={sec.cancel} />
          </div>
        </div>
        <div className="dv-rows">
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Idle Timeout (minutes)</b>
            </span>
            {sessionsEditor.view ? <b className="dv-val num">{sec.idle}</b> : null}
            {sessionsEditor.on ? <DropdownField dropdown={sec.idleDD} className="dd dv-dd " /> : null}
          </div>
          <div className="dv-row">
            <span className="dv-row-l">
              <b>Maximum Session (hours)</b>
            </span>
            {sessionsEditor.view ? <b className="dv-val num">{sec.max}</b> : null}
            {sessionsEditor.on ? <DropdownField dropdown={sec.maxDD} className="dd dv-dd " /> : null}
          </div>
        </div>
      </section>
      <section className="dv-card dv-tcard">
        <div className="dv-ch">
          <h2 className="h-i">
            Your Active Sessions
            <InfoTip tip="Everywhere you are signed in right now. Revoking signs that device out at once." />
          </h2>
          <button type="button" className="btn sm" disabled={sec.noOthers} onClick={sec.revokeAll}>
            Sign Out Other Sessions
          </button>
        </div>
        <div className="dv-tw">
          <div className="dv-t dv-t-ses" role="table" aria-label="Active Sessions">
            <div className="dv-tr dv-th" role="row">
              <SortHeads heads={dev._h.ses} />
            </div>
            {sec.ses.map((session, index) => (
              <div key={index} className="dv-tr" role="row">
                <span role="cell">
                  <b>{session.dev}</b>
                  {session.cur ? <em className="dv-chip">This Device</em> : null}
                </span>
                <span role="cell">
                  <span className="dv-ctry">
                    <img className="dv-flag" src={session.flag} alt="" />
                    {session.loc}
                  </span>
                </span>
                <span role="cell">{session.ip}</span>
                <span role="cell" className="dv-muted num">
                  {session.last}
                </span>
                <span role="cell" className="dv-acts">
                  {session.canRevoke ? (
                    <button type="button" className="btn sm dv-danger" onClick={session.revoke}>
                      Revoke
                    </button>
                  ) : null}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export const securityPage: ConsolePage = { Body: SecurityPage };
