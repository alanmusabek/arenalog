// TOASTS SLICE — short success / error messages in the corner of the screen.
import { createSlice } from "@reduxjs/toolkit";

let nextId = 1;

const toastsSlice = createSlice({
  name: "toasts",
  initialState: [],
  reducers: {
    toastAdded: {
      reducer: (state, action) => {
        state.push(action.payload);
      },
      // "prepare" creates the id outside the reducer, so the reducer stays pure.
      prepare: (message, type = "success") => ({ payload: { id: nextId++, message, type } }),
    },
    toastRemoved(state, action) {
      return state.filter((toast) => toast.id !== action.payload);
    },
  },
});

export const { toastAdded, toastRemoved } = toastsSlice.actions;
export default toastsSlice.reducer;

// A thunk: shows the toast and removes it after 4 seconds.
export const notify = (message, type) => (dispatch) => {
  const { payload } = dispatch(toastAdded(message, type));
  setTimeout(() => dispatch(toastRemoved(payload.id)), 4000);
};

export const selectToasts = (state) => state.toasts;
