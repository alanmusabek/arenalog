import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { DEFAULT_QUERY } from "../services/drillsApi";
import { ALL_SKILLS, DIFFICULTIES, EQUIPMENT, INTENSITIES, PAGE_SIZES, PLAYERS, SKILLS, SORT_OPTIONS, SPORTS } from "../services/drillOptions";
import { useDebounce } from "./useDebounce";

// Allowed values for every URL parameter. Anything else in the URL is ignored.
const ALLOWED = {
  sport: SPORTS,
  skill: ALL_SKILLS,
  equipment: EQUIPMENT,
  difficulty: DIFFICULTIES,
  intensity: INTENSITIES,
  players: PLAYERS,
  sort: SORT_OPTIONS.map((option) => option.value),
  order: ["asc", "desc"],
};

// URL (?sport=Gym&page=2) -> a clean query object with all keys.
function readQuery(searchParams) {
  const query = { ...DEFAULT_QUERY, q: searchParams.get("q") || "" };
  for (const [key, allowed] of Object.entries(ALLOWED)) {
    const value = searchParams.get(key);
    if (allowed.includes(value)) query[key] = value;
  }
  query.page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
  const limit = Number(searchParams.get("limit"));
  if (PAGE_SIZES.includes(limit)) query.limit = limit;
  return query;
}

// Query object -> URL parameters. Default values are left out to keep the URL short.
function writeQuery(query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== "" && value !== DEFAULT_QUERY[key]) params.set(key, value);
  }
  return params;
}

// The URL is the single source of truth for search, filters, sorting and paging.
// So a refresh, a shared link and the Back/Forward buttons all keep the same results.
export function useDrillFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => readQuery(searchParams), [searchParams]);

  // Changes some values. Every change except paging goes back to page 1.
  const update = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParams(
        (current) => {
          const next = { ...readQuery(current), page: 1, ...changes };
          // A skill from another sport makes no sense: "Chest" + "Football" -> clear the skill.
          if (next.sport && next.skill && !SKILLS[next.sport].includes(next.skill)) next.skill = "";
          return writeQuery(next);
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  const clear = useCallback(() => setSearchParams(new URLSearchParams()), [setSearchParams]);

  // The search box has its own local state (what the user is typing right now).
  // Only the debounced value goes into the URL — and triggers a request.
  const [searchText, setSearchText] = useState(query.q);
  const debouncedSearch = useDebounce(searchText, 400);

  useEffect(() => {
    if (debouncedSearch.trim() !== query.q) update({ q: debouncedSearch.trim() }, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // The URL changed from outside (Back button, "Clear filters"): show its value in the box.
  useEffect(() => {
    if (query.q !== debouncedSearch.trim()) setSearchText(query.q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.q]);

  const activeFilterCount = ["sport", "skill", "equipment", "difficulty", "intensity", "players"].filter((key) => query[key]).length;

  return { query, update, clear, searchText, setSearchText, activeFilterCount };
}
