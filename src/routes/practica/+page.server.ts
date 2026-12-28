import { getRandomQuote } from "#lib/modules/practice/quotes.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = () => ({
  // Chosen here so the server and the browser render the same one
  firstQuote: getRandomQuote("es"),
  seo: {
    title: "Práctica libre de Dvorak | DvorakType",
    description:
      "Practica mecanografía Dvorak en español de forma libre y continua. Mejora tu WPM y precisión con textos reales.",
  },
});
