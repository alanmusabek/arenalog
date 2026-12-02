import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { configureFakeServer, fakeFetch } from "../src/services/fakeServer";
import { toQueryString } from "../src/services/drillsApi";

const drills = JSON.parse(readFileSync("public/api/drills.json", "utf8"));

beforeAll(() => configureFakeServer({ minDelay: 0, maxDelay: 0, errorRate: 0, database: drills }));

describe("fake drills API", () => {
  it("has at least 100 drills in 3 sports", () => {
    expect(drills.length).toBeGreaterThanOrEqual(100);
    expect(new Set(drills.map((d) => d.sport))).toEqual(new Set(["Gym", "Basketball", "Football"]));
  });

  it("returns one page with paging info", async () => {
    const result = await fakeFetch("/drills?limit=6&page=2");
    expect(result.data).toHaveLength(6);
    expect(result.meta).toMatchObject({ page: 2, limit: 6, total: drills.length });
  });

  it("filters on the server by several fields at once", async () => {
    const { data } = await fakeFetch("/drills?sport=Basketball&skill=Shooting&difficulty=Advanced&limit=48");
    expect(data.length).toBeGreaterThan(0);
    data.forEach((d) => expect(d).toMatchObject({ sport: "Basketball", skill: "Shooting", difficulty: "Advanced" }));
  });

  it("searches by text, case-insensitive", async () => {
    const { data } = await fakeFetch("/drills?q=SQUAT&limit=48");
    expect(data.length).toBeGreaterThan(1);
    data.forEach((d) => expect(`${d.name} ${d.skill} ${d.equipment}`.toLowerCase()).toContain("squat"));
  });

  it("sorts by popularity, descending", async () => {
    const { data } = await fakeFetch("/drills?sort=popularity&order=desc&limit=10");
    const values = data.map((d) => d.popularity);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });

  it("loads one drill by id and rejects unknown ids with 404", async () => {
    const { data } = await fakeFetch("/drills/5");
    expect(data.id).toBe(5);
    await expect(fakeFetch("/drills/99999")).rejects.toMatchObject({ status: 404 });
    await expect(fakeFetch("/drills/abc")).rejects.toMatchObject({ status: 404 });
  });

  it("builds the same query string for the same search (no duplicate requests)", () => {
    expect(toQueryString({ q: " Squat ", sport: "Gym" })).toBe(toQueryString({ q: "squat", sport: "Gym", page: 1 }));
    expect(toQueryString({})).toBe("");
  });
});
