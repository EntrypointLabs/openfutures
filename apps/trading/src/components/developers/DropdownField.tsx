import { Icon } from "@/components/developers/Icon";
import type { DevContext } from "@/terminal/developers/context";

type DropdownModel = ReturnType<DevContext["dropdown"]>;

/** A labelled console dropdown: the button showing the current choice and, when open, its menu. */
export function DropdownField({
  dropdown,
  className = "dd dv-dd",
}: {
  dropdown: DropdownModel;
  className?: string;
}) {
  return (
    <div className={className}>
      <button
        type="button"
        className={dropdown.btnCls}
        aria-haspopup="listbox"
        aria-expanded={dropdown.openStr}
        aria-label={dropdown.label}
        onClick={dropdown.toggle}
      >
        <span>{dropdown.cur}</span>
        <Icon className="dd-chev" size={14} join d="m6 9 6 6 6-6" />
      </button>
      {dropdown.open ? (
        <>
          <button type="button" className="dd-scrim" aria-label="Close" onClick={dropdown.close} />
          <div className="dd-menu dv-menu" role="listbox" aria-label={dropdown.label}>
            {dropdown.opts.map((option, index) => (
              <button
                key={index}
                type="button"
                role="option"
                aria-selected={option.sel}
                className={option.cls}
                onClick={option.pick}
              >
                <span>{option.label}</span>
                <Icon className="dd-tick" size={14} stroke="2.4" join d="m5 12 5 5 9-10" />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
