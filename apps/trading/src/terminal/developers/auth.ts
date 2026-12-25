import type { ChangeEvent, KeyboardEvent } from "react";
import { hashString, seededRandom } from "@openfutures/core";
import googleLogo from "@/assets/logos/google.svg?inline";
import { LOGOS } from "@/assets/logos";
import { orgLogo } from "@/data/developersOrgs";
import { buildAuthDocs } from "@/terminal/developers/authDocs";
import type { DevContext } from "@/terminal/developers/context";
import type {
  AuthStep,
  DevelopersState,
  SecondFactor,
  StatePatch,
} from "@/terminal/developers/state";

type InputEvent = ChangeEvent<HTMLInputElement>;
type KeyEvent = KeyboardEvent<HTMLInputElement>;

interface Organization {
  id: string;
  name: string;
  role: string;
  sso?: boolean;
  idp?: string;
}

/** Domains whose organization already signs in through an identity provider. */
const SSO_DOMAINS: Record<string, { org: string; idp: string }> = {
  "halomarkets.app": { org: "Halo Markets", idp: "Okta" },
};

const PERSONAL_DOMAINS = [
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "icloud.com",
  "me.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
];

const DEFAULT_EMAIL = "kai@halomarkets.app";
const MAX_CODE_TRIES = 5;
const RESEND_SECONDS = 30;
const ROLES = ["Engineering", "Operations", "Compliance", "Finance", "Founder"];
const PRODUCTS: [id: NonNullable<DevelopersState["auProd"]>, label: string][] = [
  ["both", "Perps and Spot"],
  ["perps", "Perps"],
  ["spot", "Spot"],
];
const SECOND_FACTORS: Record<SecondFactor, string> = {
  passkey: "Use Your Passkey Instead",
  totp: "Use Your Authenticator App",
  rec: "Use a Recovery Code",
};

/** Organizations the signed-in person belongs to, before any they created or deleted here. */
export function memberOrganizations(state: DevelopersState): Organization[] {
  const organizations: Organization[] = [
    { id: "halo", name: "Halo Markets", role: "Owner", sso: true, idp: "Okta" },
    { id: "sandbox", name: "Sandbox Labs", role: "Developer", sso: false },
  ];
  if (state.auJoined) {
    organizations.push({ id: "ledger", name: "Ledgerline", role: "Developer", sso: false });
  }
  return organizations;
}

function slugify(text: string): string {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
}

/** Authenticator setup key: 16 base32 characters in groups of four. */
function totpSecret(email: string): string {
  const rng = seededRandom(hashString("of-totp" + (email || DEFAULT_EMAIL)));
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let secret = "";
  for (let index = 0; index < 16; index++) {
    secret += alphabet.charAt(Math.floor(rng() * 32)) + (index % 4 === 3 && index < 15 ? " " : "");
  }
  return secret;
}

/** Path of a 25x25 QR-like matrix: three finder patterns, timing lines and seeded data modules. */
function qrPath(secret: string): string {
  const size = 25;
  const rng = seededRandom(hashString("qr" + secret));
  const finderModule = (x: number, y: number): 0 | 1 | -1 => {
    const corners = [
      [0, 0],
      [size - 7, 0],
      [0, size - 7],
    ];
    for (const [cornerX, cornerY] of corners) {
      const dx = x - cornerX;
      const dy = y - cornerY;
      if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
        if (dx < 0 || dy < 0 || dx > 6 || dy > 6) {
          return 0;
        }
        return dx === 0 ||
          dy === 0 ||
          dx === 6 ||
          dy === 6 ||
          (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
          ? 1
          : 0;
      }
    }
    return -1;
  };
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const finder = finderModule(x, y);
      const filled =
        finder === -1 ? (x === 6 || y === 6 ? (x + y) % 2 === 0 : rng() > 0.52) : finder === 1;
      if (filled) {
        path += "M" + x + " " + y + "h1v1h-1z";
      }
    }
  }
  return path;
}

function recoveryCodes(email: string): { c: string }[] {
  const rng = seededRandom(hashString("of-rec" + (email || "kai")));
  const alphabet = "0123456789abcdefghjkmnpqrstvwxyz";
  const codes: { c: string }[] = [];
  for (let index = 0; index < 10; index++) {
    let code = "";
    for (let position = 0; position < 8; position++) {
      code += alphabet.charAt(Math.floor(rng() * 32));
      if (position === 3) {
        code += "-";
      }
    }
    codes.push({ c: code });
  }
  return codes;
}

