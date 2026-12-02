// Dashboard statistics, calculated from the user's real sessions (pure functions).

const DAY = 24 * 60 * 60 * 1000;

// Keeps the sessions of the last `days` days (0 = all time) and of one sport ("" = all).
export function filterSessions(sessions, { days = 0, sport = "" } = {}) {
  const from = days ? Date.now() - days * DAY : 0;
  return sessions.filter(
    (session) => new Date(session.date).getTime() >= from && (!sport || session.sports.includes(sport)),
  );
}

function startOfWeek(date) {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7)); // Monday
  return day;
}

export function sessionsThisWeek(sessions) {
  const monday = startOfWeek(new Date()).getTime();
  return sessions.filter((session) => new Date(session.date).getTime() >= monday).length;
}

// Minutes per sport. A training with 2 basketball drills and 1 gym drill gives
// 2/3 of its minutes to Basketball and 1/3 to Gym.
export function minutesBySport(sessions) {
  const result = { Gym: 0, Basketball: 0, Football: 0 };
  for (const session of sessions) {
    if (session.type === "game") {
      result[session.game.sport] += session.durationMin;
      continue;
    }
    const done = session.results.filter((r) => !r.skipped);
    done.forEach((r) => (result[r.sport] += session.durationMin / done.length));
  }
  return Object.entries(result).map(([label, value]) => ({ label, value: Math.round(value) }));
}

// Number of sessions in each of the last 8 weeks (oldest first).
export function sessionsPerWeek(sessions, weeks = 8) {
  const thisMonday = startOfWeek(new Date());
  return Array.from({ length: weeks }, (_, index) => {
    const start = new Date(thisMonday);
    start.setDate(start.getDate() - (weeks - 1 - index) * 7);
    const end = start.getTime() + 7 * DAY;
    const count = sessions.filter((s) => {
      const time = new Date(s.date).getTime();
      return time >= start.getTime() && time < end;
    }).length;
    return { label: start.toLocaleDateString(undefined, { day: "numeric", month: "short" }), value: count };
  });
}

// How many times each skill was trained (top 6).
export function topSkills(sessions) {
  const counts = {};
  sessions.forEach((session) =>
    (session.results || []).filter((r) => !r.skipped).forEach((r) => {
      const key = `${r.sport}|${r.skill}`;
      counts[key] = (counts[key] || 0) + 1;
    }),
  );
  return Object.entries(counts)
    .map(([key, value]) => {
      const [sport, skill] = key.split("|");
      return { label: `${skill} (${sport})`, sport, skill, value };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

// All dashboard numbers in one object.
export function dashboardStats(sessions) {
  const trainings = sessions.filter((s) => s.type === "training");
  const games = sessions.filter((s) => s.type === "game");
  const made = trainings.reduce((sum, s) => sum + s.totals.made, 0);
  const attempted = trainings.reduce((sum, s) => sum + s.totals.attempted, 0);
  const minutes = sessions.reduce((sum, s) => sum + s.durationMin, 0);

  return {
    sessionCount: sessions.length,
    hours: Math.round((minutes / 60) * 10) / 10,
    calories: sessions.reduce((sum, s) => sum + (s.calories || 0), 0),
    volumeKg: trainings.reduce((sum, s) => sum + s.totals.volumeKg, 0),
    accuracy: attempted ? Math.round((made / attempted) * 100) : null,
    made,
    attempted,
    records: trainings.reduce((sum, s) => sum + s.newRecords.length, 0),
    wins: games.filter((g) => g.game.outcome === "Win").length,
    draws: games.filter((g) => g.game.outcome === "Draw").length,
    losses: games.filter((g) => g.game.outcome === "Loss").length,
  };
}
