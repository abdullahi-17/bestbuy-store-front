# RetailOps | Customer storefront

[Azure Kubernetes Platform](https://github.com/abdullahi-17/CST8915-FInal-Project) · [Deployment evidence](https://github.com/abdullahi-17/bestbuy-store-front/actions/runs/49065074388)

Customers use this Vue 3 storefront to search the electronics catalogue, filter by department and compare prices in CAD. They can change quantities in the cart and review the order before placing it.

The browser saves product IDs and quantities locally. Checkout sends a 30-digit Idempotency-Key to Order Service. An unchanged cart reuses that key after an uncertain response, including after a reload when local storage is available. Changing quantities starts a new attempt. Check the previous ID in Store Admin first. Order Service verifies each price against the catalogue. Broker acceptance clears the cart. Fulfillment happens separately.

## Run locally

Install [Node.js](https://nodejs.org/en/download/) 24 and npm. The project includes [Vue CLI Service](https://cli.vuejs.org/guide/cli-service.html). Start the RetailOps Product Service on port 3002 and Order Service on port 3000 with its message queue. Run these commands from the storefront directory.

```bash
export VUE_APP_PRODUCT_SERVICE_URL=http://localhost:3002/
export VUE_APP_ORDER_SERVICE_URL=http://localhost:3000/

npm ci
npm run serve
```

Open `http://localhost:8080/`. Search for a PlayStation 5, add two to the cart and check that the subtotal is $1,299.98 at $649.99 each. Use a test environment if you place the order. Confirm the same quantities in Store Admin. Acceptance at checkout means the order entered processing. An employee still has to fulfill it.

Run `npm run lint -- --no-fix` and `npm run build` to check the frontend. The container serves the built files through [Nginx](nginx.conf) on port 8080.

## Legacy Compose setup

The included [Docker](https://docs.docker.com/get-docker/) and [Compose](https://docs.docker.com/compose/install/) setup starts RabbitMQ and the Lab 8 backends. Those images can return a different catalogue. Use this only when the local services above are stopped.

```bash
docker compose up
```

## Developer checks

For a fresh checkout, run `npm ci` first. Copy [the example](.env.example) to `.env.local` only if you do not already have one. Run `make check` to verify this service and `make run` to start it with the settings above. Run `make compose-check` to validate the Compose configuration without starting containers.

## Deployment and project credits

[Service CI](.github/workflows/ci.yaml) runs on pull requests targeting main, pushes to main and manual verification. It scans the source, dependency locks and Dockerfile, runs the local checks, then builds and scans a Docker image on the runner. The image stays on the runner.

[Publish and deploy](.github/workflows/deploy.yaml) is manual. It requires main, explicit confirmation, the repository variable `ENABLE_AKS_DEPLOY=true` and a successful verification job. The rebuilt release image must pass a second scan before Docker Hub login. Leave the variable unset for the retired Azure environment. The recorded deployment above predates this change.

I adapted the Algonquin Pet Store starter code for CST8915. See [starter versions and AI assistance](https://github.com/abdullahi-17/CST8915-FInal-Project#starter-code-and-ai-use) for the original sources and my contributions.
