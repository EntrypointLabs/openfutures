import { Icon } from "@/components/developers/Icon";
import type { DevContext } from "@/terminal/developers/context";

type DropdownModel = ReturnType<DevContext["dropdown"]>;

export interface EditableSection {
  on: boolean;
  view: boolean;
  dis: boolean;
  saveDis: boolean;
  edit: () => void;
  cancel: () => void;
  save: () => void;
}

export const COPY_ICON = "M9 9h11v11H9zM5 15H4V4h11v1";

/** A console listbox dropdown. */
export function Dropdown({ model }: { model: DropdownModel }) {
  return (
    <div className="dd dv-dd ">
      <button
        type="button"
        className={model.btnCls}
        aria-haspopup="listbox"
        aria-expanded={model.openStr}
        aria-label={model.label}
        onClick={model.toggle}
      >
        <span>{model.cur}</span>
        <Icon className="dd-chev" size={14} join d="m6 9 6 6 6-6" />
      </button>
      {model.open ? (
        <>
          <button type="button" className="dd-scrim" aria-label="Close" onClick={model.close} />
          <div className="dd-menu dv-menu" role="listbox" aria-label={model.label}>
            {model.opts.map((opt, index) => (
              <button
                key={index}
                type="button"
                role="option"
                aria-selected={opt.sel}
                className={opt.cls}
                onClick={opt.pick}
              >
                <span>{opt.label}</span>
                <Icon className="dd-tick" size={14} stroke="2.4" join d="m5 12 5 5 9-10" />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

/** Edit, or Cancel and Save while editing, at the right of an editable card's header. */
export function EditActions({ section }: { section: EditableSection }) {
  return (
    <div className="dv-ech">
      {section.view ? (
        <button
          type="button"
          className="btn sm dv-editb"
          disabled={section.dis}
          onClick={section.edit}
        >
          <Icon
            size={14}
            stroke="1.9"
            join
            d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3"
          />
          Edit
        </button>
      ) : null}
      {section.on ? (
        <>
          <span className="dv-editing">Editing</span>
          <button type="button" className="btn sm" onClick={section.cancel}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary sm"
            disabled={section.saveDis}
            onClick={section.save}
          >
            Save
          </button>
        </>
      ) : null}
    </div>
  );
}
