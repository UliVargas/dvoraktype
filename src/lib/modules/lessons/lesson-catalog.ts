import { bottomRowLessons } from "./catalog/bottom-row";
import { homeRowLessons } from "./catalog/home-row";
import { topRowLessons } from "./catalog/top-row";
import { wholeKeyboardLessons } from "./catalog/whole-keyboard";
import type { Lesson } from "./lesson-types";

// The texts are written for Spanish Dvorak (es-dvorak-xkb). `layoutOverrides`
// rewrites only what differs in the other layouts; lessonForLayout applies it.
//
// An exercise only uses keys taught in its lesson or in an earlier one.
//
// Goals go up by 1 WPM and 3 points of accuracy per lesson at most. Lesson 05
// repeats the goals of 04: it was the most repeated and abandoned one.
export const lessons: readonly Lesson[] = [
  ...homeRowLessons,
  ...topRowLessons,
  ...bottomRowLessons,
  ...wholeKeyboardLessons,
];
