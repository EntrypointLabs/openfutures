import { DAY_MS, hashString } from "@openfutures/core";
import type { KeyAccess, RestrictedKey } from "@/data/developers";
import { faceAvatar } from "@/lib/faceAvatar";
import type { DevContext } from "@/terminal/developers/context";
import { formatDay } from "@/terminal/developers/format";

const RESOURCES: [id: string, label: string][] = [
  ["markets", "Markets"],
  ["orders", "Orders"],
  ["users", "Users"],
  ["wallets", "Wallets"],
  ["treasury", "Treasury"],
  ["webhooks", "Webhooks"],
];

const ACCESS_LEVELS: [id: KeyAccess, label: string][] = [
  ["none", "None"],
  ["read", "Read"],
  ["write", "Write"],
];

const EXPIRY_CHOICES = [
  { v: "never", label: "Never" },
  { v: "30", label: "In 30 Days" },
  { v: "90", label: "In 90 Days" },
  { v: "365", label: "In 1 Year" },
];

function describeScopes(scopes: RestrictedKey["scopes"]): string[] {
  const granted = RESOURCES.filter(([id]) => scopes[id] && scopes[id] !== "none").map(
    ([id, label]) => label + " " + scopes[id],
  );
  return granted.length ? granted : ["No Access"];
}

/** API Keys: the standard key pair, restricted keys, and the sheets that create and reveal one. */
export function buildKeysPage(ctx: DevContext) {
  const { state, latest, env, isLive } = ctx;
  const storedKeys = () => latest().dvKeys || ctx.seeds.keys;

  ctx.onConfirm("revoke", (request, closing) => {
    const key = storedKeys().find((candidate) => candidate.id === request.id);
    ctx.update(
      { ...closing, dvKeys: storedKeys().filter((candidate) => candidate.id !== request.id) },
      "Revoked Key",
      key ? key.name : request.id,
      "Key revoked.",
    );
  });
  ctx.onConfirm("roll", (request, closing) => {
    const key = storedKeys().find((candidate) => candidate.id === request.id);
    const last4 = hashString(String(request.id) + Date.now())
      .toString(16)
      .slice(-4);
    ctx.update(
      {
        ...closing,
        dvKeys: storedKeys().map((candidate) =>
          candidate.id === request.id ? { ...candidate, last4, created: Date.now() } : candidate,
        ),
        dvSheet: "keyShow",
        dvF: {
          full: "rk_" + env + "_51Hq" + hashString("r" + Date.now()).toString(36) + last4,
          name: key ? key.name : "Key",
        },
      },
      "Rolled Key",
      key ? key.name : request.id,
    );
  });
  ctx.onConfirm("rollSk", (_request, closing) => {
    const last4 = hashString("sk" + Date.now())
      .toString(16)
      .slice(-4);
    ctx.update(
      { ...closing, dvSk4: { ...(latest().dvSk4 || {}), [env]: last4 }, dvRevealSk: false },
      "Rolled Secret Key",
      env,
      "Secret key rolled. The old one works for 24 more hours.",
    );
  });

  const rowsAll = ctx.keys
    .filter((key) => key.env === env)
    .map((key) => {
      const scopes = describeScopes(key.scopes);
      return {
        name: key.name,
        key: "rk_" + key.env + "_••••" + key.last4,
        createdAt: key.created,
        usedAt: key.used,
        scopeCount: scopes.length,
        scope1: scopes.slice(0, 2).join(", "),
        scopeMore: scopes.length > 2 ? "+" + (scopes.length - 2) : "",
        hasMore: scopes.length > 2,
        scopeAll: scopes.join(", "),
        by: key.by,
        av: faceAvatar(key.by),
        created: formatDay(key.created),
        used: ctx.ago(key.used),
        exp: key.exp,
        ips: key.ips || "Any IP",
        roll: ctx.askConfirm({
          kind: "roll",
          id: key.id,
          title: "Roll " + key.name + "?",
          body: "A new key replaces this one. The old key keeps working for 24 hours.",
          cta: "Roll Key",
          danger: false,
        }),
        revoke: ctx.askConfirm({
          kind: "revoke",
          id: key.id,
          title: "Revoke " + key.name + "?",
          body: "Requests with this key start failing right away. This cannot be undone.",
          cta: "Revoke Key",
          danger: true,
        }),
      };
    });
  type KeyRow = (typeof rowsAll)[number];

  const table = ctx.sortValues<KeyRow>("ky", rowsAll, [
    ["Name", "name", (row) => row.name],
    ["Key", "key", (row) => row.key],
    ["Permissions", "scopes", (row) => row.scopeCount, -1],
    ["Created By", "by", (row) => row.by],
    ["Last Used", "used", (row) => row.usedAt, -1],
    ["Expires", "exp", (row) => row.exp],
    ["Actions", "acts", null],
  ]);
  const pager = ctx.paginate("ky", table.rows, 8);

  const ky = {
    pk: ctx.publishableKey,
    copyPk: ctx.copy(ctx.publishableKey, "Publishable Key Copied"),
    sk: state.dvRevealSk && !isLive ? ctx.secretKey : ctx.maskedSecretKey,
    canReveal: !isLive,
    revealLbl: state.dvRevealSk ? "Hide" : "Reveal",
    reveal: () => ctx.setState({ dvRevealSk: !state.dvRevealSk }),
    skLiveNote: isLive,
    copySk: isLive
      ? () => ctx.showToast("Live secret keys are only shown once. Roll the key to get a new one.")
      : ctx.copy(ctx.secretKey, "Secret Key Copied"),
    rollSk: ctx.askConfirm({
      kind: "rollSk",
      title: "Roll Your " + env + " Secret Key?",
      body: "You get a new secret key now. The current one keeps working for 24 hours so you can deploy the new one.",
      cta: "Roll Key",
      danger: false,
    }),
    create: ctx.openSheet("key", {
      name: "",
      sc_markets: "read",
      sc_orders: "none",
      sc_users: "none",
      sc_wallets: "none",
      sc_treasury: "none",
      sc_webhooks: "none",
      ips: "",
      exp: "never",
    }),
    heads: table.heads,
    pager,
    rows: pager.rows,
    none: rowsAll.length === 0,
  };

  return {
    ky,
    kf: state.dvSheet === "key" ? buildKeyForm(ctx, storedKeys) : null,
    ks:
      state.dvSheet === "keyShow"
        ? {
            name: ctx.formText("name"),
            full: ctx.formText("full"),
            copy: ctx.copy(ctx.formText("full"), "Key Copied"),
          }
        : null,
  };
}

