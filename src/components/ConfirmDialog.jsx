import { useEffect, useRef } from "react";

// "Are you sure?" dialog built on the native <dialog> element (keyboard + Esc work).
export default function ConfirmDialog({ open, title, text, confirmLabel = "Delete", busy, onConfirm, onCancel }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={dialogRef} className="dialog" onCancel={onCancel} aria-labelledby="confirm-title">
      <h2 id="confirm-title">{title}</h2>
      <p>{text}</p>
      <div className="row end">
        <button className="button" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="button danger" onClick={onConfirm} disabled={busy}>
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
