// Business logic of a training session (pure functions — no React, no Firebase).
//
// Every drill has a "metric" that decides how its result is logged and scored:
//   strength → sets of { reps, weightKg }  score = best estimated 1-rep max (kg)
//   accuracy → { made, attempted }          score = accuracy in %
//   reps     → sets of { reps }             score = total reps
//   time     → { minutes }                  score = minutes

// 1. An empty result for one plan item, pre-filled with the plan's target.
export function createResult(item) {
  const { target } = item;
  const base = { drillId: item.drillId, name: item.name, sport: item.sport, skill: item.skill, metric: item.metric, met: item.met, skipped: false };
  switch (item.metric) {
    case "strength":
      return { ...base, sets: Array.from({ length: target.sets }, () => ({ reps: target.reps, weightKg: target.weightKg })) };
    case "accuracy":
      return { ...base, made: 0, attempted: target.attempts };
    case "reps":
      return { ...base, sets: Array.from({ length: target.sets }, () => ({ reps: target.reps })) };
    default:
      return { ...base, minutes: target.minutes };
  }
}

// 2. The score of one result (used for personal records).
export function scoreOf(result) {
  if (result.skipped) return 0;
  switch (result.metric) {
    case "strength":
      // Epley formula: 1RM ≈ weight × (1 + reps / 30)
      return Math.round(Math.max(0, ...result.sets.map((set) => set.weightKg * (1 + set.reps / 30))));
    case "accuracy":
      return result.attempted > 0 ? Math.round((result.made / result.attempted) * 100) : 0;
    case "reps":
      return result.sets.reduce((sum, set) => sum + set.reps, 0);
    default:
      return result.minutes;
  }
}

export function formatScore(metric, value) {
  if (metric === "strength") return `${value} kg (est. 1RM)`;
  if (metric === "accuracy") return `${value}%`;
  if (metric === "reps") return `${value} reps`;
  return `${value} min`;
}

// A result is invalid if a number is negative, or more shots were made than attempted.
export function resultError(result) {
  if (result.skipped) return "";
  const numbers = [result.made, result.attempted, result.minutes, ...(result.sets || []).flatMap((s) => [s.reps, s.weightKg])];
  if (numbers.some((n) => n !== undefined && (!Number.isFinite(n) || n < 0))) return "Use numbers that are 0 or more.";
  if (result.metric === "accuracy" && result.made > result.attempted) return "Made cannot be more than attempted.";
  return "";
}

// 3. Totals of a finished session.
export function sessionTotals(results) {
  const totals = { volumeKg: 0, made: 0, attempted: 0, reps: 0, minutes: 0 };
  for (const result of results) {
    if (result.skipped) continue;
    if (result.metric === "strength") {
      result.sets.forEach((set) => {
        totals.volumeKg += set.reps * set.weightKg;
        totals.reps += set.reps;
      });
    }
    if (result.metric === "reps") result.sets.forEach((set) => (totals.reps += set.reps));
    if (result.metric === "accuracy") {
      totals.made += result.made;
      totals.attempted += result.attempted;
    }
    if (result.metric === "time") totals.minutes += result.minutes;
  }
  return totals;
}

// Calories ≈ MET × body weight (kg) × hours. We use the average MET of the done drills.
export function estimateCalories(results, bodyweightKg, durationMin) {
  const done = results.filter((result) => !result.skipped);
  if (done.length === 0) return 0;
  const averageMet = done.reduce((sum, result) => sum + result.met, 0) / done.length;
  return Math.round(averageMet * bodyweightKg * (durationMin / 60));
}

// 4. Personal records: the best score per drill over all earlier sessions.
// Accuracy only counts with at least 10 attempts (2/2 is not a real 100% record).
export function personalRecords(sessions) {
  const records = {};
  for (const session of sessions) {
    for (const result of session.results || []) {
      if (result.skipped || (result.metric === "accuracy" && result.attempted < 10)) continue;
      const score = scoreOf(result);
      const current = records[result.drillId];
      if (score > 0 && (!current || score > current.score)) {
        records[result.drillId] = { drillId: result.drillId, name: result.name, sport: result.sport, metric: result.metric, score, date: session.date, sessionId: session.id };
      }
    }
  }
  return records;
}

// Which results of the new session beat the old records?
export function findNewRecords(results, oldRecords) {
  return results
    .filter((result) => !result.skipped && !(result.metric === "accuracy" && result.attempted < 10))
    .map((result) => ({ result, score: scoreOf(result), previous: oldRecords[result.drillId]?.score ?? null }))
    .filter(({ score, previous }) => score > 0 && (previous === null || score > previous))
    .map(({ result, score, previous }) => ({ drillId: result.drillId, name: result.name, metric: result.metric, score, previous }));
}

// 5. Everything together: builds the session object that is saved to Firestore.
export function buildTrainingSession({ plan, results, startedAt, durationMin, rating, notes, bodyweightKg, oldRecords }) {
  return {
    planId: plan.id,
    title: plan.name,
    date: new Date().toISOString(),
    startedAt,
    durationMin,
    rating,
    notes: notes.trim(),
    sports: [...new Set(results.filter((r) => !r.skipped).map((r) => r.sport))],
    results,
    totals: sessionTotals(results),
    calories: estimateCalories(results, bodyweightKg, durationMin),
    newRecords: findNewRecords(results, oldRecords),
  };
}
