// The ONLY file that uses localStorage. Components and hooks call these functions.
//
// - Guest favorites: a guest (not logged in) can still star drills. They are kept on this
//   device and moved into the account (Firestore) when the guest logs in or signs up.
// - Training draft: the results typed during a running session are saved after every
//   change, so a refresh or losing the connection does not lose the workout.

const GUEST_FAVORITES = "arenalog.guestFavorites";
const draftKey = (uid, planId) => `arenalog.draft.${uid}.${planId}`;

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback; // broken JSON or storage blocked
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const guestFavorites = {
  get: () => read(GUEST_FAVORITES, []),
  set: (ids) => write(GUEST_FAVORITES, ids),
  clear: () => localStorage.removeItem(GUEST_FAVORITES),
};

export const trainingDraft = {
  get: (uid, planId) => read(draftKey(uid, planId), null),
  set: (uid, planId, draft) => write(draftKey(uid, planId), draft),
  clear: (uid, planId) => localStorage.removeItem(draftKey(uid, planId)),
};
