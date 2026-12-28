import { describe, expect, it } from "vitest";
import { nextMenuIndex } from "./menu-navigation";

describe("nextMenuIndex", () => {
  it.each([
    ["ArrowDown", 0, 1],
    ["ArrowDown", 2, 0],
    ["ArrowUp", 0, 2],
    ["ArrowUp", 2, 1],
    ["Home", 1, 0],
    ["End", 0, 2],
    ["ArrowDown", -1, 0],
    ["ArrowUp", -1, 2],
  ] as const)("%s from %i goes to %i of 3", (key, current, expected) => {
    expect(nextMenuIndex(key, current, 3)).toBe(expected);
  });

  it("ignores other keys", () => {
    expect(nextMenuIndex("a", 1, 3)).toBeUndefined();
  });
});
