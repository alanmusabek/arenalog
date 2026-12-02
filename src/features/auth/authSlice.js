// AUTH SLICE — who is logged in.
// Firebase owns the real session. useFirebaseSync() listens to Firebase and dispatches
// userChanged(user); the thunks below only start signup / login / logout.
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as authService from "../../services/authService";

// Firebase's user object is big and not serializable — Redux gets a small plain copy.
export function toPlainUser(firebaseUser) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    createdAt: firebaseUser.metadata.creationTime,
  };
}

// rejectWithValue: the error message (a string) goes into action.payload.
async function run(action, rejectWithValue) {
  try {
    await action();
  } catch (error) {
    return rejectWithValue(authService.authErrorMessage(error));
  }
}

export const signUp = createAsyncThunk("auth/signUp", (values, { rejectWithValue }) => run(() => authService.signUp(values), rejectWithValue));
export const logIn = createAsyncThunk("auth/logIn", ({ email, password }, { rejectWithValue }) => run(() => authService.logIn(email, password), rejectWithValue));
export const logOut = createAsyncThunk("auth/logOut", (_, { rejectWithValue }) => run(authService.logOut, rejectWithValue));

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    checking: true, // true until Firebase says whether someone is logged in
    busy: false, // a signup / login / logout request is running
    error: "",
  },
  reducers: {
    userChanged(state, action) {
      state.user = action.payload;
      state.checking = false;
    },
    authErrorCleared(state) {
      state.error = "";
    },
  },
  extraReducers: (builder) => {
    for (const thunk of [signUp, logIn, logOut]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.busy = true;
          state.error = "";
        })
        .addCase(thunk.fulfilled, (state) => {
          state.busy = false;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.busy = false;
          state.error = action.payload;
        });
    }
  },
});

export const { userChanged, authErrorCleared } = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (state) => state.auth.user;
export const selectAuth = (state) => state.auth;
