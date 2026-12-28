import { z } from "zod";
import { MAX_ACCURACY, MAX_WPM } from "../typing-limits";

// Results arrive as form fields, hence the coercion

export const wpmSchema = z.coerce.number().int().min(0).max(MAX_WPM);
export const accuracySchema = z.coerce.number().int().min(0).max(MAX_ACCURACY);
