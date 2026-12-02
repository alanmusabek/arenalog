import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectFavoriteIds, toggleFavorite as toggleFavoriteThunk } from "../features/profile/profileSlice";
import { useToast } from "./useToast";

// BUSINESS-LOGIC HOOK for favorite drills.
// Guests: kept on this device. Logged-in users: saved in their Firestore profile.
export function useFavorites() {
  const dispatch = useDispatch();
  const favoriteIds = useSelector(selectFavoriteIds);
  const isGuest = useSelector((state) => !state.auth.user);
  const { notify } = useToast();

  const isFavorite = useCallback((drillId) => favoriteIds.includes(drillId), [favoriteIds]);

  const toggleFavorite = useCallback(
    async (drill) => {
      try {
        const { removed } = await dispatch(toggleFavoriteThunk(drill.id)).unwrap();
        if (removed) notify(`${drill.name} removed from favorites`);
        else notify(isGuest ? `${drill.name} saved on this device — log in to keep it in your account` : `${drill.name} added to favorites`);
      } catch {
        notify("Could not update favorites. Try again.", "error");
      }
    },
    [dispatch, isGuest, notify],
  );

  return { favoriteIds, isFavorite, toggleFavorite };
}
