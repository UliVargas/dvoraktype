import { z } from "zod";
import { LAYOUT_VARIANT_IDS } from "../layout-registry";

/** The body of POST /api/layout. */
export const layoutSchema = z.object({ variant: z.enum(LAYOUT_VARIANT_IDS) });
