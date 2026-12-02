import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { notify as notifyThunk } from "../features/toasts/toastsSlice";

// notify("Plan saved") or notify("Something failed", "error")
export function useToast() {
  const dispatch = useDispatch();
  const notify = useCallback((message, type) => dispatch(notifyThunk(message, type)), [dispatch]);
  return { notify };
}
