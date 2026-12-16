import React from "react";
import { Landmark, X } from "lucide-react";
export const departments = ["CS", "ACCOUNTS", "CHEMISTRY", "MATH"];
export const statuses = [
  "PENDING",
  "APPROVED",
  "COLLECTED",
  "RETURNED",
  "REJECTED",
  "CANCELLED",
];
export const title = (s) => s[0] + s.slice(1).toLowerCase();
export function Brand() {
  return (
    <div className="flex items-center gap-3 text-xl font-bold tracking-tight text-white">
      <span className="rounded-xl bg-teal-300 p-2 text-slate-900">
        <Landmark size={23} />
      </span>
      Campus Desk
    </div>
  );
}
export function Field({ label, options, ...props }) {
  return (
    <label>
      {label}
      {options ? (
        <select required {...props}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input required {...props} />
      )}
    </label>
  );
}
export function Alert({ children }) {
  return children ? (
    <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
      {children}
    </div>
  ) : null;
}
export function Modal({ heading, close, children, busy }) {
  const ref = React.useRef();
  React.useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
      className="w-[min(460px,94vw)] rounded-2xl p-6 shadow-xl"
    >
      <div className="flex items-center justify-between gap-3 mb-5">
        <h2>{heading}</h2>
        <button aria-label="Close" disabled={busy} onClick={close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
