import { useMemo } from "react";
import { useSelector } from "react-redux";
import { selectSessions } from "../features/sessions/sessionsSlice";
import { selectProfile } from "../features/profile/profileSlice";
import { dashboardStats, filterSessions, minutesBySport, sessionsPerWeek, sessionsThisWeek, topSkills } from "../logic/stats";

// BUSINESS-LOGIC HOOK for the dashboard. All numbers are calculated from the user's real
// sessions (Redux), filtered by time range and sport. useMemo = recalculate only when needed.
export function useDashboard({ days, sport }) {
  const sessions = useSelector(selectSessions);
  const profile = useSelector(selectProfile);

  const filtered = useMemo(() => filterSessions(sessions, { days, sport }), [sessions, days, sport]);

  const stats = useMemo(
    () => ({
      ...dashboardStats(filtered),
      bySport: minutesBySport(filtered),
      perWeek: sessionsPerWeek(filterSessions(sessions, { sport })),
      skills: topSkills(filtered),
      thisWeek: sessionsThisWeek(sessions),
      weeklyGoal: profile?.weeklyGoal ?? 3,
    }),
    [filtered, sessions, sport, profile],
  );

  return { stats, recent: filtered.slice(0, 5), isEmpty: sessions.length === 0 };
}