function buildKeyForm(ctx: DevContext, storedKeys: () => RestrictedKey[]) {
  const { latest, env, form } = ctx;
  const name = ctx.formText("name");
  const hasName = name.trim().length > 0;
  return {
    name,
    onName: ctx.bindField("name"),
    ips: ctx.formText("ips"),
    onIps: ctx.bindField("ips"),
    res: RESOURCES.map(([id, label]) => {
      const access = ctx.formText("sc_" + id) || "none";
      const movesFunds = id === "treasury";
      return {
        label,
        warn: movesFunds && access === "write",
        opts: ACCESS_LEVELS.map(([level, levelLabel]) => {
          const selected = access === level;
          return {
            label: movesFunds && level === "write" ? "Withdraw" : levelLabel,
            cls: selected ? "is-on" : "",
            pressed: selected ? ("true" as const) : ("false" as const),
            pick: ctx.setField("sc_" + id, level),
          };
        }),
      };
    }),
    exp: ctx.dropdown(
      "dv-kexp",
      "Expires",
      EXPIRY_CHOICES,
      ctx.formText("exp") || "never",
      (value) => ctx.setState({ dvF: { ...(latest().dvF || {}), exp: value } }),
    ),
    ctaDis: !hasName,
    submit: () => {
      if (!hasName) {
        return;
      }
      const scopes: RestrictedKey["scopes"] = {};
      RESOURCES.forEach(([id]) => {
        const access = form["sc_" + id];
        if (access && access !== "none") {
          scopes[id] = access as KeyAccess;
        }
      });
      const last4 = hashString(name + Date.now())
        .toString(16)
        .slice(-4);
      const expiry = ctx.formText("exp");
      const key: RestrictedKey = {
        id: "k" + Date.now(),
        env,
        name: name.trim(),
        scopes,
        last4,
        by: ctx.me,
        created: Date.now(),
        used: Date.now(),
        exp:
          expiry && expiry !== "never"
            ? formatDay(Date.now() + parseInt(expiry, 10) * DAY_MS)
            : "Never",
        ips: ctx.formText("ips").trim(),
      };
      ctx.update(
        {
          dvKeys: [key, ...storedKeys()],
          dvSheet: "keyShow",
          dvF: {
            full: "rk_" + env + "_51Hq" + hashString("x" + Date.now()).toString(36) + last4,
            name: key.name,
          },
        },
        "Created Restricted Key",
        key.name,
      );
    },
  };
}
