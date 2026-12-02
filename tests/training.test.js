import { describe, expect, it } from "vitest";
import { buildTrainingSession, createResult, findNewRecords, personalRecords, resultError, scoreOf, sessionTotals } from "../src/logic/training";
import { dashboardStats, minutesBySport } from "../src/logic/stats";

const bench = { drillId: 1, name: "Bench", sport: "Gym", skill: "Chest", metric: "strength", met: 8, target: { sets: 3, reps: 5, weightKg: 60 } };
const freeThrows = { drillId: 2, name: "Free throws", sport: "Basketball", skill: "Shooting", metric: "accuracy", met: 3.5, target: { attempts: 20 } };

describe("training logic", () => {
  it("creates results pre-filled with the plan target", () => {
    expect(createResult(bench).sets).toEqual([{ reps: 5, weightKg: 60 }, { reps: 5, weightKg: 60 }, { reps: 5, weightKg: 60 }]);
    expect(createResult(freeThrows)).toMatchObject({ made: 0, attempted: 20 });
  });

  it("scores strength with the Epley 1RM formula and accuracy in %", () => {
    expect(scoreOf(createResult(bench))).toBe(70); // 60 × (1 + 5/30)
    expect(scoreOf({ ...createResult(freeThrows), made: 15 })).toBe(75);
  });

  it("rejects impossible results", () => {
    expect(resultError({ ...createResult(freeThrows), made: 25 })).toMatch(/more than attempted/);
    expect(resultError(createResult(bench))).toBe("");
  });

  it("adds up totals", () => {
    const totals = sessionTotals([createResult(bench), { ...createResult(freeThrows), made: 12 }]);
    expect(totals).toMatchObject({ volumeKg: 900, reps: 15, made: 12, attempted: 20 });
  });

  it("detects new personal records", () => {
    const old = [{ id: "a", date: "2026-11-01T10:00:00Z", results: [{ ...createResult(freeThrows), made: 10 }] }];
    const records = personalRecords(old);
    expect(records[2].score).toBe(50);
    const better = findNewRecords([{ ...createResult(freeThrows), made: 16 }], records);
    expect(better).toEqual([expect.objectContaining({ drillId: 2, score: 80, previous: 50 })]);
    expect(findNewRecords([{ ...createResult(freeThrows), made: 5 }], records)).toEqual([]);
  });

  it("builds the session that is saved to Firestore", () => {
    const plan = { id: "p1", name: "Mixed day", items: [bench, freeThrows] };
    const session = buildTrainingSession({
      plan, results: plan.items.map(createResult), startedAt: "x", durationMin: 60, rating: 4, notes: " ok ", bodyweightKg: 80, oldRecords: {},
    });
    expect(session).toMatchObject({ planId: "p1", title: "Mixed day", sports: ["Gym", "Basketball"], notes: "ok" });
    expect(session.calories).toBe(460); // average MET 5.75 × 80 kg × 1 h
  });

  it("calculates dashboard numbers from sessions", () => {
    const sessions = [
      { type: "training", date: new Date().toISOString(), durationMin: 60, calories: 400, sports: ["Gym", "Basketball"], newRecords: [{}],
        totals: { volumeKg: 900, made: 15, attempted: 20 }, results: [createResult(bench), createResult(freeThrows)] },
      { type: "game", date: new Date().toISOString(), durationMin: 40, calories: 300, sports: ["Football"], game: { sport: "Football", outcome: "Win" } },
    ];
    expect(dashboardStats(sessions)).toMatchObject({ sessionCount: 2, calories: 700, accuracy: 75, wins: 1, records: 1 });
    expect(minutesBySport(sessions)).toEqual([
      { label: "Gym", value: 30 }, { label: "Basketball", value: 30 }, { label: "Football", value: 40 },
    ]);
  });
});
