import { describe, expect, it } from "vitest";
import {
  getLayoutDefinition,
  getKeyCodesForChar,
} from "../keyboard/layout-registry";
import { makeQuoteDeck, quotes } from "./quote-deck";

const draw = (count: number, next: () => unknown) =>
  Array.from({ length: count }, next);

describe("makeQuoteDeck", () => {
  it("goes through every phrase before repeating one", () => {
    const [first] = quotes;
    const next = makeQuoteDeck(first);
    const seen = [first, ...draw(quotes.length - 1, next)];
    expect(new Set(seen).size).toBe(quotes.length);
  });

  it("never repeats a phrase right after itself when it starts over", () => {
    const list = quotes.slice(0, 2);
    const next = makeQuoteDeck(list[0], list);
    const seen = draw(40, next);
    seen.forEach((quote, i) => expect(quote).not.toBe(seen[i + 1]));
  });

  it("recognises the first phrase after it travelled from the server", () => {
    const next = makeQuoteDeck({ ...quotes[0] });
    expect(draw(quotes.length - 1, next)).not.toContain(quotes[0]);
  });
});

describe("the phrases", () => {
  it("are plenty, and none is there twice", () => {
    expect(quotes.length).toBeGreaterThan(140);
    expect(new Set(quotes.map((quote) => quote.text)).size).toBe(quotes.length);
  });

  it("are long enough to measure and short enough to finish", () => {
    const wrong = quotes.filter(
      ({ text }) => text.length < 40 || text.length > 260,
    );
    expect(wrong).toEqual([]);
  });

  it("can be typed whole in Spanish Dvorak", () => {
    const missing = quotes.filter(({ text }) =>
      [...text].some(
        (char) => getKeyCodesForChar("es-dvorak-xkb", char).length === 0,
      ),
    );
    expect(getLayoutDefinition("es-dvorak-xkb").unsupportedChars).toEqual([]);
    expect(missing).toEqual([]);
  });

  it("all say where they come from", () => {
    expect(quotes.filter(({ source }) => !source.trim())).toEqual([]);
  });
});
