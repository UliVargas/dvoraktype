# AGENTS.md · dvoraktype

## Descripción y stack

Aplicación web en español para aprender mecanografía en teclado Dvorak (Español, US Internacional y Latinoamérica). No pide registro: el progreso va ligado a una cookie anónima.

| Capa | Tecnología |
| --- | --- |
| Aplicación | SvelteKit 3 (Svelte 5) con `adapter-node` |
| Estilos | Tailwind CSS 4 |
| Datos | PostgreSQL 16 + Drizzle (migraciones en `drizzle/`) |
| Pruebas | Vitest (unitarias, componentes, integración) + Playwright (E2E) |
| Gestor de paquetes | pnpm |
| Despliegue | Railway con Docker; un push a `main` despliega |

## Idioma

- Conversación y documentación: español neutro.
- Código, identificadores, comentarios y commits: inglés.
- Textos de la interfaz: español neutro.

## Antes de trabajar

1. Usa CodeGraph para preguntas de estructura. Si falta `.codegraph/`, ejecuta `gentle-ai codegraph init --cwd <raíz-del-repo>`.
2. Los comandos del proyecto están en el `Makefile` y en la sección Verificación.
3. Para el detalle de las reglas comunes, consulta la guía en `../guia-desarrollo` si está disponible.

## Reglas comunes (resumen)

- Flujo ODD + Engram (proyecto de Engram: `dvoraktype`).
- Commits: Conventional Commits, primera línea de máximo 72 caracteres. Nunca `Co-Authored-By` ni atribución de IA. Nunca `--no-verify`. Commit y push solo cuando lo pida. Sin PR: rama y merge a `main`.
- Test-first cuando hay runner: prueba en ROJO, luego VERDE; una prueba por regla, por la interfaz pública; repositorios contra base de datos real; estado temporal fuera del repo.
- Comentarios: con `//`, de una o dos líneas, y solo para un porqué no evidente, una regla o una trampa. Sin JSDoc, sin encabezados que describan el archivo y sin contar lo que hace el código. En archivos largos, un banner por bloque: `// ─── Título ───`.
- Secretos: nunca leas `.env` ni archivos locales con secretos, ni ejecutes `env` o `printenv`. Solo `.env.example` se versiona.
- `patches/postgres@3.4.9.patch` corrige el driver cuando se corta una conexión (sin él, un corte durante una transacción tumba el servidor). Al subir de versión, `connection-loss.test.ts` dice si el parche sigue haciendo falta.
- Dependencias: nada con menos de 24 h de publicado; no actualices versiones mayores sin decisión explícita.

## Arquitectura

Según `06-arquitectura.md` de la guía.

```text
src/lib/
  modules/<módulo>/     lessons, practice, typing, keyboard, feedback, visitors
    *.ts                en la raíz, solo reglas puras, tipos y contenido
    components/         presentacionales, en PascalCase
    schemas/            validación de entrada
    server/             <módulo>.service | ports | repository | filters | entity | mapper | controller
    client/             adaptadores y estado del navegador (`*.svelte.ts`)
  server/               composition (conecta adaptadores y servicios) y errors (catálogo)
  shared/               solo técnico; nunca importa un módulo
src/routes/             páginas y endpoints; los contenedores viven junto a su página
src/hooks.server.ts     migraciones al arrancar y cierre ordenado
```

- Los servicios dependen de puertos. Solo los repositorios, sus filtros y `shared/server/database` usan Drizzle.
- Un módulo usa otro solo por un puerto inyectado o por sus funciones puras.
- Las rutas hacen de controlador: toman los servicios de `server/composition`. Las de la API usan `sessionApiRoute` (`server/api.ts`), que valida, responde con el sobre común y convierte los errores; las acciones de formulario usan `toFailure`.
- Los textos de práctica viven en `practice/quotes/`: con fuente comprobada, preferentemente de dominio público, y de las películas solo frases cortas.
- Lo atómico lo decide el servicio con `TransactionRunner`. Dentro de la transacción, todas las llamadas llevan `ctx`, y lo primero que se escribe es la fila que otros guardados también tocan: ese bloqueo los ordena.
- `eslint.boundaries.js` aplica estas reglas y `src/lib/shared/architecture-rules.test.ts` las prueba. Una regla nueva lleva su caso en esa prueba. Dentro de un módulo, usa rutas relativas; desde fuera, el alias `#lib/`.
- Los `import()` dinámicos están prohibidos, salvo los paquetes de `LAZY_PACKAGES`, porque se saltan los límites.
- Los componentes de `components/` solo reciben datos y emiten eventos; la página o su contenedor conecta el estado y guarda.

## Contratos que no cambian

Los cubre `e2e/contracts.spec.ts`:

- La cookie `sessionId` y sus atributos: si cambia, los visitantes pierden su progreso.
- Las URL con barra final, los metadatos de cada página y el sitemap.
- Una página que no existe responde 404 sin crear un visitante.
- `GET /health`, `POST /api/layout` y el rechazo de formularios de otros sitios.

Tampoco se reescribe el historial de `drizzle/`: el servidor lo aplica al arrancar.

## Verificación

Las pruebas de base de datos y los E2E necesitan un Postgres desechable en `TEST_DATABASE_URL` (ver README). No uses el puerto 5432 local sin comprobar de qué proyecto es.

```bash
make            # lista los comandos
make verify     # auditoría, lint, formato, tipos, cobertura, validador de commits y E2E
make audit      # vulnerabilidades en las dependencias
```

Los hooks (`lefthook.yml`) validan el mensaje del commit y el lint al confirmar, y los tipos y las pruebas al hacer push.

## Enlaces

- Guía común: `../guia-desarrollo/README.md`
- Convenciones completas: `../guia-desarrollo/docs/04-convenciones.md`
- Flujo ODD y revisión RDD: `../guia-desarrollo/docs/02-flujo-odd.md`
- Arquitectura de referencia: `../guia-desarrollo/docs/06-arquitectura.md`
