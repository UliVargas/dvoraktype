import { expect, it } from "vitest";
import {
  ACCURACY_CHECK_MAX,
  WPM_CHECK_MAX,
} from "../../shared/server/database/schema";
import { MAX_ACCURACY, MAX_WPM } from "./typing-limits";

it("validates the same ranges the database enforces", () => {
  expect([MAX_WPM, MAX_ACCURACY]).toEqual([WPM_CHECK_MAX, ACCURACY_CHECK_MAX]);
});
