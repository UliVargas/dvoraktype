# Single entry point. Every target delegates to the script in package.json,
# where the logic lives. Run `make` to list them.
.DEFAULT_GOAL := help
.PHONY: help install dev serve build migrate migration lint format check test coverage scripts-test e2e verify audit

help: ## Muestra esta ayuda
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

install: ## Instala las dependencias y los hooks de git
	pnpm install

dev: ## Servidor de desarrollo
	pnpm dev

build: ## Compila la aplicación
	pnpm build

serve: ## Sirve lo compilado
	pnpm serve

migrate: ## Aplica las migraciones en la base local
	pnpm db:migrate

migration: ## Genera una migración a partir del esquema
	pnpm db:generate

lint: ## ESLint y formato
	pnpm lint
	pnpm fmt.check

format: ## Da formato con Prettier
	pnpm fmt

check: ## Tipos
	pnpm check

test: ## Pruebas unitarias (las de base de datos necesitan TEST_DATABASE_URL)
	pnpm test

coverage: ## Pruebas con el piso de cobertura (necesita TEST_DATABASE_URL)
	pnpm test:coverage

scripts-test: ## Pruebas del validador de commits
	pnpm test:scripts

e2e: ## Compila y prueba la build de producción (necesita TEST_DATABASE_URL)
	pnpm test:e2e

verify: lint check coverage scripts-test e2e audit ## Todo lo que comprueba la CI, menos la imagen

audit: ## Vulnerabilidades altas en las dependencias
	pnpm audit:deps
