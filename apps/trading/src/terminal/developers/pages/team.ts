import type { TeamMember } from "@/data/developers";
import { faceAvatar } from "@/lib/faceAvatar";
import type { DevContext } from "@/terminal/developers/context";

/** A member, or someone invited who has not signed in yet. */
type Member = TeamMember & { invited?: boolean };

const ASSIGNABLE_ROLES = ["Admin", "Developer", "Operator", "Finance", "Viewer"];
const DEFAULT_ROLE = "Developer";

/** What each role may do, in the order Owner followed by the assignable roles. */
const PERMISSIONS: [permission: string, allowed: number[]][] = [
  ["Billing and App Deletion", [1, 0, 0, 0, 0, 0]],
  ["Approve Treasury Moves", [1, 1, 0, 0, 1, 0]],
  ["Request Withdrawals", [1, 1, 0, 0, 1, 0]],
  ["API keys and webhooks", [1, 1, 1, 0, 0, 0]],
  ["Markets, users and policies", [1, 1, 0, 1, 0, 0]],
  ["Team and Roles", [1, 1, 0, 0, 0, 0]],
  ["View Everything", [1, 1, 1, 1, 1, 1]],
];

/** Team: members, their roles, the role matrix and the invite sheet. */
export function buildTeamPage(ctx: DevContext) {
  const members: Member[] = ctx.team;
  const storedTeam = (): Member[] => ctx.latest().dvTeam || ctx.seeds.team;

  ctx.onConfirm("removeMember", (request, closing) => {
    const member = storedTeam().find((candidate) => candidate.id === request.id);
    ctx.update(
      { ...closing, dvTeam: storedTeam().filter((candidate) => candidate.id !== request.id) },
      "Removed Member",
      member ? member.name : request.id,
      (member ? member.name : "Member") + " removed.",
    );
  });

  const rowsAll = members.map((member) => {
    const fixed = member.role === "Owner" || !!member.you;
    const invited = !!member.invited;
    return {
      name: member.name,
      email: member.email,
      av: faceAvatar(member.name),
      you: !!member.you,
      role: member.role,
      fixed,
      editable: !fixed,
      invited,
      tfaRank: invited ? -1 : member.tfa ? 1 : 0,
      lastAt: invited ? 0 : member.you ? Infinity : member.last,
      tfa: invited ? "-" : member.tfa ? "On" : "Off",
      tfaCls: member.tfa ? "dv-st active" : "dv-st frozen",
      tfaInv: invited,
      tfaShow: !invited,
      last: invited ? "Invite Sent" : member.you ? "Now" : ctx.ago(member.last),
      roleDD: ctx.dropdown(
        "dv-role-" + member.id,
        "Role for " + member.name,
        ASSIGNABLE_ROLES.map((role) => ({ v: role, label: role })),
        member.role,
        (role) =>
          ctx.update(
            {
              dvTeam: storedTeam().map((candidate) =>
                candidate.id === member.id ? { ...candidate, role } : candidate,
              ),
            },
            "Changed Role",
            member.name + " to " + role,
            member.name + " is now " + role + ".",
          ),
      ),
      canRemove: !fixed,
      remove: ctx.askConfirm({
        kind: "removeMember",
        id: member.id,
        title: "Remove " + member.name + "?",
        body:
          "They lose access to " + ctx.appName + " right away. Keys they created keep working.",
        cta: "Remove Member",
        danger: true,
      }),
    };
  });
  type MemberRow = (typeof rowsAll)[number];

  const table = ctx.sortValues<MemberRow>("tm", rowsAll, [
    ["Member", "name", (row) => row.name],
    ["Role", "role", (row) => row.role],
    ["Two-Factor", "tfa", (row) => row.tfaRank, -1],
    ["Last Active", "last", (row) => row.lastAt, -1],
    ["Actions", "acts", null],
  ]);
  const pager = ctx.paginate("tm", table.rows, 8);
  const withoutTwoFactor = members.filter((member) => !member.tfa && !member.invited).length;

  return {
    tm: {
      invite: ctx.openSheet("invite", { email: "", role: DEFAULT_ROLE }),
      heads: table.heads,
      pager,
      rows: pager.rows,
      hasNoTfa: withoutTwoFactor > 0,
      noTfaTxt:
        withoutTwoFactor +
        (withoutTwoFactor === 1 ? " member has" : " members have") +
        " two-factor off",
      perms: PERMISSIONS.map(([permission, allowed]) => ({
        k: permission,
        cells: allowed.map((flag) => ({ on: !!flag, off: !flag })),
      })),
      roleHeads: ["Owner", ...ASSIGNABLE_ROLES].map((role) => ({ r: role })),
    },
    inv: ctx.state.dvSheet === "invite" ? buildInviteForm(ctx, members, storedTeam) : null,
  };
}

function buildInviteForm(ctx: DevContext, members: Member[], storedTeam: () => Member[]) {
  const email = ctx.formText("email").trim();
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const alreadyMember = members.some((member) => member.email === email);
  const emailWrong = email.length > 3 && !emailValid;
  const blocked = !emailValid || alreadyMember;
  const role = ctx.formText("role");

  return {
    email: ctx.formText("email"),
    onEmail: ctx.bindField("email"),
    err: alreadyMember ? "Already on the team." : emailWrong ? "Enter a valid email." : "",
    hasErr: alreadyMember || emailWrong,
    roles: ASSIGNABLE_ROLES.map((candidate) => {
      const selected = role === candidate;
      return {
        label: candidate,
        cls: selected ? "is-on" : "",
        pressed: selected ? ("true" as const) : ("false" as const),
        pick: ctx.setField("role", candidate),
      };
    }),
    ctaDis: blocked,
    submit: () => {
      if (blocked) {
        return;
      }
      const invitee: Member = {
        id: "m" + Date.now(),
        name: email.split("@")[0],
        email,
        role: role || DEFAULT_ROLE,
        tfa: false,
        last: Date.now(),
        invited: true,
      };
      ctx.update(
        { dvTeam: [...storedTeam(), invitee], dvSheet: null, dvF: null },
        "Invited Member",
        email + " as " + invitee.role,
        "Invite sent to " + email + ".",
      );
    },
  };
}
