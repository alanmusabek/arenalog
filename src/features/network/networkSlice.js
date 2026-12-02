// NETWORK SLICE — online / offline. Used by the nav bar indicator, the offline banner
// and useFetch (data is reloaded when the connection comes back).
import { createSlice } from "@reduxjs/toolkit";

const networkSlice = createSlice({
  name: "network",
  initialState: { online: typeof navigator === "undefined" ? true : navigator.onLine },
  reducers: {
    connectionChanged(state, action) {
      state.online = action.payload;
    },
  },
});

export const { connectionChanged } = networkSlice.actions;
export default networkSlice.reducer;

export const selectIsOnline = (state) => state.network.online;
