# DvorakType ⌨️

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Framework: SvelteKit](https://img.shields.io/badge/Framework-SvelteKit-FF3E00.svg?logo=svelte&logoColor=white)

**DvorakType** es una aplicación web interactiva diseñada específicamente para ayudar a hispanohablantes a aprender y dominar la distribución de teclado **Dvorak en Español**. 

## 🚀 Características

- **Diseño Neobrutalista**: Interfaz moderna, limpia y rápida, libre de distracciones.
- **Motor de Tipeo Avanzado**: Cálculo en tiempo real de Palabras por Minuto (WPM), precisión y detección fluida de teclas muertas (acentos `´`, diéresis `¨`).
- **Tres Layouts Soportados**: 
  - `Dvorak Español (XKB)`: Basado en la distribución de Linux. Esta variante se utiliza como estándar actual, ¡pero próximamente se añadirán las variantes exactas nativas de Windows y macOS!
  - `Dvorak US Internacional`: Para quienes usan el layout americano pero necesitan tipear en español usando teclas muertas.
  - `Dvorak Latinoamérica (XKB)`: La variante latinoamericana de Linux. Las letras son las mismas que en el Dvorak español; cambia la puntuación: `¿` y `¡` junto al 0, y los acentos (`´`) y la diéresis (`¨`) como teclas muertas a la derecha de la L.
- **Lecciones Progresivas**: Ejercicios generados con palabras reales en español.
- **Teclado en pantalla**: marca la siguiente tecla con el color de su dedo, y el Shift de la mano contraria cuando hace falta. Se puede ocultar.
- **Práctica Libre**: más de 160 frases de libros, películas y refranes, que no se repiten hasta haberlas visto todas.
- **Buzón de Sugerencias**: Un sistema anónimo para recibir feedback de la comunidad directamente a la base de datos.
- **Sincronización de Progreso**: Persistencia del aprendizaje vinculada a sesiones anónimas mediante cookies seguras.

## 🛠️ Tecnologías Utilizadas

- **Aplicación**: [SvelteKit](https://svelte.dev/docs/kit) con [Svelte 5](https://svelte.dev/), servida por Node (`adapter-node`).
- **Estilos**: [Tailwind CSS v4](https://tailwindcss.com/) - Arquitectura de utilidades con tokens nativos.
- **Base de Datos**: [PostgreSQL](https://www.postgresql.org/) conectada a través de [Drizzle ORM](https://orm.drizzle.team/) y `postgres-js`.
- **Iconos**: [Lucide Icons](https://lucide.dev/).
- **Validación**: Zod.

## 💻 Desarrollo Local

### Prerrequisitos
Asegúrate de tener Node.js (v26.15.1 o posterior) y `pnpm` instalados en tu sistema.

### Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/UliVargas/dvoraktype.git
   cd dvoraktype
   ```

2. Instala las dependencias:
   ```bash
   pnpm install
   ```

3. Levanta PostgreSQL con Docker Compose y crea tu `.env` a partir del ejemplo (ya apunta a esa base de datos):
   ```bash
   docker compose up -d db
   cp .env.example .env
   ```

4. Aplica las migraciones a la base de datos local:
   ```bash
   pnpm db:migrate
   ```

5. Inicia el servidor de desarrollo:
   ```bash
   pnpm dev
   ```

La aplicación estará corriendo en `http://localhost:5173`.

### Migraciones de base de datos

El esquema vive en `src/lib/shared/server/database/schema.ts` y las migraciones versionadas en `drizzle/`.

- Después de cambiar el esquema, genera una migración nueva y súbela al repositorio junto con el cambio:
  ```bash
  pnpm db:generate
  ```
- En producción el servidor aplica las migraciones pendientes al arrancar, antes de aceptar tráfico (`src/lib/shared/server/database/migrate.ts`). Si la base de datos ya tenía las tablas iniciales pero no tenía historial de migraciones (por ejemplo, porque se creó con `drizzle-kit push`), la migración inicial se registra como aplicada y solo se ejecutan las posteriores.
- No uses `drizzle-kit push` fuera de bases de datos desechables: modifica el esquema sin dejar historial, y así se ocultan migraciones que faltan.
- En producción `DATABASE_URL` es obligatoria: sin ella el servidor no arranca.

### Variables de entorno

| Variable | Obligatoria | Uso |
|---|---|---|
| `DATABASE_URL` | Sí, en producción | Conexión a PostgreSQL. |
| `ORIGIN` | No | Origen público para la protección CSRF (por ejemplo `https://dvoraktype.com`). Si no se define, la imagen de Docker lo deriva de `X-Forwarded-Proto` y `X-Forwarded-Host`, que es lo que envía el proxy de Railway. Fuera de Docker, `pnpm serve` lo necesita para aceptar formularios (`http://localhost:3000`). |
| `PORT` | No | Puerto HTTP (por defecto `3000`). |
| `TRUSTED_PROXY_HOPS` | No | Proxies de confianza delante de la app que añaden su entrada a `X-Forwarded-For` (por defecto `1`, el edge de Railway). La IP del cliente para el límite de envíos se toma de esa posición contando desde el final; `0` usa la dirección del socket. |

### Producción y Docker

- La imagen (`Dockerfile`) solo incluye dependencias de producción y arranca con `node build`.
- `GET /health` responde `200` si la base de datos contesta y `503` si no (con un límite de 2 s). La imagen lo usa como `HEALTHCHECK`; en Railway puedes configurarlo como health check path.
- Al arrancar aplica las migraciones antes de aceptar tráfico. Los fallos transitorios se reintentan 7 veces con 45 s de espera en total: base de datos aún no disponible (cada conexión corta a los 10 s), un bloqueo de tabla ocupado por el tráfico (5 s por intento) u otra instancia migrando (hasta 60 s por intento). En el peor caso, el arranque puede tardar varios minutos.
- Ante `SIGTERM` (por ejemplo, en un deploy) deja de aceptar conexiones, termina las peticiones en curso (6 s como máximo, `SHUTDOWN_TIMEOUT`) y cierra la conexión a la base de datos.
- Para probar la imagen de producción en local: `docker compose up --build` (sirve en `http://localhost:3000`).

### Tests

```bash
make            # lista todos los comandos del proyecto
make test       # unitarios y de componentes
make coverage   # lo mismo, y falla si la cobertura baja del piso
make e2e        # flujos completos en Chromium, sobre la build de producción
make verify     # todo lo que comprueba la CI, menos la imagen de Docker
make audit      # vulnerabilidades en las dependencias
```

Los tests de base de datos y los E2E necesitan un Postgres desechable en `TEST_DATABASE_URL`. Sin esa variable, `make test` omite los de base de datos, `make coverage` puede quedar bajo el piso y `make e2e` no arranca:

```bash
docker run --rm -d -p 127.0.0.1:55432:5432 -e POSTGRES_PASSWORD=pw postgres:16-alpine
export TEST_DATABASE_URL=postgres://postgres:pw@127.0.0.1:55432/postgres
pnpm exec playwright install chromium   # solo la primera vez
```

## 🤝 Contribuciones

¡Las contribuciones son más que bienvenidas! Si notas que falta una tecla en el mapa interactivo de Dvorak, si quieres añadir más lecciones o simplemente optimizar el código:

1. Haz un *Fork* del proyecto.
2. Crea una nueva rama (`git switch -c feature/nueva-leccion`).
3. Haz tus cambios y *commits* (`git commit -m 'feat: add an accents lesson'`). `pnpm install` instala un hook que exige [Conventional Commits](https://www.conventionalcommits.org/) en inglés, con 72 caracteres como máximo.
4. Haz *push* a tu rama (`git push origin feature/nueva-leccion`).
5. Abre un **Pull Request**.

Si no sabes cómo programar la solución pero tienes una idea genial, siéntete libre de usar el **Buzón de Sugerencias** integrado en la web.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - mira el archivo [LICENSE](LICENSE) para más detalles.

---
Hecho con ❤️ por [Ulises Vargas](https://github.com/ulivargas).
