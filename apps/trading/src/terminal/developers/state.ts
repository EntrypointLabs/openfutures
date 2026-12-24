import type {
  Approval,
  DevEnv,
  PageId,
  RestrictedKey,
  TeamMember,
  UserPolicies,
  WebhookEndpoint,
} from "@/data/developers";
import type { QuickstartLanguage } from "@/data/developersQuickstart";
import type { AppProps } from "@/terminal/types";

export type AuthMode = "in" | "up";

export const AUTH_STEPS = [
  "start",
  "ssofind",
  "sso",
  "claimed",
  "requested",
  "code",
  "mfa",
  "org",
  "you",
  "company",
  "secure",
  "recovery",
] as const;
export type AuthStep = (typeof AUTH_STEPS)[number];

export type SecondFactor = "passkey" | "totp" | "rec";

/** Which body the console's one sheet shows. */
export type SheetId =
  "key" | "keyShow" | "hook" | "invite" | "user" | "withdraw" | "agent" | "confirm";

/** What the confirm sheet asks, and the action (`kind`, on `id`) it runs when accepted. */
export interface ConfirmRequest {
  kind: string;
  id?: string;
  title: string;
  body: string;
  cta: string;
  danger: boolean;
  /** Ask for the app name to be typed even in the test environment. */
  always?: boolean;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: number;
  env: DevEnv;
}

export interface TableSort {
  /** Column key. */
  k: string;
  /** 1 ascending, -1 descending. */
  d: number;
}

export type FormDraft = Record<string, string | boolean | undefined>;

/**
 * The developer portal's part of terminal state: everything shared by the console, the auth
 * flow, Overview and API Keys. Other console pages declare the keys they own next to their
 * builder and read them with `ctx.stateOf<T>()`.
 */
export interface DevelopersState {
  now: number;
  /** Id of the one open dropdown, shared with the rest of the terminal. */
  ddOpen?: string | null;

  dvAuthed: boolean;
  dvEnv?: DevEnv;
  dvPage?: PageId;
  dvAppName?: string;
  dvOrgRole?: string;
  dvOrgMenu?: boolean;
  /** Names of organizations deleted in this session. */
  dvGone?: string[];
  dvSheet?: SheetId | null;
  /** Draft of the open sheet's form. */
  dvF?: FormDraft | null;
  dvConfirm?: ConfirmRequest | null;
  dvAudit?: AuditEntry[];
  /** Current page index per table id. */
  dvPg?: Record<string, number>;
  dvSort?: Record<string, TableSort>;

  dvKeys?: RestrictedKey[];
  dvHooks?: WebhookEndpoint[];
  dvTeam?: TeamMember[];
  dvAppr?: Approval[];
  dvPol?: UserPolicies;
  /** Last four characters of the secret key per environment, once rolled. */
  dvSk4?: Partial<Record<DevEnv, string>>;
  dvRevealSk?: boolean;
  dvFrozen?: Record<string, boolean>;
  dvTier?: Record<string, number>;
  dvTx?: { env: DevEnv }[];

  dvOvProd?: "all" | "perps" | "spot";
  dvOvHov?: number | null;
  dvOvDone?: boolean;
  dvLang?: QuickstartLanguage;
  dvQs?: "rest" | "ws";

  auMode: AuthMode;
  auStep: AuthStep;
  auEmail?: string;
  auSignedEmail?: string;
  /** Which action is in flight; empty when idle. */
  auBusy?: string;
  auErr?: string;
  auCode?: string;
  auTries?: number;
  auSentAt?: number;
  auTick?: number;
  auTerms?: boolean;
  auSsoOrg?: string;
  auIdp?: string;
  auMfa?: SecondFactor;
  auRec?: string;
  auTrust?: boolean;
  auJoined?: boolean;
  auDeclined?: boolean;
  auName?: string;
  auRole?: string;
  auCo?: string;
  auSlug?: string;
  auSlugEdited?: boolean;
  auProd?: "both" | "perps" | "spot";
  auJoin?: boolean;
  auSec?: "passkey" | "totp";
  auSaved?: boolean;
  auDoc?: "terms" | "privacy" | "status" | null;
  auStRange?: "7d" | "30d" | "90d";
}

export type StatePatch = Partial<DevelopersState> & Record<string, unknown>;

export function initialDevelopersState(
  props: AppProps,
): Pick<DevelopersState, "dvAuthed" | "auStep" | "auMode"> {
  return {
    dvAuthed: !!props.initialPlatformAuth,
    auStep: props.initialAuthStep || "start",
    auMode: props.initialAuthMode === "up" ? "up" : "in",
  };
}

/** True in a portal-only deployment, which has no trading terminal to fall back to. */
export function isPortalOnly(): boolean {
  return typeof window !== "undefined" && !!(window as { __UF_ONLY?: boolean }).__UF_ONLY;
}
