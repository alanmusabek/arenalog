// All Firebase Authentication calls live here, so pages never talk to Firebase directly.
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase";
import { createProfile } from "./profileService";

// Keep the user logged in after a refresh or a browser restart.
setPersistence(auth, browserLocalPersistence);

export function watchUser(callback) {
  return onAuthStateChanged(auth, callback); // returns the "unsubscribe" function
}

export async function signUp({ name, email, password }) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName: name });
  await createProfile(user.uid, { name, email });
  return user;
}

export function logIn(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function logOut() {
  return signOut(auth);
}

// Turns Firebase error codes into short, friendly messages.
const MESSAGES = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "No account with this email.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/invalid-email": "This email address is not valid.",
  "auth/weak-password": "This password is too weak.",
  "auth/too-many-requests": "Too many attempts. Please wait a minute and try again.",
  "auth/network-request-failed": "Network error. Check your internet connection.",
};

export function authErrorMessage(error) {
  return MESSAGES[error?.code] || "Something went wrong. Please try again.";
}
