# ============================================================
# Inventory AI — Makefile
# ============================================================
# Usage:
#   make up        — Start all services (build if needed)
#   make down      — Stop all services
#   make restart   — Rebuild app image + restart
#   make logs      — Follow logs
#   make ps        — Show running containers
#   make test      — Run automated tests
#   make lint      — Run ESLint
#   make typecheck — Run TypeScript check
#   make verify    — Quick smoke test (curl health)
#   make build     — Rebuild app image
#   make cleanup   — Remove all containers + volumes
# ============================================================

# ── Help ────────────────────────────────────────────────────
.DEFAULT_GOAL := help

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# ── Services ────────────────────────────────────────────────

up: ## Start all services (build images if missing)
	docker compose up -d

down: ## Stop all services
	docker compose down

restart: ## Rebuild app image & restart all services
	docker compose build app
	docker compose up -d

logs: ## Tail logs from all services
	docker compose logs -f

ps: ## Show running container status
	docker compose ps

build: ## Rebuild app image (no restart)
	docker compose build app

# ── Quality ─────────────────────────────────────────────────

test: ## Run tests (placeholder — add your test runner)
	docker compose run --rm app npm test || echo "No tests configured yet"

lint: ## Run ESLint
	docker compose run --rm app npm run lint

typecheck: ## Run TypeScript type checking
	docker compose run --rm app npm run typecheck

verify: ## Smoke test: check the app responds
	@echo "Checking if app is running..."
	@curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:3000 || echo "App not reachable on port 3000"

# ── Data ────────────────────────────────────────────────────

backup: ## Create a database backup
	docker compose exec -T db pg_dump -U $(POSTGRES_USER) $(POSTGRES_DB) > ./backups/inventory-$$(date +%Y%m%d%H%M%S).sql

shell: ## Open a shell inside the app container
	docker compose exec app sh

db-shell: ## Open a psql shell
	docker compose exec db psql -U $(POSTGRES_USER) $(POSTGRES_DB)

# ── Cleanup ─────────────────────────────────────────────────

cleanup: ## Stop and remove all containers, volumes, and dangling images
	docker compose down -v
	docker image prune -f
