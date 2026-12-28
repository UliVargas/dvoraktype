import type { FreePracticeResult } from "./practice.entity";

export interface PracticeRepository {
  create(visitorId: string, result: FreePracticeResult): Promise<void>;
}

export interface PracticeService {
  saveResult(
    visitorId: string,
    language: string,
    stats: { wpm: number; accuracy: number; elapsedTime: number },
  ): Promise<void>;
}
