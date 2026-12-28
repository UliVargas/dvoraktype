import type { Quote } from "./quote-types";
import { classicQuotes } from "./quotes/classics";
import { filmQuotes } from "./quotes/films";
import { modernQuotes } from "./quotes/modern";
import { proverbQuotes } from "./quotes/proverbs";
import { worldQuotes } from "./quotes/world";

export const quotes: readonly Quote[] = [
  ...classicQuotes,
  ...modernQuotes,
  ...worldQuotes,
  ...filmQuotes,
  ...proverbQuotes,
];

const pick = (from: readonly Quote[]): Quote =>
  from[Math.floor(Math.random() * from.length)];

export const randomQuote = (): Quote => pick(quotes);

/**
 * Deals the phrases after `first` in random order, each one once before any
 * comes back. They are told apart by their text: `first` is a copy when it
 * comes from the server.
 */
export function makeQuoteDeck(
  first: Quote,
  list: readonly Quote[] = quotes,
): () => Quote {
  const without = (quote: Quote, from: readonly Quote[]) =>
    from.filter(({ text }) => text !== quote.text);

  let last = first;
  let left = without(first, list);
  return () => {
    if (left.length === 0) left = without(last, list);
    last = pick(left);
    left = without(last, left);
    return last;
  };
}
