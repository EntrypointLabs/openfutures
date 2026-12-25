import type { ChangeEvent } from "react";
import { DAY_MS, hashString } from "@openfutures/core";
import { HOUR_MS, MINUTE_MS } from "@/data/developers";
import { countryFlag } from "@/data/developersFlags";
import type { CellColumn, DevContext } from "@/terminal/developers/context";
import type { StatePatch } from "@/terminal/developers/state";

type RuleId = "mfa" | "code" | "google" | "passkey";
type SignInRules = Record<RuleId, boolean>;
type SsoStatus = "off" | "testing" | "enforced";
type IdentityProvider = "okta" | "entra" | "google" | "saml";

interface SsoConfig {
  st: SsoStatus;
  idp: IdentityProvider;
  /** URL of the identity provider's SAML metadata. */
  meta: string;
}

interface SessionLimits {
  /** Minutes. */
  idle: number;
  /** Hours. */
  max: number;
}

interface Session {
  id: string;
  dev: string;
  loc: string;
  ip: string;
  last: number;
  cur?: boolean;
}

interface Domain {
  d: string;
  st: "verified" | "pending";
  /** DNS TXT record that proves ownership. */
  txt: string;
}

type EditableCard = "rules" | "sso" | "ses";
type SecurityDraft = Partial<SignInRules & SsoConfig & SessionLimits>;

interface SecurityState {
  dvSecEdit?: EditableCard | null;
  /** Draft of the card being edited. */
  dvSecD?: SecurityDraft | null;
  dvEdit?: string | null;
  dvPolEdit?: string | null;
  dvSecRules?: SignInRules;
  dvSso?: SsoConfig;
  dvSes?: SessionLimits;
  dvSessions?: Session[];
  dvDoms?: Domain[];
  dvDomAdd?: boolean;
  dvDomD?: string;
  /** Number of passkeys on the member's account. */
  dvPkN?: number;
  dvRecLeft?: number;
  dvSsoTest?: boolean;
}

const DEFAULT_RULES: SignInRules = { mfa: true, code: true, google: true, passkey: true };
const DEFAULT_SSO: SsoConfig = {
  st: "enforced",
  idp: "okta",
  meta: "https://halomarkets.okta.com/app/exk8f2qv1/sso/saml/metadata",
};
const DEFAULT_LIMITS: SessionLimits = { idle: 30, max: 12 };

const RULES: [id: RuleId, label: string][] = [
  ["mfa", "Require Two-Step Verification"],
  ["code", "Email Code"],
  ["google", "Google"],
  ["passkey", "Passkeys"],
];
const PROVIDERS: [id: IdentityProvider, label: string][] = [
  ["okta", "Okta"],
  ["entra", "Microsoft Entra ID"],
  ["google", "Google Workspace"],
  ["saml", "Other SAML 2.0"],
];
const SSO_STATUSES: SsoStatus[] = ["off", "testing", "enforced"];
const SSO_STATUS_LABELS: Record<SsoStatus, string> = {
  off: "Off",
  testing: "Testing",
  enforced: "Enforced",
};
const IDLE_MINUTES = [15, 30, 60, 240];
const MAX_HOURS = [8, 12, 24, 168];

const ACS_URL = "https://ultrafinance.xyz/sso/saml/acs/org_halo";
const ENTITY_ID = "urn:ultrafinance:org_halo";
const SSO_TEST_MS = 1400;

const SESSION_COLUMNS: CellColumn[] = [
  ["Device", "dev"],
  ["Location", "loc"],
  ["IP Address", "ip"],
  ["Last Active", "last", -1],
  ["Actions", null],
];
const DOMAIN_COLUMNS: CellColumn[] = [
  ["Domain", "d"],
  ["Status", "st"],
  ["TXT Record", "txt"],
  ["Actions", null],
];

const providerName = (id: string | undefined) =>
  (PROVIDERS.find((provider) => provider[0] === id) || PROVIDERS[0])[1];

function seedSessions(now: number): Session[] {
  return [
    {
      id: "s1",
      dev: "Chrome on macOS",
      loc: "Lagos, Nigeria",
      ip: "102.89.34.17",
      last: now,
      cur: true,
    },
    {
      id: "s2",
      dev: "Safari on iPhone",
      loc: "Lagos, Nigeria",
      ip: "102.89.40.6",
      last: now - 3 * HOUR_MS,
    },
    {
      id: "s3",
      dev: "Firefox on Windows",
      loc: "London, United Kingdom",
      ip: "81.2.69.142",
      last: now - 2 * DAY_MS,
    },
  ];
}

const SEED_DOMAINS: Domain[] = [
  { d: "halomarkets.app", st: "verified", txt: "openfutures-verify=7c1f9a2e4b" },
  { d: "halo.markets", st: "pending", txt: "openfutures-verify=d03b6e815a" },
];

function lastActive(timestamp: number): string {
  const minutes = Math.round((Date.now() - timestamp) / MINUTE_MS);
  if (minutes < 2) {
    return "Now";
  }
  if (minutes < 60) {
    return minutes + "m ago";
  }
  return minutes < 1440 ? Math.round(minutes / 60) + "h ago" : Math.round(minutes / 1440) + "d ago";
}

