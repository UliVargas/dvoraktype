import { describe, expect, it } from "vitest";
import { DEFAULT_LAYOUT } from "../layout-registry";
import { makeKeyboardService } from "./keyboard.service";

function setup(stored?: string) {
  const values = new Map<string, string>();
  if (stored) values.set("a", stored);
  const known: string[] = [];
  const service = makeKeyboardService({
    visitors: { ensure: async (id) => void known.push(id) },
    preferences: {
      find: async (id) => values.get(id),
      save: async (id, variant) => {
        if (!known.includes(id)) throw new Error("unknown visitor");
        values.set(id, variant);
      },
    },
  });
  return service;
}

describe("keyboard service", () => {
  it.each([
    ["nothing is stored", undefined],
    ["the stored variant no longer exists", "removed-variant"],
  ])("uses the default layout when %s", async (_case, stored) => {
    expect(await setup(stored).getLayout("a")).toBe(DEFAULT_LAYOUT);
  });

  it("remembers the chosen layout of a visitor it didn't know", async () => {
    const service = setup();
    await service.setLayout("a", "us-dvorak-intl");
    expect(await service.getLayout("a")).toBe("us-dvorak-intl");
  });
});
