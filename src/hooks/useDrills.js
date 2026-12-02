// Hooks for the drills API (the primary entity). They connect useFetch with the service.
import { getDrill, getDrills, getDrillsByIds, toQueryString } from "../services/drillsApi";
import { useFetch } from "./useFetch";

// One page of the catalog. The old page stays visible while the next one loads.
export function useDrillList(query) {
  const key = `list?${toQueryString(query)}`;
  const { data, ...rest } = useFetch(key, () => getDrills(query), { keepPreviousData: true });
  return { drills: data?.data ?? [], meta: data?.meta, fromCache: data?.fromCache, ...rest };
}

// One drill by id (details page). Loaded separately from the list.
export function useDrill(id) {
  const { data, ...rest } = useFetch(id ? `drill/${id}` : null, () => getDrill(id));
  return { drill: data?.data ?? null, fromCache: data?.fromCache, ...rest };
}

// Several drills by id (favorites on the profile page).
export function useDrillsByIds(ids) {
  const key = ids.length ? `ids/${[...ids].sort((a, b) => a - b).join(",")}` : null;
  const { data, ...rest } = useFetch(key, () => getDrillsByIds(ids), { keepPreviousData: true });
  return { drills: key ? data?.data ?? [] : [], ...rest, loading: Boolean(key) && rest.loading };
}
