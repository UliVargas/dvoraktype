import { describe, expect, it } from "vitest";
import type { LayoutVariant } from "./keyboard-types";
import { keysToPress } from "./keys-to-press";

const marks = (variant: LayoutVariant, char: string) =>
  Object.fromEntries(keysToPress(variant, char));

describe("keysToPress", () => {
  it("marks a key with the finger that presses it", () => {
    expect(marks("es-dvorak-xkb", "a")).toEqual({ KeyA: "left-pinky" });
    expect(marks("es-dvorak-xkb", " ")).toEqual({ Space: "thumb" });
  });

  it.each(["A", "O", "E", "U", "I", "Ñ", "P", "Y", "Q", "J", "K", "X"])(
    "marks the right Shift for %s, typed with the left hand",
    (char) => {
      expect(marks("es-dvorak-xkb", char)).toMatchObject({
        ShiftRight: "right-pinky",
      });
      expect(marks("es-dvorak-xkb", char)).not.toHaveProperty("ShiftLeft");
    },
  );

  it.each([..."FGCHLDRTNSBMWVZ"])(
    "marks the left Shift for %s, typed with the right hand",
    (char) => {
      expect(marks("es-dvorak-xkb", char)).toMatchObject({
        ShiftLeft: "left-pinky",
      });
      expect(marks("es-dvorak-xkb", char)).not.toHaveProperty("ShiftRight");
    },
  );

  it("marks the dead key, the vowel and the Shift that either needs", () => {
    expect(Object.keys(marks("es-dvorak-xkb", "é"))).toEqual(["Quote", "KeyD"]);
    // ¨ is Shift + ´ (right hand); Á shifts the vowel (left hand)
    expect(marks("es-dvorak-xkb", "ü")).toMatchObject({
      ShiftLeft: "left-pinky",
    });
    expect(marks("es-dvorak-xkb", "Á")).toMatchObject({
      ShiftRight: "right-pinky",
    });
  });

  it("marks nothing for a character without a direct key", () => {
    expect(marks("us-dvorak-intl", "¿")).toEqual({});
    expect(marks("us-dvorak-intl", "")).toEqual({});
  });
});
