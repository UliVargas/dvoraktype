import type { LayoutVariant } from "../keyboard-types";

export interface LayoutPreferenceRepository {
  /** The stored value as is: it may name a variant that no longer exists. */
  find(visitorId: string): Promise<string | undefined>;
  save(visitorId: string, variant: LayoutVariant): Promise<void>;
}

export interface KeyboardService {
  /** The visitor's layout, or the default when none valid is stored. */
  getLayout(visitorId: string): Promise<LayoutVariant>;
  setLayout(visitorId: string, variant: LayoutVariant): Promise<void>;
}