/**
 * Security: the member's own sign-in methods, the organization's sign-in rules, single sign-on,
 * verified domains, session limits and the member's active sessions.
 */
export function buildSecurityPage(ctx: DevContext) {
  const state = ctx.stateOf<SecurityState>();
  const latest = () => ctx.latestOf<SecurityState>();
  const editing = state.dvSecEdit || null;
  const anyEditorOpen = !!editing || !!state.dvEdit || !!state.dvPolEdit;

  const rules = state.dvSecRules || DEFAULT_RULES;
  const sso = state.dvSso || DEFAULT_SSO;
  const limits = state.dvSes || DEFAULT_LIMITS;
  const draft: SecurityDraft = state.dvSecD || {};
  const patchDraft = (change: SecurityDraft) =>
    ctx.setState({ dvSecD: { ...(latest().dvSecD || {}), ...change } });

  const shownRules: SecurityDraft = editing === "rules" ? draft : rules;
  const shownSso: SecurityDraft = editing === "sso" ? draft : sso;
  const shownLimits: SecurityDraft = editing === "ses" ? draft : limits;

  const draftMeta = String(draft.meta || "").trim();
  const rulesDirty = editing === "rules" && RULES.some(([id]) => !!draft[id] !== !!rules[id]);
  const ssoDirty =
    editing === "sso" &&
    (draft.st !== sso.st || draft.idp !== sso.idp || draftMeta !== sso.meta) &&
    /^https:\/\/\S+$/.test(draftMeta);
  const limitsDirty =
    editing === "ses" && (draft.idle !== limits.idle || draft.max !== limits.max);

  const closeEditor: StatePatch = { dvSecEdit: null, dvSecD: null };
  const editor = (id: EditableCard, saved: object, dirty: boolean, save: () => void) => {
    const on = editing === id;
    return {
      on,
      view: !on,
      dis: anyEditorOpen && !on,
      cls: "dv-card" + (on ? " is-editing" : ""),
      saveDis: !dirty,
      edit: () =>
        ctx.setState({
          dvSecEdit: id,
          dvSecD: JSON.parse(JSON.stringify(saved)),
          dvEdit: null,
          dvPolEdit: null,
          ddOpen: null,
        }),
      save: () => {
        if (dirty) {
          save();
        }
      },
    };
  };

  const sessions = state.dvSessions || seedSessions(Date.now());
  const domains = state.dvDoms || SEED_DOMAINS;
  const newDomain = String(state.dvDomD || "")
    .trim()
    .toLowerCase();
  const newDomainBlocked =
    !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(newDomain) ||
    domains.some((domain) => domain.d === newDomain);
  const passkeys = state.dvPkN || 1;

  const sessionRows = sessions.map((session) => ({
    dev: session.dev,
    cur: !!session.cur,
    loc: session.loc,
    ip: session.ip,
    last: lastActive(session.last),
    canRevoke: !session.cur,
    flag: countryFlag(session.loc.split(", ").pop() || ""),
    revoke: () =>
      ctx.update(
        { dvSessions: sessions.filter((candidate) => candidate.id !== session.id) },
        "Revoked Session",
        session.dev,
        session.dev + " signed out.",
      ),
  }));

  const domainRows = domains.map((domain, index) => {
    const pending = domain.st === "pending";
    return {
      d: domain.d,
      st: pending ? "Pending" : "Verified",
      stCls: "dv-st" + (pending ? "" : " active"),
      txt: domain.txt,
      copy: ctx.copy(domain.txt, "TXT record copied"),
      pending,
      canRemove: index > 0,
      verify: () =>
        ctx.update(
          {
            dvDoms: domains.map((candidate) =>
              candidate.d === domain.d ? { ...candidate, st: "verified" } : candidate,
            ),
          },
          "Verified Domain",
          domain.d,
          domain.d + " verified.",
        ),
      remove: () =>
        ctx.update(
          { dvDoms: domains.filter((candidate) => candidate.d !== domain.d) },
          "Removed Domain",
          domain.d,
          domain.d + " removed.",
        ),
    };
  });

  return {
    sec: {
      cancel: () => ctx.setState({ ...closeEditor, ddOpen: null }),
      e: {
        rules: editor("rules", rules, rulesDirty, () =>
          ctx.update(
            { dvSecRules: { ...draft }, ...closeEditor },
            "Updated Sign-In Rules",
            ctx.appName,
            "Sign-in rules saved. They apply at each member's next log in.",
          ),
        ),
        sso: editor("sso", sso, ssoDirty, () =>
          ctx.update(
            {
              dvSso: { st: draft.st, idp: draft.idp, meta: draftMeta },
              ...closeEditor,
              ddOpen: null,
            },
            "Updated Single Sign-On",
            providerName(draft.idp),
            "Single sign-on saved.",
          ),
        ),
        ses: editor("ses", limits, limitsDirty, () =>
          ctx.update(
            { dvSes: { idle: draft.idle, max: draft.max }, ...closeEditor, ddOpen: null },
            "Updated Session Limits",
            ctx.appName,
            "Session limits saved.",
          ),
        ),
      },

      pkTxt: passkeys === 1 ? "1 passkey, MacBook Pro" : passkeys + " passkeys",
      addPk: () => {
        ctx.setState({ dvPkN: (latest().dvPkN || 1) + 1 });
        ctx.showToast("Passkey added.");
      },
      totpTxt: "Added Oct 2",
      totpSt: "On",
      totpCls: "dv-st active",
      recTxt: (state.dvRecLeft != null ? state.dvRecLeft : 8) + " of 10 left",
      regen: () =>
        ctx.update(
          { dvRecLeft: 10 },
          "Regenerated Recovery Codes",
          ctx.me,
          "New recovery codes made. Your old codes stop working now.",
        ),

      rules: RULES.map(([id, label]) => {
        const on = !!shownRules[id];
        const lastMethodLeft =
          editing === "rules" &&
          id !== "mfa" &&
          on &&
          RULES.filter(([other]) => other !== "mfa" && !!draft[other]).length === 1;
        return {
          label,
          txt: on ? "On" : "Off",
          txtCls: "dv-val" + (on ? "" : " dv-muted"),
          sw: ctx.switchState(on),
          /** The one sign-in method still on cannot be switched off. */
          fixed: lastMethodLeft,
          toggle: () => patchDraft({ [id]: !draft[id] }),
        };
      }),

      ssoTxt: SSO_STATUS_LABELS[sso.st],
      ssoCls: "dv-st" + (sso.st === "enforced" ? " active" : ""),
      ssoSeg: SSO_STATUSES.map((status) => {
        const selected = shownSso.st === status;
        return {
          label: SSO_STATUS_LABELS[status],
          cls: selected ? "is-on" : "",
          pressed: selected ? ("true" as const) : ("false" as const),
          pick: () => patchDraft({ st: status }),
        };
      }),
      idp: providerName(sso.idp),
      idpDD: ctx.dropdown(
        "dv-sec-idp",
        "Identity Provider",
        PROVIDERS.map(([id, label]) => ({ v: id, label })),
        shownSso.idp || "",
        (idp) => patchDraft({ idp }),
      ),
      meta: sso.meta,
      metaD: shownSso.meta || "",
      onMeta: (event: ChangeEvent<HTMLInputElement>) => patchDraft({ meta: event.target.value }),
      acs: ACS_URL,
      ent: ENTITY_ID,
      copyAcs: ctx.copy(ACS_URL, "ACS URL copied"),
      copyEnt: ctx.copy(ENTITY_ID, "Entity ID Copied"),
      testing: !!state.dvSsoTest,
      testSso: () => {
        if (latest().dvSsoTest) {
          return;
        }
        ctx.setState({ dvSsoTest: true });
        setTimeout(() => {
          ctx.setState({ dvSsoTest: false });
          ctx.showToast(
            "Connected to " +
              providerName((latest().dvSso || DEFAULT_SSO).idp) +
              ". Test sign-in worked.",
          );
        }, SSO_TEST_MS);
      },

      domView: !state.dvDomAdd,
      domAdding: !!state.dvDomAdd,
      domD: state.dvDomD || "",
      addDom: () => ctx.setState({ dvDomAdd: true, dvDomD: "" }),
      cancelDom: () => ctx.setState({ dvDomAdd: false, dvDomD: "" }),
      onDom: (event: ChangeEvent<HTMLInputElement>) =>
        ctx.setState({ dvDomD: event.target.value }),
      domDis: newDomainBlocked,
      saveDom: () => {
        if (newDomainBlocked) {
          return;
        }
        const record =
          "openfutures-verify=" +
          hashString(newDomain + "v")
            .toString(16)
            .slice(0, 10);
        ctx.update(
          {
            dvDoms: [...domains, { d: newDomain, st: "pending", txt: record }],
            dvDomAdd: false,
            dvDomD: "",
          },
          "Added Domain",
          newDomain,
          "Domain added. Add the TXT record at your DNS provider, then verify.",
        );
      },
      doms: ctx.sortCells("dom", domainRows, DOMAIN_COLUMNS),

      idle: String(limits.idle),
      max: String(limits.max),
      idleDD: ctx.dropdown(
        "dv-sec-idle",
        "Idle Timeout",
        IDLE_MINUTES.map((minutes) => ({ v: String(minutes), label: String(minutes) })),
        String(shownLimits.idle),
        (minutes) => patchDraft({ idle: Number(minutes) }),
      ),
      maxDD: ctx.dropdown(
        "dv-sec-max",
        "Maximum Session",
        MAX_HOURS.map((hours) => ({ v: String(hours), label: String(hours) })),
        String(shownLimits.max),
        (hours) => patchDraft({ max: Number(hours) }),
      ),
      noOthers: sessions.length < 2,
      revokeAll: () =>
        ctx.update(
          { dvSessions: sessions.filter((session) => session.cur) },
          "Signed Out Other Sessions",
          ctx.me,
          "Signed out of every other device.",
        ),
      ses: ctx.sortCells("ses", sessionRows, SESSION_COLUMNS),
    },
  };
}
