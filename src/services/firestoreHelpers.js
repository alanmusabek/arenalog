// Small helpers shared by the Firestore services.

// Firestore keeps writes made offline and sends them later, but the Promise only resolves
// when the server has confirmed. Offline we do not wait, so the app does not hang:
// the change is already visible (Firestore's local cache) and will sync automatically.
export async function save(writePromise) {
  if (!navigator.onLine) {
    writePromise.catch((error) => console.error("Offline change was rejected:", error));
    return { pending: true };
  }
  await writePromise;
  return { pending: false };
}

// A Firestore document -> a plain object with its id.
// `pending` is true while a change made offline is not on the server yet.
export function toItem(snapshot) {
  return { id: snapshot.id, ...snapshot.data(), pending: snapshot.metadata.hasPendingWrites };
}

export function now() {
  return new Date().toISOString();
}
