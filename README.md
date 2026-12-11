# E-commerce automation: Playwright + TypeScript

## What is covered

| Spec | Site | Scenario |
|---|---|---|
| `tests/cart-checkout.spec.ts` | demowebshop.tricentis.com | Search, add the second result to the cart, verify counter, name, price and subtotal, complete guest checkout |
| `tests/catalog-analysis.spec.ts` | webscraper.io | Collect all products of a category, filter, sort, check a synthetic price rule, print statistics. Runs for `laptops` and `tablets` |

## Versions

| Software | Version |
|---|---|
| Node.js | 24.21.0 |
| npm | 11.19.0 |
| Playwright Test | 1.64.1 |
| Browser | Chromium bundled with Playwright |
| OS used for development | macOS |

## Installation

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm test                # whole suite
npm run test:cart       # cart and checkout only
npm run test:catalog    # catalog analysis only
npm run test:headed     # with a visible browser
npm run report          # open the HTML report
```

## Architecture

```
src/
  pages/      Page Objects: locators and actions of each page
  utils/      test data generator, price parsing, filter and sort logic
tests/        scenarios and assertions
playwright.config.ts
```

- **Page Object Model** keeps selectors out of tests.
- **Business logic is separated** from the browser: filtering, sorting and price bounds are pure functions in `productAnalysis.ts`.
- **Parameterized tests** generate one test per category.
- **Dynamic test data**: shipping data is generated for every run.
- No fixed timeouts, only web-first assertions and event waits.

## Reports and artifacts

An HTML report is generated in `playwright-report/`. For a failed test Playwright keeps a screenshot, a video and a trace in `test-results/`. The catalog test also attaches a JSON file with statistics and selected products.

## Expected result of the catalog analysis

The price rule from the task is synthetic: `price > min * 1.1` and `price < max * 0.65`. Some of the cheapest products do not satisfy it, so `catalog analysis` tests **are expected to fail** on the current data.

Soft assertions are used: every selected product is checked and logged, statistics are printed, and only then the test is marked as failed.

## Notes about the shop

The second search result is a configurable product. The shop redirects to its page, where the test selects the required options. The expected cart price is the price from the search results plus the surcharges of the selected options.
