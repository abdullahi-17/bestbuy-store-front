.PHONY: check run
check:
	npm run lint -- --no-fix
	npm run build

run:
	npm run serve

.PHONY: compose-check
compose-check:
	docker compose config --quiet
