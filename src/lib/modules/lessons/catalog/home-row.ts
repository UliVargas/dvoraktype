import type { Lesson } from "../lesson-types";

export const homeRowLessons: readonly Lesson[] = [
  {
    language: "es",
    id: "leccion-00",
    title: "Introducción al Dvorak",
    summary:
      "Las vocales van en la mano izquierda y las consonantes más usadas, en la derecha.",
    headline: "Tus dedos descansan en la fila guía.",
    description:
      "¡Bienvenido! El teclado Dvorak está diseñado para la eficiencia. " +
      'A diferencia del QWERTY, tus dedos descansan en la "Fila Guía" (Home Row). ' +
      "Ahí encontrarás todas las vocales en la mano izquierda (A O E U I) y las " +
      'consonantes más usadas en la derecha (D R T N S). Arriba está la "Fila Superior" ' +
      '(Top Row) y abajo la "Fila Inferior" (Bottom Row). ' +
      "Este primer ejercicio te servirá para ubicar tus dedos en la Fila Guía.",
    keys: ["a", "o", "e", "u", "i", "d", "r", "t", "n", "s"],
    requiredWpm: 6,
    requiredAccuracy: 70,
    exercises: [
      {
        id: "L0-E1",
        type: "letters",
        content: "aoeui drtns aoeui drtns",
      },
    ],
    layoutOverrides: {
      "us-dvorak-intl": {
        description:
          "¡Bienvenido! El teclado Dvorak está diseñado para la eficiencia. " +
          'A diferencia del QWERTY, tus dedos descansan en la "Fila Guía" (Home Row). ' +
          "Ahí encontrarás todas las vocales en la mano izquierda (A O E U I) y las " +
          'consonantes más usadas en la derecha (D H T N S). Arriba está la "Fila Superior" ' +
          '(Top Row) y abajo la "Fila Inferior" (Bottom Row). ' +
          "Este primer ejercicio te servirá para ubicar tus dedos en la Fila Guía.",
        keys: ["a", "o", "e", "u", "i", "d", "h", "t", "n", "s"],
        exercises: { "L0-E1": "aoeui dhtns aoeui dhtns" },
      },
    },
  },

  {
    language: "es",
    id: "leccion-01",
    title: "Fila guía — Centro",
    description:
      "Primeros pasos con las seis teclas centrales de la fila guía. " +
      "Estas son las teclas donde descansan tus dedos índice y medio.",
    keys: ["e", "u", "i", "d", "r", "t"],
    requiredWpm: 7,
    requiredAccuracy: 73,
    exercises: [
      {
        id: "L1-E1",
        type: "letters",
        content: "eui drt riu etr dei tur ute rid",
      },
      {
        id: "L1-E2",
        type: "letters",
        content: "edri ture dite urid erit ruti",
      },
      {
        id: "L1-E3",
        type: "words",
        content: "ir id red rut rui",
      },
    ],
    layoutOverrides: {
      "us-dvorak-intl": {
        keys: ["e", "u", "i", "d", "h", "t"],
        exercises: {
          "L1-E1": "eui dht hiu eth dei tuh ute hid",
          "L1-E2": "edhi tuhe dite uhid ehit huti",
          "L1-E3": "he hi de te ti tu",
        },
      },
    },
  },

  {
    language: "es",
    id: "leccion-02",
    title: "Fila guía — Extensión",
    description:
      "Añadimos las teclas exteriores de la fila guía: a, o, n, s. " +
      "Con estas diez teclas ya puedes formar muchas palabras en español.",
    keys: ["a", "o", "n", "s"],
    requiredWpm: 8,
    requiredAccuracy: 76,
    exercises: [
      {
        id: "L2-E1",
        type: "letters",
        content: "ano sas onsa nosa aso son nano",
      },
      {
        id: "L2-E2",
        type: "words",
        content: "de es en se no sin uno dos son eso",
      },
      {
        id: "L2-E3",
        type: "words",
        content: "auto onda ese nota este seno tres ente",
      },
    ],
    layoutOverrides: {
      "us-dvorak-intl": {
        exercises: { "L2-E3": "auto onda ese nota este seno hasta ente" },
      },
    },
  },

  {
    language: "es",
    id: "leccion-03",
    title: "Fila guía — Completa",
    description:
      "Domina toda la fila guía incluyendo las teclas del meñique derecho. " +
      "Practica combinaciones y palabras usando solo la fila de descanso.",
    keys: ["´", "ç"],
    requiredWpm: 9,
    requiredAccuracy: 78,
    exercises: [
      {
        id: "L3-E1",
        type: "words",
        content: "sino sera duro esta esos unir otro dato ruso atar",
      },
      {
        id: "L3-E2",
        type: "words",
        content: "risa norte dentro entro diario radio renta",
      },
      {
        id: "L3-E3",
        type: "sentences",
        content: "este es uno de esos datos de su nota",
      },
      {
        id: "L3-E4",
        type: "sentences",
        content: "esa renta es de tres euros en todo este rato",
      },
    ],
    layoutOverrides: {
      "us-dvorak-intl": {
        keys: ["-"],
        exercises: {
          "L3-E1": "sino nada duda esta esos unido todo dato hasta tienda",
          "L3-E2": "sentido distinto honesto antes tenis siesta dentista",
          "L3-E4": "esa tienda tiene todo en este sitio",
        },
      },
      "latam-dvorak-xkb": { keys: ["{", "}"] },
    },
  },
];
