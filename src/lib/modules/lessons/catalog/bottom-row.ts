import type { Lesson } from "../lesson-types";

export const bottomRowLessons: readonly Lesson[] = [
  {
    language: "es",
    id: "leccion-06",
    title: "Fila inferior — Izquierda",
    description:
      "Baja a la fila inferior con la mano izquierda. Las teclas q, j, k y x " +
      "son menos frecuentes, pero las necesitas para palabras como «queja».",
    keys: ["-", "q", "j", "k", "x"],
    layoutOverrides: {
      "us-dvorak-intl": { keys: [";", "q", "j", "k", "x"] },
    },
    requiredWpm: 11,
    requiredAccuracy: 82,
    exercises: [
      {
        id: "L6-E1",
        type: "words",
        content: "que jefe kilo extra justo equipo quinto",
      },
      {
        id: "L6-E2",
        type: "words",
        content: "queja jaque exquisito expedito quejar junio",
      },
      {
        id: "L6-E3",
        type: "sentences",
        content: "el jefe del equipo quiso un trato justo y exacto.",
      },
      {
        id: "L6-E4",
        type: "sentences",
        content: "la queja no es justa, que el equipo explique el contexto.",
      },
    ],
  },

  {
    language: "es",
    id: "leccion-07",
    title: "Fila inferior — Derecha",
    description:
      "Completa la fila inferior con b, m, w, v, z. Con esto tienes " +
      "acceso a todas las letras del alfabeto español.",
    keys: ["b", "m", "w", "v", "z"],
    requiredWpm: 12,
    requiredAccuracy: 84,
    exercises: [
      {
        id: "L7-E1",
        type: "words",
        content: "bien mucho vez vamos zona web hambre",
      },
      {
        id: "L7-E2",
        type: "words",
        content: "vecino brazo marzo nivel nombre bomba nieve",
      },
      {
        id: "L7-E3",
        type: "sentences",
        content: "vamos bien con mucho nombre en esa zona de la web.",
      },
      {
        id: "L7-E4",
        type: "sentences",
        content: "en marzo el vecino vio nieve en el brazo del monte.",
      },
    ],
  },
];
