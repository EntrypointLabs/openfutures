import { Icon } from "@/components/developers/Icon";

/** Title row of a console sheet, with its close button. */
export function SheetHead({ title, close }: { title: string; close: () => void }) {
  return (
    <div className="dv-sh-h">
      <h2>{title}</h2>
      <button type="button" className="btn btn-icon sm dv-x" aria-label="Close" onClick={close}>
        <Icon size={18} join d="M6 6l12 12M18 6 6 18" />
      </button>
    </div>
  );
}