/** The signed-out experience: log in, sign up and every step between them and the console. */
export function buildAuth(ctx: DevContext) {
  const { terminal, state, latest, showToast } = ctx;
  const mode = state.auMode === "up" ? "up" : "in";
  const step: AuthStep = state.auStep || "start";
  const emailInput = String(state.auEmail || "");
  const email = emailInput.trim().toLowerCase();
  const domain = email.split("@")[1] || "";
  const emailValid = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email);
  const ssoOrg = SSO_DOMAINS[domain] || null;
  const isPersonalEmail = emailValid && PERSONAL_DOMAINS.indexOf(domain) >= 0;
  const busy = state.auBusy || "";
  const error = state.auErr || "";
  const code = String(state.auCode || "");
  const lockedOut = (state.auTries || 0) >= MAX_CODE_TRIES;

  const set = (patch: StatePatch) => ctx.setState({ auErr: "", ...patch });

  /** Shows `action` as in flight, then applies `next` after `delay` ms. */
  const after = (action: string, delay: number, next: StatePatch | (() => StatePatch)) => {
    ctx.setState({ auBusy: action, auErr: "" });
    clearTimeout(terminal._auT);
    terminal._auT = setTimeout(() => {
      ctx.setState({ auBusy: "", ...(typeof next === "function" ? next() : next) });
    }, delay);
  };

  const signedIn = (organization: string | undefined, role?: string): StatePatch => ({
    dvAuthed: true,
    auStep: "start",
    auBusy: "",
    auCode: "",
    auErr: "",
    auTries: 0,
    auMfa: "passkey",
    auRec: "",
    dvOrgRole: role || "Owner",
    auSignedEmail: emailValid ? email : latest().auSignedEmail || DEFAULT_EMAIL,
    dvAppName: organization || latest().dvAppName,
    dvPage: "overview",
    dvEnv: "test",
    dvSessions: null,
  });

  const toStart = () => {
    clearTimeout(terminal._auT);
    set({ auStep: "start", auBusy: "", auCode: "", auTries: 0, auRec: "" });
  };

  const startSso = (organization: string | undefined, idp: string | undefined, role?: string) => {
    set({ auStep: "sso", auSsoOrg: organization, auIdp: idp });
    after("sso", 1700, () => signedIn(organization, role || "Owner"));
  };

  const submitEmail = () => {
    if (busy) {
      return;
    }
    if (!emailValid) {
      set({ auErr: "Enter a valid work email." });
      return;
    }
    if (mode === "up" && !state.auTerms) {
      set({ auErr: "Agree to the Terms of Service and Privacy Policy to continue." });
      return;
    }
    if (ssoOrg) {
      if (mode === "up") {
        set({ auStep: "claimed", auSsoOrg: ssoOrg.org, auIdp: ssoOrg.idp });
        return;
      }
      startSso(ssoOrg.org, ssoOrg.idp);
      return;
    }
    after("email", 700, { auStep: "code", auCode: "", auTries: 0, auSentAt: Date.now() });
  };

  const submitSso = () => {
    if (busy) {
      return;
    }
    if (!emailValid) {
      set({ auErr: "Enter a valid work email." });
      return;
    }
    if (!ssoOrg) {
      set({
        auErr: "No single sign-on is set up for " + domain + ". Go back and continue with email.",
      });
      return;
    }
    startSso(ssoOrg.org, ssoOrg.idp);
  };

  const afterCode = (): StatePatch => {
    const current = latest().auStep;
    if (current === "code") {
      return mode === "up"
        ? { auStep: "you", auCode: "" }
        : { auStep: "mfa", auMfa: "passkey", auCode: "" };
    }
    if (current === "mfa") {
      return { auStep: "org", auCode: "" };
    }
    if (current === "secure") {
      return { auStep: "recovery", auCode: "" };
    }
    return {};
  };

  const checkCode = (entered: string) => {
    if (entered === "000000") {
      const tries = (latest().auTries || 0) + 1;
      const left = MAX_CODE_TRIES - tries;
      ctx.setState({
        auTries: tries,
        auCode: "",
        auErr:
          tries >= MAX_CODE_TRIES
            ? "Too many tries. Wait 15 minutes, then ask for a new code."
            : "That code did not match. " + left + (left === 1 ? " try" : " tries") + " left.",
      });
      return;
    }
    after("code", 450, afterCode);
  };

  const otp = {
    val: code,
    on: (event: InputEvent) => {
      if (lockedOut || busy) {
        return;
      }
      const digits = String(event.target.value || "")
        .replace(/\D/g, "")
        .slice(0, 6);
      ctx.setState({ auCode: digits, auErr: "" });
      if (digits.length === 6) {
        setTimeout(() => checkCode(digits), 160);
      }
    },
    dis: lockedOut || busy === "code",
    cls: "au-otp" + (error ? " is-bad" : "") + (busy === "code" ? " is-busy" : ""),
    cells: [0, 1, 2, 3, 4, 5].map((index) => ({
      d: code.charAt(index),
      cls:
        "au-otp-c" +
        (code.charAt(index) ? " is-f" : "") +
        (index === Math.min(code.length, 5) ? " is-cur" : ""),
    })),
  };

  const resendWait = Math.max(
    0,
    RESEND_SECONDS - Math.floor((Date.now() - (state.auSentAt || 0)) / 1000),
  );
  if (resendWait > 0 && step === "code") {
    clearTimeout(terminal._auTick);
    terminal._auTick = setTimeout(() => {
      if (latest().auStep === "code") {
        ctx.setState({ auTick: Date.now() });
      }
    }, 1000);
  }

  const secret = totpSecret(email);
  const codes = recoveryCodes(email);
  const organizations = memberOrganizations(state);

  const roleDD = ctx.dropdown(
    "auRole",
    "Your Role",
    ROLES.map((role) => ({ v: role, label: role })),
    state.auRole || "",
    (role) => set({ auRole: role }),
  );
  if (!state.auRole) {
    roleDD.cur = "Select Your Role";
    roleDD.btnCls += " is-ph";
  }

  const company = state.auCo || "";
  const slug = state.auSlugEdited ? state.auSlug || "" : slugify(company);
  const secureWith = state.auSec === "totp" ? "totp" : "passkey";
  const secondFactor: SecondFactor = state.auMfa || "passkey";
  const venueLogo = (id: string) => ctx.venue(id).logo;

  const submitRec = () => {
    const entered = String(latest().auRec || "").replace(/[^a-z0-9]/gi, "");
    if (entered.length >= 8 && !busy) {
      after("rec", 500, { auStep: "org", auRec: "" });
    }
  };
  const submitYou = () => {
    if (!busy && String(latest().auName || "").trim() && latest().auRole) {
      after("you", 400, { auStep: "company" });
    }
  };

  return {
    step,
    isStart: step === "start",
    isSsoFind: step === "ssofind",
    isSso: step === "sso",
    isClaimed: step === "claimed",
    isRequested: step === "requested",
    isCode: step === "code",
    isMfa: step === "mfa",
    isOrg: step === "org",
    isYou: step === "you",
    isCompany: step === "company",
    isSecure: step === "secure",
    isRecovery: step === "recovery",
    isIn: mode === "in",
    isUp: mode === "up",
    title:
      step === "start" ? (mode === "up" ? "Create Your Account" : "Log In to Your Account") : "",
    inCls: "dv-env-o" + (mode === "in" ? " is-on" : ""),
    upCls: "dv-env-o" + (mode === "up" ? " is-on" : ""),
    inStr: mode === "in" ? ("true" as const) : ("false" as const),
    upStr: mode === "up" ? ("true" as const) : ("false" as const),
    toIn: () => set({ auMode: "in" }),
    toUp: () => set({ auMode: "up" }),

    email: emailInput,
    dom: domain,
    emailCls: "au-in" + (error && (step === "start" || step === "ssofind") ? " is-bad" : ""),
    onEmail: (event: InputEvent) => ctx.setState({ auEmail: event.target.value, auErr: "" }),
    enter: (event: KeyEvent) => {
      if (event.key === "Enter") {
        submitEmail();
      }
    },
    enterSso: (event: KeyEvent) => {
      if (event.key === "Enter") {
        submitSso();
      }
    },
    personal: isPersonalEmail && mode === "up" && step === "start" && !error,
    hasErr: !!error,
    err: error,
    terms: !!state.auTerms,
    toggleTerms: () => set({ auTerms: !latest().auTerms }),
    submit: submitEmail,
    ctaDis: !!busy,
    ctaBusy: busy === "email" || busy === "you" || busy === "co" || busy === "fin",

    google: () => {
      if (busy) {
        return;
      }
      after("google", 1100, () => {
        const account = emailValid && !ssoOrg ? email : "kai@sandboxlabs.dev";
        return mode === "up"
          ? { auStep: "you", auEmail: account }
          : { auStep: "mfa", auMfa: "passkey", auEmail: account };
      });
    },
    gBusy: busy === "google",
    gIdle: busy !== "google",
    gLogo: googleLogo,
    toSso: () => set({ auStep: "ssofind" }),
    submitSso,
    toStart,
    passkey: () => {
      if (!busy) {
        after("passkey", 1200, { auStep: "org", auEmail: emailValid ? emailInput : DEFAULT_EMAIL });
      }
    },
    pkBusy: busy === "passkey",
    pkIdle: busy !== "passkey",

    ssoOrg: state.auSsoOrg || (ssoOrg ? ssoOrg.org : ""),
    idp: state.auIdp || (ssoOrg ? ssoOrg.idp : ""),
    cancelSso: () => {
      clearTimeout(terminal._auT);
      set({ auStep: "start", auBusy: "" });
    },
    claimSso: () => {
      const target = SSO_DOMAINS[domain] || { org: state.auSsoOrg, idp: state.auIdp };
      set({ auMode: "in" });
      startSso(target.org, target.idp, "Developer");
    },
    request: () => set({ auStep: "requested" }),

    otp,
    canResend: resendWait === 0 && !lockedOut,
    waitResend: resendWait > 0,
    resendIn: "0:" + (resendWait < 10 ? "0" : "") + resendWait,
    resend: () => {
      set({ auSentAt: Date.now(), auCode: "", auTries: 0 });
      showToast("New code sent to " + email + ".");
    },

    mPass: secondFactor === "passkey",
    mTotp: secondFactor === "totp",
    mRec: secondFactor === "rec",
    usePasskey: () => {
      if (!busy) {
        after("passkey", 1200, { auStep: "org" });
      }
    },
    mOthers: (Object.keys(SECOND_FACTORS) as SecondFactor[])
      .filter((factor) => factor !== secondFactor)
      .map((factor) => ({
        label: SECOND_FACTORS[factor],
        pick: () => set({ auMfa: factor, auCode: "", auTries: 0 }),
      })),
    rec: state.auRec || "",
    onRec: (event: InputEvent) => ctx.setState({ auRec: event.target.value, auErr: "" }),
    recDis: !!busy || String(state.auRec || "").replace(/[^a-z0-9]/gi, "").length < 8,
    submitRec,
    enterRec: (event: KeyEvent) => {
      if (event.key === "Enter") {
        submitRec();
      }
    },
    trust: state.auTrust !== false,
    toggleTrust: () => ctx.setState({ auTrust: latest().auTrust === false }),

    orgs: organizations.map((organization) => {
      const isBusy = busy === "org-" + organization.id;
      return {
        name: organization.name,
        logo: orgLogo(organization.name),
        role: organization.role + (organization.sso ? ", signs in with " + organization.idp : ""),
        busy: isBusy,
        idle: !isBusy,
        pick: () => {
          if (busy) {
            return;
          }
          if (organization.sso) {
            startSso(organization.name, organization.idp, organization.role);
            return;
          }
          after("org-" + organization.id, 600, () =>
            signedIn(organization.name, organization.role),
          );
        },
      };
    }),
    newOrg: () => set({ auStep: "company", auCo: "", auSlug: "", auSlugEdited: false }),
    hasInv: !state.auJoined && !state.auDeclined,
    inv: {
      org: "Ledgerline",
      logo: orgLogo("Ledgerline"),
      line: "ana@ledgerline.io invited you as Developer. Expires in 6 days.",
      accept: () => {
        set({ auJoined: true });
        showToast("You joined Ledgerline as Developer.");
      },
      decline: () => set({ auDeclined: true }),
    },

    name: state.auName || "",
    onName: (event: InputEvent) => ctx.setState({ auName: event.target.value, auErr: "" }),
    roleDD,
    youDis: !!busy || !String(state.auName || "").trim() || !state.auRole,
    submitYou,
    enterYou: (event: KeyEvent) => {
      if (event.key === "Enter") {
        submitYou();
      }
    },

    co: company,
    slug,
    onCo: (event: InputEvent) => ctx.setState({ auCo: event.target.value, auErr: "" }),
    onSlug: (event: InputEvent) =>
      ctx.setState({ auSlug: slugify(event.target.value), auSlugEdited: true }),
    prods: PRODUCTS.map(([id, label]) => {
      const selected = (state.auProd || "both") === id;
      return {
        label,
        on: selected ? ("true" as const) : ("false" as const),
        cls: "au-chip" + (selected ? " is-on" : ""),
        pick: () => set({ auProd: id }),
      };
    }),
    showJoin: !isPersonalEmail && !!domain,
    join: ctx.switchState(state.auJoin !== false),
    toggleJoin: () => ctx.setState({ auJoin: latest().auJoin === false }),
    coDis: !!busy || !company.trim() || slug.length < 3,
    coBack: true,
    backCompany: () => set({ auStep: mode === "up" ? "you" : "org" }),
    submitCo: () => {
      if (busy || !company.trim() || slug.length < 3) {
        return;
      }
      if (mode === "up") {
        after("co", 400, { auStep: "secure" });
      } else {
        after("co", 600, () => signedIn(company.trim(), "Owner"));
      }
    },

    secOpts: (
      [
        ["passkey", "Passkey", true],
        ["totp", "Authenticator App", false],
      ] as const
    ).map(([id, label, recommended]) => {
      const selected = secureWith === id;
      return {
        label,
        rec: recommended,
        on: selected ? ("true" as const) : ("false" as const),
        cls: "au-opt" + (selected ? " is-on" : ""),
        pick: () => set({ auSec: id, auCode: "", auTries: 0 }),
      };
    }),
    secPass: secureWith === "passkey",
    secTotp: secureWith === "totp",
    addPasskey: () => {
      if (!busy) {
        after("passkey", 1300, { auStep: "recovery" });
      }
    },
    backSecure: () => set({ auStep: "company", auCode: "" }),
    qr: qrPath(secret),
    secret,
    copySecret: ctx.copy(secret.replace(/ /g, ""), "Key Copied"),

    codes,
    copyCodes: ctx.copy(codes.map((entry) => entry.c).join("\n"), "Recovery Codes Copied"),
    dlCodes: () => {
      try {
        const file = new Blob(
          [
            "UltraFinance recovery codes for " +
              email +
              "\n\n" +
              codes.map((entry) => entry.c).join("\n") +
              "\n",
          ],
          { type: "text/plain" },
        );
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = "openfutures-recovery-codes.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch {
        // downloads can be blocked; the toast below still tells the user what was attempted
      }
      showToast("Recovery codes downloaded.");
    },
    saved: !!state.auSaved,
    toggleSaved: () => ctx.setState({ auSaved: !latest().auSaved }),
    finDis: !state.auSaved || !!busy,
    finish: () => {
      if (!latest().auSaved || busy) {
        return;
      }
      const organization = String(latest().auCo || "").trim() || "Your Organization";
      after("fin", 600, () => ({ ...signedIn(organization, "Owner"), auSaved: false }));
      setTimeout(() => showToast("Welcome to UltraFinance. You are in Test mode."), 700);
    },

    venueLogos: ctx.allVenues.map((venue) => ({ src: venue.logo, name: venue.name })),
    usdcLogo: LOGOS.usdc,
    solLogo: LOGOS.sol,
    vBars: (
      [
        ["hyperliquid", "86,412.50", 100, true],
        ["binance", "86,418.00", 76, false],
        ["bybit", "86,421.50", 54, false],
      ] as const
    ).map(([venue, px, width, best]) => ({
      logo: venueLogo(venue),
      px,
      w: width,
      cls: best ? "best" : "",
    })),
    sBars: (
      [
        ["jupiter", "72%", 72, true],
        ["uniswap", "28%", 28, false],
      ] as const
    ).map(([venue, px, width, best]) => ({
      logo: ctx.spotVenues.find((spotVenue) => spotVenue.id === venue)?.logo || "",
      px,
      w: width,
      cls: best ? "best" : "",
    })),
    mkRows: [
      ["nvda", "NVDA", "186.40", "+1.84%"],
      ["btc", "BTC-PERP", "86,412.50", "+0.62%"],
      ["sol", "SOL/USDC", "184.27", "+3.10%"],
      ["eurusd", "EURUSD", "1.0842", "-0.19%"],
      ["xau", "XAU", "2,418.90", "-0.21%"],
      ["tsla", "TSLA", "291.65", "+0.74%"],
      ["eth", "ETH-PERP", "3,104.80", "+1.12%"],
    ].map(([logo, sym, px, ch], index) => ({
      logo: LOGOS[logo],
      sym,
      px,
      ch,
      cls: "au-mk" + (index === 2 ? " au-hl h1" : ""),
    })),
    meshAlt:
      "Three products built on UltraFinance, a markets list, a perps ticket and a spot swap, sitting on the platform and the venues it connects.",

    ...buildAuthDocs(ctx),
  };
}

export type AuthViewModel = ReturnType<typeof buildAuth>;
