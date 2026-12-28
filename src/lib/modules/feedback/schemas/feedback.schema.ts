import { z } from "zod";

export const feedbackSchema = z.object({
  type: z.enum(["suggestion", "bug", "other"]),
  message: z
    .string()
    .min(10, "El mensaje debe tener al menos 10 caracteres.")
    .max(2000, "El mensaje no puede superar los 2000 caracteres."),
  // Honeypot: hidden from people, filled in by naive bots
  website: z.string().optional(),
});

export function isHoneypotFilled(data: { website?: string }): boolean {
  return !!data.website;
}
