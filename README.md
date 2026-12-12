# ECONOLAB

**An interactive economics laboratory — experiment with the forces shaping the economy.**

ECONOLAB is a free, self-contained educational simulator. Change assumptions and explore how inflation, interest rates, trade, fiscal policy and economic shocks interact.

## Experiments

- **Inflation laboratory:** money growth, demand, supply costs, velocity and purchasing power.
- **Interest-rate transmission:** policy rates, neutral rates, confidence, borrowing, investment and consumption.
- **Trade & currency:** exchange-rate changes, import exposure, tariffs and price pressure.
- **Taxes & public spending:** fiscal settings, a textbook spending multiplier and aggregate-demand effects.
- **Economic shock room:** energy, supply-chain, confidence and demand shocks with stylized recovery paths.
- **Concept library:** plain-language explanations and core equations.

## Run locally

Open `index.html` in a modern browser. No build step, package installation, API key, account or backend is required.

## Publish with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. The included workflow publishes the root website on pushes to `main`.
4. Check the **Actions** tab for the deployment result. The public URL will be `https://theoreticalpepe.github.io/ECONOLAB/`.

The first-time Pages setup must be enabled in repository settings by an owner. The automation workflow cannot grant itself repository administration permissions.

## Technology

- HTML, CSS and vanilla JavaScript
- Canvas charts drawn locally
- No external runtime dependencies
- No API keys, backend, database, login, tracking or data upload

## Model limitations

All outputs are educational approximations, not forecasts, policy advice or investment advice. Real economies contain complex feedback loops, expectations, institutions, external shocks, distributional effects and time lags that these compact models do not fully represent. Values are generated locally in the browser and should not be interpreted as real-world data.

## License

MIT — see [LICENSE](LICENSE).
