# RetailOps | Store Front

Customers use this Vue 3 storefront to search the electronics catalogue, filter by department and compare prices in CAD. They can change quantities in the cart and review the order before placing it.

The browser saves product IDs and quantities locally. On reload, Store Front checks the cart against the catalogue from Product Service. At checkout, it sends the order to Order Service through `/order`. The cart clears once the service confirms acceptance. If the result is uncertain, check the order in Store Admin before retrying to avoid placing it twice.

## Run locally

Install [Node.js](https://nodejs.org/en/download/) and npm. The project includes [Vue CLI Service](https://cli.vuejs.org/guide/cli-service.html). Start the RetailOps Product Service on port 3002 and Order Service on port 3000 with its message queue. Run these commands from the storefront directory.

```bash
export VUE_APP_PRODUCT_SERVICE_URL=http://localhost:3002/
export VUE_APP_ORDER_SERVICE_URL=http://localhost:3000/

npm install
npm run serve
```

Open `http://localhost:8080/`. Search for a PlayStation 5, add two to the cart and check that the subtotal is $1,299.98 at $649.99 each. Use a test environment if you place the order. Confirm the same quantities in Store Admin. Acceptance at checkout means the order entered processing. An employee still has to fulfill it.

Run `npm run lint -- --no-fix` and `npm run build` to check the frontend. The container serves the built files through [Nginx](nginx.conf) on port 8080.

## Lab 8 alternative

The included [Docker](https://docs.docker.com/get-docker/) and [Compose](https://docs.docker.com/compose/install/) setup starts RabbitMQ and the Lab 8 backends. Those images can return a different catalogue. Use this only when the local services above are stopped.

```bash
docker compose up
```

## Deployment and project credits

A push to main runs the [deployment workflow](.github/workflows/deploy.yaml). It publishes a Docker image tagged with the commit hash, updates store-front in the retailops namespace and waits for AKS to finish the rollout. [View the recorded deployment](https://github.com/abdullahi-17/bestbuy-store-front/actions/runs/49056640740).

I adapted the Lab 8 Algonquin Pet Store code for the CST8915 Best Buy project. The [project report](https://github.com/abdullahi-17/CST8915-FInal-Project#starter-code-and-ai-use) links the starter versions and describes how I used ChatGPT and Codex for development, testing and documentation.
