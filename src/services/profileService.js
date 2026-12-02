// Firestore: the user's profile document  users/{uid}
//
// @typedef {Object} Profile
// @property {string} name
// @property {string} email
// @property {string} createdAt      ISO date
// @property {number} bodyweightKg   used to estimate calories
// @property {number} weeklyGoal     planned sessions per week
// @property {number[]} favorites    ids of favorite drills
import { arrayRemove, arrayUnion, doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { now, save } from "./firestoreHelpers";

const profileRef = (uid) => doc(db, "users", uid);

export function createProfile(uid, { name, email }) {
  return setDoc(profileRef(uid), { name, email, createdAt: now(), bodyweightKg: 75, weeklyGoal: 3, favorites: [] });
}

export function watchProfile(uid, onChange, onError) {
  return onSnapshot(
    profileRef(uid),
    (snapshot) => onChange(snapshot.exists() ? snapshot.data() : null),
    onError,
  );
}

export function updateProfileDetails(uid, changes) {
  return save(setDoc(profileRef(uid), changes, { merge: true }));
}

export function addFavorites(uid, drillIds) {
  return save(updateDoc(profileRef(uid), { favorites: arrayUnion(...drillIds) }));
}

export function removeFavorite(uid, drillId) {
  return save(updateDoc(profileRef(uid), { favorites: arrayRemove(drillId) }));
}
