import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { connectionChanged, selectIsOnline } from "../features/network/networkSlice";

// true when online, false when offline (read from the Redux store).
export function useOnlineStatus() {
  return useSelector(selectIsOnline);
}

// Mounted ONCE (in App): copies the browser's online/offline events into the store.
export function useNetworkListener() {
  const dispatch = useDispatch();

  useEffect(() => {
    const goOnline = () => dispatch(connectionChanged(true));
    const goOffline = () => dispatch(connectionChanged(false));
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [dispatch]);
}
