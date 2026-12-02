// Service for the drills API. Components do not call it directly —
// they use the hooks in src/hooks/useDrills.js.
import { fakeFetch } from "./fakeServer";
import { cachedRequest } from "./requestCache";

/**
 * @typedef {Object} Drill                        — one record of the primary entity
 * @property {number} id
 * @property {string} name
 * @property {"Gym"|"Basketball"|"Football"} sport
 * @property {string} skill        e.g. "Chest", "Shooting", "Goalkeeping"
 * @property {string} equipment    e.g. "Barbell", "Ball & hoop", "Cones"
 * @property {"Beginner"|"Intermediate"|"Advanced"} difficulty
 * @property {"Low"|"Medium"|"High"} intensity
 * @property {"Solo"|"Partner"|"Team"} players
 * @property {"strength"|"accuracy"|"reps"|"time"} metric   how results are logged
 * @property {number} durationMin  typical duration
 * @property {number} met          energy cost (MET) used for calories
 * @property {Object} target       default target, e.g. { sets, reps, weightKg } or { attempts }
 * @property {number} popularity   0–100
 * @property {number} rating       1–5
 * @property {string} description
 * @property {string[]} instructions
 * @property {string[]} tips
 */

export const DEFAULT_QUERY = {
  q: "", sport: "", skill: "", equipment: "", difficulty: "", intensity: "", players: "",
  sort: "name", order: "asc", page: 1, limit: 12,
};

/**
 * Turns a query object into a query string. Default values are left out and the search
 * text is trimmed + lower-cased, so "Squat " and "squat" give the same string —
 * the same cache key, which means no duplicate request.
 */
export function toQueryString(query) {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULT_QUERY)) {
    let value = query[key] ?? DEFAULT_QUERY[key];
    if (key === "q") value = value.trim().toLowerCase();
    if (value !== "" && value !== DEFAULT_QUERY[key]) params.set(key, value);
  }
  return params.toString();
}

/** GET /drills?… → { data: Drill[], meta: { total, page, limit, totalPages }, fromCache } */
export function getDrills(query) {
  const queryString = toQueryString(query);
  return cachedRequest(`list?${queryString}`, () => fakeFetch(`/drills?${queryString}`));
}

/** GET /drills/:id → { data: Drill, fromCache }. Fails with status 404 for an unknown id. */
export function getDrill(id) {
  return cachedRequest(`drill/${id}`, () => fakeFetch(`/drills/${encodeURIComponent(id)}`));
}

/** GET /drills?ids=1,2,3 → several drills at once (favorites on the profile). */
export function getDrillsByIds(ids) {
  const list = [...ids].sort((a, b) => a - b).join(",");
  return cachedRequest(`ids/${list}`, () => fakeFetch(`/drills?ids=${list}&limit=48`));
}
