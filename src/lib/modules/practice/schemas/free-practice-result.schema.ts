import { z } from "zod";
import {
  accuracySchema,
  wpmSchema,
} from "../../typing/schemas/typing-result.schema";

const MAX_ELAPSED_MS = 60 * 60 * 1000;

export const freePracticeResultSchema = z.object({
  wpm: wpmSchema,
  accuracy: accuracySchema,
  elapsedTime: z.coerce.number().int().min(0).max(MAX_ELAPSED_MS),
});
