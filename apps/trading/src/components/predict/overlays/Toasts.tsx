import { useEffect, useState } from "react";
import { TOAST_VISIBLE_MS, type Toast } from "@/predict/store";
import { Icon } from "../icons";

function ToastItem({ toast }: { toast: Toast }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(true));
    const timer = setTimeout(() => setShown(false), TOAST_VISIBLE_MS);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);
  return (
    <div
      className={"pm-toast" + (toast.kind ? " is-" + toast.kind : "") + (shown ? " is-in" : "")}
      role="status"
    >
      <Icon name={toast.kind === "bad" ? "info" : "check"} size={18} />
      <span>{toast.message}</span>
    </div>
  );
}

export function Toasts({ toasts }: { toasts: Toast[] }) {
  return toasts.map((toast) => <ToastItem key={toast.id} toast={toast} />);
}
