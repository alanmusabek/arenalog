import { createAction } from "@reduxjs/toolkit";

// Dispatched on logout or when another user logs in. Every slice with personal data
// listens for it and goes back to its initial state, so no data of the old user remains.
export const userDataCleared = createAction("userData/cleared");
