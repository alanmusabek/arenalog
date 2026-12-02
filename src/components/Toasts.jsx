import { useDispatch, useSelector } from "react-redux";
import { selectToasts, toastRemoved } from "../features/toasts/toastsSlice";

// Shows the feedback messages from the toasts slice in the corner of the screen.
export default function Toasts() {
  const toasts = useSelector(selectToasts);
  const dispatch = useDispatch();

  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>
          <span>{toast.message}</span>
          <button type="button" className="toast-close" onClick={() => dispatch(toastRemoved(toast.id))} aria-label="Close message">×</button>
        </div>
      ))}
    </div>
  );
}
