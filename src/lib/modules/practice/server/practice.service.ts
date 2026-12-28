import type { VisitorsRepository } from "../../visitors/server/visitors.ports";
import type { PracticeRepository, PracticeService } from "./practice.ports";

interface Dependencies {
  practice: PracticeRepository;
  visitors: VisitorsRepository;
}

export function makePracticeService({
  practice,
  visitors,
}: Dependencies): PracticeService {
  return {
    async saveResult(visitorId, language, { wpm, accuracy, elapsedTime }) {
      await visitors.ensure(visitorId);
      await practice.create(visitorId, {
        language,
        wpm,
        accuracy,
        durationSeconds: Math.round(elapsedTime / 1000),
      });
    },
  };
}
