import { beforeEach, describe, expect, it, vi } from "vitest";

// Firebase is not used in these tests: the services are replaced by fakes.
vi.mock("../src/services/profileService", () => ({ addFavorites: vi.fn(async () => ({})), removeFavorite: vi.fn(async () => ({})), updateProfileDetails: vi.fn() }));
vi.mock("../src/services/plansService", () => ({ createPlan: vi.fn(async () => "new-id"), updatePlan: vi.fn(async () => ({ pending: false })), deletePlan: vi.fn() }));
vi.mock("../src/services/sessionsService", () => ({ finishTraining: vi.fn(async () => "session-1"), logGame: vi.fn(), deleteSession: vi.fn() }));
vi.mock("../src/services/authService", () => ({ signUp: vi.fn(), logIn: vi.fn(async () => { throw { code: "auth/invalid-credential" }; }), logOut: vi.fn(), authErrorMessage: () => "Wrong email or password." }));

const { makeStore } = await import("../src/app/store");
const { userChanged, logIn } = await import("../src/features/auth/authSlice");
const { profileReceived, toggleFavorite, selectFavoriteIds } = await import("../src/features/profile/profileSlice");
const { plansReceived, addDrillToPlan } = await import("../src/features/plans/plansSlice");
const { sessionsReceived, selectRecords, finishTraining } = await import("../src/features/sessions/sessionsSlice");
const { userDataCleared } = await import("../src/features/sharedActions");
const { notify } = await import("../src/features/toasts/toastsSlice");
const profileService = await import("../src/services/profileService");
const sessionsService = await import("../src/services/sessionsService");

const user = { uid: "u1", email: "a@b.c", displayName: "Alan", createdAt: "x" };
const drill = { id: 7, name: "Free throws", sport: "Basketball", skill: "Shooting", metric: "accuracy", met: 3.5, target: { attempts: 20 } };

let store;
beforeEach(() => {
  localStorage.clear();
  store = makeStore();
});

describe("auth slice", () => {
  it("keeps the user from Firebase and the login error", async () => {
    expect(store.getState().auth.checking).toBe(true);
    store.dispatch(userChanged(user));
    expect(store.getState().auth).toMatchObject({ user, checking: false });

    await store.dispatch(logIn({ email: "a@b.c", password: "bad" }));
    expect(store.getState().auth).toMatchObject({ busy: false, error: "Wrong email or password." });
  });
});

describe("favorites", () => {
  it("guest favorites are saved on the device", async () => {
    await store.dispatch(toggleFavorite(7));
    expect(selectFavoriteIds(store.getState())).toEqual([7]);
    expect(JSON.parse(localStorage.getItem("arenalog.guestFavorites"))).toEqual([7]);
    await store.dispatch(toggleFavorite(7));
    expect(selectFavoriteIds(store.getState())).toEqual([]);
  });

  it("logged-in users' favorites come from Firestore", async () => {
    store.dispatch(userChanged(user));
    store.dispatch(profileReceived({ name: "Alan", favorites: [3] }));
    expect(selectFavoriteIds(store.getState())).toEqual([3]);
    await store.dispatch(toggleFavorite(9));
    expect(profileService.addFavorites).toHaveBeenCalledWith("u1", [9]);
  });
});

describe("plans and sessions", () => {
  beforeEach(() => store.dispatch(userChanged(user)));

  it("refuses to add the same drill twice (business rule)", async () => {
    store.dispatch(plansReceived([{ id: "p1", name: "Shooting day", items: [{ drillId: 7 }] }]));
    const result = await store.dispatch(addDrillToPlan({ planId: "p1", drill }));
    expect(result.payload).toMatch(/already in "Shooting day"/);
  });

  it("finishTraining builds the session with records and saves it", async () => {
    store.dispatch(profileReceived({ name: "Alan", bodyweightKg: 80, favorites: [] }));
    const plan = { id: "p1", name: "Shooting day", items: [] };
    const results = [{ drillId: 7, name: "Free throws", sport: "Basketball", skill: "Shooting", metric: "accuracy", met: 3.5, skipped: false, made: 15, attempted: 20 }];
    const id = await store.dispatch(finishTraining({ plan, results, startedAt: "s", durationMin: 30, rating: 5, notes: "" })).unwrap();

    expect(id).toBe("session-1");
    const saved = sessionsService.finishTraining.mock.calls.at(-1)[1];
    expect(saved).toMatchObject({ planId: "p1", calories: 140, newRecords: [expect.objectContaining({ drillId: 7, score: 75, previous: null })] });
  });

  it("selectRecords is memoized and clears on logout", () => {
    store.dispatch(sessionsReceived([{ id: "s1", date: "2026-11-01", results: [{ drillId: 7, metric: "accuracy", made: 10, attempted: 20 }] }]));
    const first = selectRecords(store.getState());
    expect(first[7].score).toBe(50);
    expect(selectRecords(store.getState())).toBe(first); // same object: not recalculated

    store.dispatch(userDataCleared());
    expect(store.getState().sessions.items).toEqual([]);
    expect(store.getState().plans.loaded).toBe(false);
  });
});

describe("toasts", () => {
  it("adds a message and removes it after 4 seconds", () => {
    vi.useFakeTimers();
    store.dispatch(notify("Saved"));
    expect(store.getState().toasts).toEqual([expect.objectContaining({ message: "Saved", type: "success" })]);
    vi.advanceTimersByTime(4000);
    expect(store.getState().toasts).toEqual([]);
    vi.useRealTimers();
  });
});
