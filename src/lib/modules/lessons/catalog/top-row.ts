import type { Lesson } from "../lesson-types";

export const topRowLessons: readonly Lesson[] = [
  {
    language: "es",
    id: "leccion-04",
    title: "Fila superior — Izquierda",
    description:
      "Sube a la fila superior con la mano izquierda. Aprende punto, coma, " +
      "ñ, p e y. La ñ es esencial para escribir en español.",
    keys: [".", ",", "ñ", "p", "y"],
    requiredWpm: 10,
    requiredAccuracy: 80,
    exercises: [
      {
        id: "L4-E1",
        type: "words",
        content: "año piña pino tipo niño punto pinta",
      },
      {
        id: "L4-E2",
        type: "words",
        content: "uña ñoño sueño dueño paño otoño piñata",
      },
      {
        id: "L4-E3",
        type: "sentences",
        content: "ese niño pinta un pino en otoño, y yo sueño en su patio.",
      },
      {
        id: "L4-E4",
        type: "sentences",
        content: "ese paño de seda es tuyo, y eso es todo.",
      },
    ],
    layoutOverrides: {
      "us-dvorak-intl": {
        description:
          "Sube a la fila superior con la mano izquierda. Aprende apóstrofo, " +
          "coma, punto, p e y. El apóstrofo es la tecla muerta de los acentos, y " +
          "la ñ se escribe con la tecla muerta ~ (Shift + la tecla a la izquierda " +
          "del 1) seguida de n.",
        keys: ["'", ",", ".", "p", "y", "ñ"],
      },
    },
  },

  {
    language: "es",
    id: "leccion-05",
    title: "Fila superior — Derecha",
    description:
      "Completa la fila superior con la mano derecha: f, g, c, h, l. " +
      "Recuerda que en Dvorak español la H está en la fila superior.",
    keys: ["f", "g", "c", "h", "l"],
    layoutOverrides: {
      "us-dvorak-intl": {
        description:
          "Completa la fila superior con la mano derecha: f, g, c, r, l. " +
          "En Dvorak US la R está en la fila superior y la H en la fila guía.",
        keys: ["f", "g", "c", "r", "l"],
      },
      "latam-dvorak-xkb": {
        description:
          "Completa la fila superior con la mano derecha: f, g, c, h, l y la " +
          "tecla muerta ´ de los acentos, a la derecha de la L. La H está en la " +
          "fila superior.",
        keys: ["f", "g", "c", "h", "l", "´"],
      },
    },
    requiredWpm: 10,
    requiredAccuracy: 80,
    exercises: [
      {
        id: "L5-E1",
        type: "words",
        content: "flor gris charla leche golf lugar claro",
      },
      {
        id: "L5-E2",
        type: "words",
        content: "lucha cine fuego gente hilo fiscal largo",
      },
      {
        id: "L5-E3",
        type: "sentences",
        content: "la gente charla con gusto en el lugar del cine.",
      },
      {
        id: "L5-E4",
        type: "sentences",
        content: "ese golf tiene un lago con flores, y la leche es fresca.",
      },
    ],
  },
];
