import { expect, test } from "vitest";
import { normalizeUsername, usernameError } from "../convex/lib/username";

test("accepts simple usernames", () => {
  for (const name of ["burak", "jane-doe", "team42", "abc"]) expect(usernameError(name)).toBeNull();
});

test("rejects bad usernames", () => {
  expect(usernameError("ab")).toMatch(/at least 3/);
  expect(usernameError("a".repeat(31))).toMatch(/at most 30/);
  expect(usernameError("jane_doe")).toMatch(/only lowercase/);
  expect(usernameError("Jane")).toMatch(/only lowercase/);
  expect(usernameError("-jane")).toMatch(/hyphen/);
  expect(usernameError("jane-")).toMatch(/hyphen/);
});

test("rejects names that clash with app routes", () => {
  for (const name of ["dashboard", "sign-in", "onboarding", "api", "images"]) {
    expect(usernameError(name)).toMatch(/reserved/);
  }
});

test("normalizes input before checking", () => {
  expect(normalizeUsername("  Burak  ")).toBe("burak");
});
