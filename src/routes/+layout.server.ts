import { dev } from "$app/env";
import { DEFAULT_LAYOUT } from "#lib/modules/keyboard/layout-registry.ts";
import {
  ensureRequestSessionId,
  getSessionId,
} from "#lib/modules/visitors/server/visitors.session.ts";
import { keyboardService } from "#lib/server/composition.ts";
import { withFallback } from "#lib/shared/server/fallback.ts";
import type { LayoutServerLoad } from "./$types";

export const trailingSlash = "always";

export const load: LayoutServerLoad = async (event) => {
  // The 404 page loads this too: probing bots must not create visitors, but
  // whoever already is one keeps their layout
  const sessionId = event.route.id
    ? ensureRequestSessionId(event, !dev)
    : getSessionId(event.cookies);
  if (!sessionId) return { layoutVariant: DEFAULT_LAYOUT };

  return {
    layoutVariant: await withFallback(
      () => keyboardService.getLayout(sessionId),
      DEFAULT_LAYOUT,
      "Loading layout settings",
    ),
  };
};
