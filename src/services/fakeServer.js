// THE FAKE BACKEND (an extended version of the course Fake API).
//
// It works like a small REST server with two endpoints:
//   GET /drills?q=&sport=&skill=&equipment=&difficulty=&intensity=&players=&sort=&order=&page=&limit=&ids=
//   GET /drills/:id
//
// The "database" is the file public/api/drills.json (130 drills). It is downloaded with a
// real network request on every call, so the service worker can cache it and the catalog
// keeps working offline. Search, filters, sorting and paging happen HERE ("on the server") —
// React components only ever receive one ready page.
//
// Every call returns a Promise after a random delay and sometimes fails on purpose,
// so loading states, errors and out-of-order answers really happen in the app.

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status; // 0 = offline, 404 = not found, 500 = server error
  }
}

const settings = {
  minDelay: 250,
  maxDelay: 900,
  errorRate: 0.03, // 3% of requests fail
  database: null, // tests put an array here instead of downloading drills.json
};

// Tests use this to switch off the delay and the random errors.
export function configureFakeServer(changes) {
  Object.assign(settings, changes);
}

const FILTERS = ["sport", "skill", "equipment", "difficulty", "intensity", "players"];
const DIFFICULTY_ORDER = { Beginner: 1, Intermediate: 2, Advanced: 3 };
const SORTS = {
  name: (a, b) => a.name.localeCompare(b.name),
  popularity: (a, b) => a.popularity - b.popularity,
  rating: (a, b) => a.rating - b.rating,
  duration: (a, b) => a.durationMin - b.durationMin,
  difficulty: (a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty],
};

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Downloads the database. `fromCache` is true when the service worker answered offline.
async function loadDatabase() {
  if (settings.database) return { rows: settings.database, fromCache: false };
  try {
    const response = await fetch(new URL("api/drills.json", document.baseURI));
    if (!response.ok) throw new Error();
    const rows = await response.json();
    return { rows, fromCache: response.headers.get("X-From-Cache") === "true" };
  } catch {
    if (!navigator.onLine) throw new ApiError("You are offline and this data is not saved on this device yet.", 0);
    throw new ApiError("The server is not available. Please try again.", 500);
  }
}

function listDrills(rows, params) {
  const search = (params.get("q") || "").trim().toLowerCase();
  const ids = params.get("ids") ? params.get("ids").split(",").map(Number) : null;

  // 1. Search + filters
  let result = rows.filter((drill) => {
    if (ids && !ids.includes(drill.id)) return false;
    if (FILTERS.some((field) => params.get(field) && drill[field] !== params.get(field))) return false;
    const text = `${drill.name} ${drill.skill} ${drill.equipment}`.toLowerCase();
    return text.includes(search);
  });

  // 2. Sorting (unknown sort names fall back to "name")
  const compare = SORTS[params.get("sort")] || SORTS.name;
  const direction = params.get("order") === "desc" ? -1 : 1;
  result = result.sort((a, b) => compare(a, b) * direction || a.id - b.id);

  // 3. Pagination
  const limit = Math.min(48, Math.max(1, Number(params.get("limit")) || 12));
  const totalPages = Math.max(1, Math.ceil(result.length / limit));
  const page = Math.min(totalPages, Math.max(1, Number(params.get("page")) || 1));

  return {
    data: result.slice((page - 1) * limit, page * limit),
    meta: { total: result.length, page, limit, totalPages },
  };
}

// Use it like fetch(): fakeFetch("/drills?sport=Gym&page=2")
export async function fakeFetch(path) {
  await wait(settings.minDelay + Math.random() * (settings.maxDelay - settings.minDelay));
  if (Math.random() < settings.errorRate) {
    throw new ApiError("The server could not finish the request. Please try again.", 500);
  }

  const url = new URL(path, "https://fake.api");
  const [resource, id] = url.pathname.split("/").filter(Boolean); // "/drills/15" -> ["drills", "15"]
  if (resource !== "drills") throw new ApiError("Unknown endpoint.", 404);

  const { rows, fromCache } = await loadDatabase();

  if (id === undefined) return { ...listDrills(rows, url.searchParams), fromCache };

  const drill = rows.find((row) => row.id === Number(id));
  if (!drill) throw new ApiError("This drill does not exist. The link may be wrong.", 404);
  return { data: drill, fromCache };
}
