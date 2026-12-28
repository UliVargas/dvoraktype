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
      "Envía una sugerencia o reporta un error de DvorakType. No pedimos tu nombre ni tu correo.",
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

    const ip = clientIp(
      request.headers.get("x-forwarded-for") ?? undefined,
      getClientAddress(),
      TRUSTED_PROXY_HOPS,
    );
    try {
      await feedbackService.submit({ visitorId, ip }, form.data);
    } catch (error) {
      const failure = toFailure(error, appError("FEEDBACK_NOT_SAVED"));
      return fail(failure.status, { error: failure.message });
    }
    return { success: true };
  },
};
