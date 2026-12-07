import { NONE, type ResourceDef } from "./resources";

/** Minimal shape of the Supabase filter builder methods we use. */
type Filterable<T> = {
  eq(column: string, value: string): T;
  is(column: string, value: null): T;
  or(filters: string): T;
};

/** Apply a resource's filters and search to a query, from URL search params. */
export function applyListFilters<T extends Filterable<T>>(query: T, resource: ResourceDef, get: (key: string) => string | null | undefined): T {
  let q = query;
  for (const f of resource.filters ?? []) {
    const v = get(f.param);
    if (!v) continue;
    q = v === NONE ? q.is(f.column, null) : q.eq(f.column, v);
  }
  const term = get("q")?.replace(/[%,()*\\]/g, " ").trim();
  if (term && resource.searchColumns?.length) q = q.or(resource.searchColumns.map((c) => `${c}.ilike.%${term}%`).join(","));
  return q;
}
