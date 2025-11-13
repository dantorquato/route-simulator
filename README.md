# Route Simulator

Interactive simulator for testing different routing strategies with mock delivery orders. The interface allows you to generate orders, calculate routes using multiple providers, and visualize the results on an interactive map.

## Getting Started

### Prerequisites

- Node.js 18 or later (20.x recommended)
- npm (bundled with Node) or your preferred package manager

### Installation

```bash
# install dependencies
npm install

# start the development server
npm run dev
```

The app runs at http://localhost:3000 by default.

### Available Scripts

- `npm run dev` — starts the Vite development server
- `npm run build` — creates a production build in the `dist` folder
- `npm run preview` — serves the `dist` build locally to verify production output

## Usage

1. **Configure routing providers** (optional): open the **Settings** tab to set API tokens for Google, Mapbox, or OpenRouteService.
2. **Import or generate orders:** use the **Orders** tab to import sample data or enable automatic generation.
3. **Calculate routes:** run a manual calculation or start the simulation to let the app schedule routes periodically.
4. **Inspect results:** switch to the **Routes** tab or click a route overlay on the map to review distance, duration, and service details.
5. **Resimulate:** choose alternative services directly from the route overlay to compare outputs.

All UI text is in English and the layout adapts to desktop and mobile screens.

## Deployment

The project is configured for GitHub Pages. Each push to the `main` branch builds the app with Vite and publishes the output to the `gh-pages` environment.

Manual deployment steps:

```bash
npm install
npm run build
# deploy the contents of dist/ to GitHub Pages (handled automatically by GitHub Actions)
```

## License

This project is provided as-is under the MIT License. Refer to the repository for full details.

## Live demo (GitHub Pages)

- Live site (when deployed): https://dantorquato.github.io/route-simulator/

Note: GitHub Pages must be enabled for the repository before the GitHub Actions deploy step can create a Pages deployment. If you see an error like "Failed to create deployment (status: 404)", open the repository Settings → Pages and enable Pages for the `gh-pages` branch (or the branch/branch folder you're using). After enabling Pages the workflow deployment should succeed on the next run.

If you'd like, I can add a short GitHub Actions example or verify the Pages settings for you.

## Routing Providers / Test Services

This project includes several routing/optimization services you can use to calculate and compare route plans. You can select them from the UI (Settings/Routes) and provide API keys where required.

- **Google Routes (Route Optimization API)**
	- Description: Uses Google's Route Optimization (optimizeTours) endpoint to compute optimized tours for shipments.
	- Configuration: Requires a Google Routes API key configured in the Settings tab.
	- Behavior: Synchronous POST to `https://routeoptimization.googleapis.com/v1:optimizeTours`. The implementation builds shipments and vehicle configuration and extracts visits to return order IDs grouped by optimized routes.
	- Location in code: `src/infrastructure/services/google-routes.service.ts`
	- Notes: The service throws an error if the API key is missing or the API returns a non-OK response.

- **Mapbox Optimization (Optimized Trips)**
	- Description: Submits jobs to Mapbox's optimized trips endpoint and polls for the async result to obtain routes.
	- Configuration: Requires a Mapbox access token configured in the Settings tab.
	- Behavior: POSTs an optimization request, receives a job ID, then polls `https://api.mapbox.com/optimized-trips/v2/{jobId}` until a 200 response is returned or a timeout occurs.
	- Location in code: `src/infrastructure/services/mapbox-optimization.service.ts`
	- Notes: Polling uses a configurable number of attempts and delay; the implementation will throw on timeout or non-OK responses.

- **OpenRouteService (ORS) Optimization**
	- Description: Uses OpenRouteService's optimization endpoint to compute routes. The implementation respects ORS limits (maximum vehicles/orders) by trimming input when necessary.
	- Configuration: Requires an OpenRouteService token (API key) configured in the Settings tab.
	- Behavior: Builds jobs and vehicles payload and POSTs to `https://api.openrouteservice.org/optimization`. Extracts job/step ids from the response to form routes.
	- Location in code: `src/infrastructure/services/openroute.service.ts`
	- Notes: The service enforces `OPENROUTE_MAX_VEHICLES` and will trim orders if the request would exceed ORS limits.

- **Traveling Salesman (Local heuristic)**
	- Description: Local, client-side heuristic solver (Traveling Salesman-like) used as a fallback or for comparison without external APIs.
	- Configuration: No API key required. Uses a base location configured in the app.
	- Behavior: Converts orders to positions and runs a heuristic (`findRoute`) to generate a route. This is synchronous and runs entirely in the client.
	- Location in code: `src/infrastructure/services/traveling-salesman.service.ts` and `src/lib/utils/traveling-salesman-utils.ts`
	- Notes: Good for quick tests and offline simulations, but results may be less optimal than provider optimizers for complex constraints.

### How to test providers

- Provide provider tokens in the **Settings** tab of the application (Google, Mapbox, ORS).
- Generate or import orders using the **Orders** tab.
- In the **Routes** tab, select a provider and run the optimization. Compare results (distance, duration, route composition) using the UI overlays.

### Troubleshooting & limits

- If a provider throws an error, check the browser console for details and verify the API token is correctly configured.
- Mapbox optimization is asynchronous — a job may take several seconds; the app polls until the job finishes or times out.
- OpenRouteService may limit vehicles/orders; the implementation trims requests to fit within `OPENROUTE_MAX_VEHICLES`.

If you want, I can add example environment configuration instructions or a quick CI/GitHub Actions workflow to deploy the built `dist/` to GitHub Pages.
