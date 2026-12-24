import type { ChangeEvent } from "react";
import type { DevContext } from "@/terminal/developers/context";
import { formatInt } from "@/terminal/developers/format";
import { otherOrganizations } from "@/terminal/developers/shell";

type ApproverRoles = Record<string, boolean>;

interface ApprovalDraft {
  thr: string;
  roles: ApproverRoles;
}

interface SettingsState {
  /** Which inline editor is open on Settings; other pages hold their own editors. */
  dvEdit?: string | null;
  dvPolEdit?: string | null;
  dvNameDraft?: string | null;
  /** Treasury moves of this many USD or more need two approvers. */
  dvThr?: number;
  dvApvRoles?: ApproverRoles;
  dvApvD?: ApprovalDraft | null;
}

const APP_ID = "app_7Hq2Lm9x";
const DEFAULT_THRESHOLD = 25e3;
const DEFAULT_APPROVERS: ApproverRoles = { Owner: true, Admin: false, Finance: true };
const APPROVER_ROLES = ["Owner", "Admin", "Finance"];

const VERIFICATION: [step: string, detail: string][] = [
  ["Business Details", "Halo Markets Ltd, Registered in Portugal"],
  ["Owners and Directors", "2 people verified"],
  ["Documents", "Certificate of Incorporation, Proof of Address"],
  ["Review", "Approved on Nov 18, 2026"],
];

const parseAmount = (text: string) => parseFloat(String(text).replace(/,/g, "")) || 0;

/** Settings: app name and id, business verification, treasury approvals and app deletion. */
export function buildSettingsPage(ctx: DevContext) {
  const state = ctx.stateOf<SettingsState>();
  const latest = () => ctx.latestOf<SettingsState>();
  const { appName } = ctx;
  const editing = state.dvEdit || null;
  const anyEditorOpen = !!state.dvPolEdit || !!editing;

  ctx.onConfirm("deleteApp", (_request, closing) => {
    const fallback = otherOrganizations(ctx)[0];
    if (fallback) {
      ctx.setState({
        ...closing,
        dvGone: [...(ctx.latest().dvGone || []), appName],
        dvAppName: fallback.name,
        dvOrgRole: fallback.role,
        dvPage: "overview",
        dvEdit: null,
      });
      ctx.showToast(appName + " deleted. Switched to " + fallback.name + ".");
    } else {
      ctx.setState({ ...closing, dvAuthed: false, auStep: "start", auMode: "in" });
      ctx.showToast(appName + " deleted.");
    }
  });

  const editingName = editing === "name";
  const nameDraft = state.dvNameDraft;
  const nameDirty = nameDraft != null && !!nameDraft.trim() && nameDraft.trim() !== appName;

  const threshold = state.dvThr == null ? DEFAULT_THRESHOLD : state.dvThr;
  const approvers = state.dvApvRoles || DEFAULT_APPROVERS;
  const editingApprovals = editing === "apv";
  const freshDraft = (): ApprovalDraft => ({ thr: String(threshold), roles: { ...approvers } });
  const draft = state.dvApvD || freshDraft();
  const draftThreshold = parseAmount(draft.thr);
  const approvalsDirty =
    editingApprovals &&
    (draftThreshold !== threshold ||
      ["Admin", "Finance"].some((role) => !!draft.roles[role] !== !!approvers[role]));
  const approvalsBlocked = !approvalsDirty || !(draftThreshold > 0);

  return {
    st: {
      name: nameDraft != null ? nameDraft : appName,
      onName: (event: ChangeEvent<HTMLInputElement>) =>
        ctx.setState({ dvNameDraft: event.target.value }),
      nameOn: editingName,
      nameView: !editingName,
      nameDis: anyEditorOpen && !editingName,
      nameSaveDis: !nameDirty,
      editName: () =>
        ctx.setState({ dvEdit: "name", dvNameDraft: appName, dvPolEdit: null, dvPolD: null }),
      cancelName: () => ctx.setState({ dvEdit: null, dvNameDraft: null }),
      saveName: () => {
        if (!nameDirty) {
          return;
        }
        const name = String(latest().dvNameDraft || "").trim();
        if (name) {
          ctx.update(
            { dvAppName: name, dvNameDraft: null },
            "Renamed App",
            name,
            "Renamed to " + name + ".",
          );
        }
        ctx.setState({ dvEdit: null });
      },
      appId: APP_ID,
      copyId: ctx.copy(APP_ID, "App ID Copied"),
      kyb: VERIFICATION.map(([step, detail]) => ({ k: step, v: detail })),
      ae: {
        on: editingApprovals,
        view: !editingApprovals,
        dis: anyEditorOpen && !editingApprovals,
        cls: "dv-card" + (editingApprovals ? " is-editing" : ""),
        saveDis: approvalsBlocked,
        edit: () =>
          ctx.setState({ dvEdit: "apv", dvApvD: freshDraft(), dvPolEdit: null, dvPolD: null }),
        cancel: () => ctx.setState({ dvEdit: null, dvApvD: null }),
        save: () => {
          if (approvalsBlocked) {
            return;
          }
          ctx.update(
            {
              dvThr: draftThreshold,
              dvApvRoles: { ...draft.roles },
              dvEdit: null,
              dvApvD: null,
            },
            "Updated Treasury Approvals",
            formatInt(draftThreshold) + " USD",
            "Saved. Moves of " + formatInt(draftThreshold) + " USD or more need two approvers.",
          );
        },
      },
      thrTxt: formatInt(threshold),
      thrD: draft.thr,
      onThrD: (event: ChangeEvent<HTMLInputElement>) =>
        ctx.setState({ dvApvD: { ...(latest().dvApvD || draft), thr: event.target.value } }),
      rolesE: APPROVER_ROLES.map((role) => {
        const isOwner = role === "Owner";
        const canApprove = isOwner || !!approvers[role];
        return {
          label: role,
          txt: canApprove ? "Can Approve" : "Cannot Approve",
          txtCls: canApprove ? "dv-val" : "dv-val dv-muted",
          sw: ctx.switchState(isOwner || !!draft.roles[role]),
          fixed: isOwner,
          toggle: () => {
            if (isOwner) {
              return;
            }
            const current = latest().dvApvD || draft;
            ctx.setState({
              dvApvD: { ...current, roles: { ...current.roles, [role]: !current.roles[role] } },
            });
          },
        };
      }),
      del: ctx.askConfirm({
        kind: "deleteApp",
        title: "Delete " + appName + "?",
        body: "Your users lose access, keys stop working and webhooks stop. Funds must be withdrawn first. This cannot be undone.",
        cta: "Delete App",
        danger: true,
        always: true,
      }),
    },
  };
}
