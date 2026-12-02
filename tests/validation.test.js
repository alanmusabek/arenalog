import { describe, expect, it } from "vitest";
import { validatePlan, validateSignup } from "../src/logic/validation";

const good = { name: "Alan", email: "alan@example.com", password: "Strong#123", confirm: "Strong#123" };

describe("signup validation", () => {
  it("accepts a valid form", () => {
    expect(validateSignup(good)).toEqual({});
  });

  it.each([
    ["short1!", "8 characters"],
    ["NoNumbers!!", "number"],
    ["NoSpecial123", "special"],
  ])("rejects the password %s (%s)", (password) => {
    expect(validateSignup({ ...good, password, confirm: password }).password).toBeDefined();
  });

  it("checks the email and the confirmation", () => {
    const errors = validateSignup({ ...good, email: "not-an-email", confirm: "Other#123" });
    expect(errors.email).toBeDefined();
    expect(errors.confirm).toBe("Passwords do not match.");
  });
});

describe("plan validation", () => {
  it("needs a name, a goal and at least one drill", () => {
    const errors = validatePlan({ name: "x", goal: "", notes: "", items: [] });
    expect(Object.keys(errors).sort()).toEqual(["goal", "items", "name"]);
  });

  it("checks the targets", () => {
    const item = { name: "Bench", target: { sets: 0, reps: 5, weightKg: 60 } };
    expect(validatePlan({ name: "Leg day", goal: "Strength", notes: "", items: [item] }).items).toMatch(/Bench/);
  });
});
