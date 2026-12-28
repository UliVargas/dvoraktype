import type { Lesson } from "../lesson-types";

export const wholeKeyboardLessons: readonly Lesson[] = [
  {
    language: "es",
    id: "leccion-08",
    title: "Mayúsculas y puntuación",
    description:
      "Practica las combinaciones con Shift para mayúsculas y signos de " +
      "puntuación. Aprende a usar puntos, comas, punto y coma, y dos puntos.",
    keys: ["Shift", ":", ";", "¿", "?", "¡", "!"],
    requiredWpm: 13,
    requiredAccuracy: 85,
    exercises: [
      {
        id: "L8-E1",
        type: "sentences",
        content: "España es grande. Madrid, Barcelona y Sevilla son ciudades.",
      },
      {
        id: "L8-E2",
        type: "sentences",
        content: "¿Cómo te llamas? Me llamo Pedro. ¡Mucho gusto!",
      },
      {
        id: "L8-E3",
        type: "sentences",
        content: 'El doctor dijo: "Descanse usted"; pero Juan no quiso.',
      },
      {
        id: "L8-E4",
        type: "sentences",
        content: "¡Qué bonito día! ¿Vamos al parque? Sí, vamos.",
      },
    ],
  },

  {
    language: "es",
    id: "leccion-09",
    title: "Acentos y especiales",
    description:
      "Domina los acentos con la tecla muerta ´ seguida de la vocal. " +
      "Practica también la diéresis ü y los signos ¿ y ¡.",
    keys: ["á", "é", "í", "ó", "ú", "ü"],
    layoutOverrides: {
      "us-dvorak-intl": {
        description:
          "Domina los acentos con la tecla muerta ' (apóstrofo) seguida de la " +
          'vocal. Practica también la diéresis ü (tecla muerta " seguida de u) y ' +
          "los signos ¿ y ¡, que en esta distribución se escriben con AltGr u Option.",
      },
    },
    requiredWpm: 14,
    requiredAccuracy: 86,
    exercises: [
      {
        id: "L9-E1",
        type: "words",
        content: "está después según también aquí allí café",
      },
      {
        id: "L9-E2",
        type: "words",
        content: "país próximo difícil número música teléfono público",
      },
      {
        id: "L9-E3",
        type: "sentences",
        content: "él está aquí, según dijo después del café.",
      },
      {
        id: "L9-E4",
        type: "sentences",
        content: "¿cuál es el número de teléfono público más próximo?",
      },
    ],
  },

  {
    language: "es",
    id: "leccion-10",
    title: "Texto libre",
    description:
      "Pon a prueba todo lo aprendido con párrafos completos en español. " +
      "Intenta mantener un ritmo constante sin sacrificar precisión.",
    keys: [],
    requiredWpm: 15,
    requiredAccuracy: 88,
    exercises: [
      {
        id: "L10-E1",
        type: "sentences",
        content:
          "El idioma español es hablado por más de quinientos millones de personas en todo el mundo. " +
          "Es la lengua oficial de veintiún países y una de las más estudiadas como segunda lengua.",
      },
      {
        id: "L10-E2",
        type: "sentences",
        content:
          "La práctica diaria es la clave para mejorar la velocidad de escritura. " +
          "Cada día, dedica al menos quince minutos a estos ejercicios y notarás cómo tus dedos " +
          "encuentran las teclas con mayor facilidad y confianza.",
      },
      {
        id: "L10-E3",
        type: "sentences",
        content:
          "El teclado Dvorak fue diseñado para reducir el movimiento de los dedos y aumentar " +
          "la comodidad al escribir. En la variante española, la ñ tiene su propia tecla en la " +
          "fila superior, lo que facilita escribir en nuestro idioma sin necesidad de combinaciones " +
          "complicadas. ¡Sigue practicando y verás los resultados!",
      },
    ],
  },
];
