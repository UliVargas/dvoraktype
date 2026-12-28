import { dev } from "$app/env";
import { fail } from "@sveltejs/kit";
import {
  feedbackSchema,
  isHoneypotFilled,
} from "#lib/modules/feedback/schemas/feedback.schema.ts";
import { ensureRequestSessionId } from "#lib/modules/visitors/server/visitors.session.ts";
import { feedbackService } from "#lib/server/composition.ts";
import { appError } from "#lib/server/errors.ts";
import { toFailure } from "#lib/shared/server/errors/app-error.ts";
import {
  clientIp,
  parseTrustedProxyHops,
} from "#lib/shared/server/http/forwarded-headers.ts";
import type { Actions, PageServerLoad } from "./$types";

// Proxies in front of the app that append to X-Forwarded-For (Railway's edge: 1)
const TRUSTED_PROXY_HOPS = parseTrustedProxyHops(
  process.env.TRUSTED_PROXY_HOPS,
  (message) => console.warn(message),
);

export const load: PageServerLoad = () => ({
  seo: {
    title: "Sugerencias | DvorakType",
    description:
      "Envía tus sugerencias, reporta bugs y ayúdanos a mejorar DvorakType. Tu feedback es anónimo y muy valioso.",
  },
});

export const actions: Actions = {
  default: async (event) => {
    const { request, getClientAddress } = event;
    const form = feedbackSchema.safeParse(
      Object.fromEntries(await request.formData()),
    );
    if (!form.success) {
      const issue = form.error.issues.find(({ path }) => path[0] === "message");
      return fail(400, { error: issue?.message ?? "Revisa los datos." });
    }

    const visitorId = ensureRequestSessionId(event, !dev);
    // Pretend success so bots don't learn to skip the hidden field
    if (isHoneypotFilled(form.data)) return { success: true };

    const xForwardedFor = request.headers.get("x-forwarded-for");
    const ip = clientIp(
      xForwardedFor ?? undefined,
      getClientAddress(),
      TRUSTED_PROXY_HOPS,
    );
    try {
      await feedbackService.submit({ visitorId, ip }, form.data);
    } catch (error) {
      const failure = toFailure(error, appError("FEEDBACK_NOT_SAVED"));
      return fail(failure.status, { error: failure.message });
    }

    // TEMPORARY (2026-10-28): find out which X-Forwarded-For entry Railway's
    // edge leaves for the client, to confirm TRUSTED_PROXY_HOPS. Remove once known.
    // Logged after the rate limit, so at most 5 lines per client and hour.
    console.log(
      "[ip-diagnostic]",
      JSON.stringify({
        xForwardedFor,
        xRealIp: request.headers.get("x-real-ip"),
        chosenIp: ip,
      }),
    );
    return { success: true };
  },
};
