import { bottomRowLessons } from "./catalog/bottom-row";
import { homeRowLessons } from "./catalog/home-row";
import { topRowLessons } from "./catalog/top-row";
import { wholeKeyboardLessons } from "./catalog/whole-keyboard";
import type { Lesson } from "./lesson-types";

// Goals go up by 1 WPM and 3 points of accuracy per lesson at most. Lesson 05
// repeats the goals of 04: it was the most repeated and abandoned one.
export const lessons: readonly Lesson[] = [
  ...homeRowLessons,
  ...topRowLessons,
  ...bottomRowLessons,
  ...wholeKeyboardLessons,
];
