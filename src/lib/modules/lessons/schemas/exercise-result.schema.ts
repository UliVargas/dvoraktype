import { z } from "zod";
import {
  accuracySchema,
  wpmSchema,
} from "../../typing/schemas/typing-result.schema";

export const exerciseResultSchema = z.object({
  lessonId: z.string().min(1),
  exerciseId: z.string().min(1),
  wpm: wpmSchema,
  accuracy: accuracySchema,
});
