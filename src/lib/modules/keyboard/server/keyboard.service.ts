import type { VisitorsRepository } from "../../visitors/server/visitors.ports";
import { DEFAULT_LAYOUT, isLayoutVariant } from "../layout-registry";
import type {
  KeyboardService,
  LayoutPreferenceRepository,
} from "./keyboard.ports";

interface Dependencies {
  preferences: LayoutPreferenceRepository;
  visitors: VisitorsRepository;
}

export function makeKeyboardService({
  preferences,
  visitors,
}: Dependencies): KeyboardService {
  return {
    async getLayout(visitorId) {
      await visitors.ensure(visitorId);
      const stored = await preferences.find(visitorId);
      return stored && isLayoutVariant(stored) ? stored : DEFAULT_LAYOUT;
    },
    async setLayout(visitorId, variant) {
      await visitors.ensure(visitorId);
      await preferences.save(visitorId, variant);
    },
  };
}
