/** Avatar and name cell of a leaderboard row; `isYou` adds the "You" tag. */
export function TraderCell({ avatar, name, isYou }: { avatar: string; name: string; isYou?: boolean }) {
  return (
    <span className="pt-who">
      <img className="pt-av" src={avatar} alt="" width="36" height="36" />
      <b>{name}</b>
      {isYou ? <em className="pt-tag">You</em> : null}
    </span>
  );
}
