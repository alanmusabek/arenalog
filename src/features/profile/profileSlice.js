// PROFILE SLICE — the user's profile document (name, settings, favorites)
// plus the favorites of a guest (kept on this device until they log in).
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { addFavorites, removeFavorite, updateProfileDetails } from "../../services/profileService";
import { guestFavorites } from "../../services/localStore";
import { userDataCleared } from "../sharedActions";

// Adds or removes a favorite. Guests: saved on the device. Users: saved in Firestore
// (the Firestore listener then updates `profile` in this slice automatically).
export const toggleFavorite = createAsyncThunk("profile/toggleFavorite", async (drillId, { getState, dispatch }) => {
  const state = getState();
  const user = state.auth.user;
  const ids = selectFavoriteIds(state);
  const remove = ids.includes(drillId);

  if (!user) {
    const next = remove ? ids.filter((id) => id !== drillId) : [...ids, drillId];
    guestFavorites.set(next);
    dispatch(guestFavoritesChanged(next));
  } else if (remove) {
    await removeFavorite(user.uid, drillId);
  } else {
    await addFavorites(user.uid, [drillId]);
  }
  return { removed: remove };
});

// After login: move the guest's favorites into the account.
export const mergeGuestFavorites = createAsyncThunk("profile/mergeGuestFavorites", async (_, { getState, dispatch }) => {
  const { auth, profile } = getState();
  if (!auth.user || profile.guestFavorites.length === 0) return;
  await addFavorites(auth.user.uid, profile.guestFavorites);
  guestFavorites.clear();
  dispatch(guestFavoritesChanged([]));
});

export const saveProfile = createAsyncThunk("profile/save", (changes, { getState }) =>
  updateProfileDetails(getState().auth.user.uid, changes),
);

const initialState = { profile: null, loaded: false, error: "", guestFavorites: guestFavorites.get() };

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    profileReceived(state, action) {
      state.profile = action.payload;
      state.loaded = true;
      state.error = "";
    },
    profileFailed(state, action) {
      state.error = action.payload;
    },
    guestFavoritesChanged(state, action) {
      state.guestFavorites = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Keep the guest favorites (they belong to the device, not to an account).
    builder.addCase(userDataCleared, (state) => ({ ...initialState, guestFavorites: state.guestFavorites }));
  },
});

export const { profileReceived, profileFailed, guestFavoritesChanged } = profileSlice.actions;
export default profileSlice.reducer;

export const selectProfile = (state) => state.profile.profile;
// Logged in -> favorites from Firestore, guest -> favorites from the device.
export const selectFavoriteIds = (state) =>
  state.auth.user ? state.profile.profile?.favorites ?? [] : state.profile.guestFavorites;
