# Playwright Framework Template

[![Playwright Tests](https://github.com/qacodes-dev/qacodes-playwright-framework-template/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/qacodes-dev/qacodes-playwright-framework-template/actions/workflows/playwright.yml)

An opinionated, **layered Playwright + TypeScript framework template** — the
production-grade foundation a whole team can build on. Clone it, point
`BASE_URL` at your application, and the wiring is already solved: typed config,
config projects for a browser × environment matrix, parallel execution,
sharding for CI scale-out, retries, tagging, and dual (HTML + Allure) reporting.

This is a **reference framework — not a demo suite.** The architecture and
patterns are the product. Every layer is deliberately thin and single-purpose
so the suite stays maintainable as it grows from ten tests to a thousand.

> Part of the [qa.codes](https://qa.codes) Project Samples collection —
> sample page: **<https://qa.codes/practice/project-samples/playwright-framework-template>**

The example specs run against **[Sauce Demo](https://www.saucedemo.com)**
(login → inventory → cart → checkout), but the framework is SUT-agnostic —
`BASE_URL` points anywhere.

---

## Why this template

- **Layered architecture** — each concern (pages, fixtures, config, data, utils)
  lives in **exactly one place**. A UI change touches one Page Object; a new
  environment is one config entry; a new shared capability is one fixture.
- **Page Object Model with a shared `BasePage`** — common navigation/wait
  helpers are **inherited, not copy-pasted**.
- **Custom fixtures as the single composition layer** — pages, an API context,
  and test data are wired into each test through fixtures, never ad-hoc hooks.
- **Typed, environment-scoped config** — `local` / `staging` / `prod` resolved
  from `ENV`, with a fail-fast check on missing env vars.
- **Horizontal scale** — parallel workers locally, `--shard` across a GitHub
  Actions matrix in CI.
- **Dual reporting** — built-in HTML for fast triage, Allure for history/trends.
- **Tagging convention** — `@smoke`, `@regression`, `@slow` select any slice.
- **TypeScript strict mode, zero errors** — the compiler is the first test.

---

## Prerequisites

- **Node.js 20+** and npm
- Playwright browsers (installed in the steps below)
- *(Optional)* the Allure CLI to view Allure reports locally — bundled as a dev
  dependency, so `npm run allure:serve` works out of the box; a global install
  (`npm i -g allure-commandline`) is only needed if you prefer the `allure`
  binary on your PATH. Allure needs a Java runtime.

---

## Install

```bash
# 1. Clone
git clone https://github.com/qacodes-dev/qacodes-playwright-framework-template.git
cd qacodes-playwright-framework-template

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install --with-deps

# 4. Copy environment config
cp .env.example .env

# 5. Set BASE_URL and ENV in .env (ENV defaults to 'local')

# 6. Verify the framework wiring (lists tests without running)
npx playwright test --list

# 7. (Optional) Install the Allure CLI globally to view reports
npm i -g allure-commandline
```

Estimated setup time: **20–30 minutes**.

---

## Run commands

| Purpose | Command |
| --- | --- |
| Run the full suite (headless, all projects, parallel) | `npx playwright test` |
| Run a single project (browser) | `npx playwright test --project=chromium` |
| Run in headed mode | `npx playwright test --headed` |
| Open interactive UI mode (trace viewer + watch) | `npx playwright test --ui` |
| Shard the suite across N machines (CI scale-out) | `npx playwright test --shard=1/4` |
| Run only tests matching a tag | `npx playwright test --grep "@smoke"` |
| Open the last HTML report | `npx playwright show-report` |
| Generate and serve the Allure report | `npm run allure:serve` |

`--project` targets the config projects defined in `playwright.config.ts`
(`chromium`, `firefox`, `webkit`). `--shard=1/4` splits the suite into 4 shards
and runs shard 1; the CI matrix runs every shard in parallel.

Convenience npm scripts are also provided: `npm test`, `npm run test:smoke`,
`npm run test:regression`, `npm run test:ui`, `npm run report`,
`npm run allure:serve`, `npm run typecheck`.

---

## Environment config

Copy `.env.example` to `.env` and set the values. `.env` is **gitignored** —
never commit secrets. In CI these are injected as GitHub Actions secrets.

| Variable | Required | Description | Example |
| --- | --- | --- | --- |
| `BASE_URL` | yes | Root URL of the app under test for the active environment | `https://www.saucedemo.com` |
| `ENV` | yes | Active environment key; selects the config profile (`local`, `staging`, `prod`) | `local` |
| `TEST_USER_USERNAME` | yes | Username for the primary test account | `standard_user` |
| `TEST_USER_PASSWORD` | yes | Password for the primary test account | `secret_sauce` |
| `WORKERS` | no | Override the parallel worker count (defaults to CPU-based) | `4` |
| `HEADLESS` | no | Set to `false` to run browsers headed locally | `true` |

`src/config/env.ts` reads and validates `process.env` at startup and **fails
fast** with a clear error listing any missing required variable.

---

## Folder structure

```
qacodes-playwright-framework-template/
├── playwright.config.ts        # Framework core — config projects (browser × env),
│                               #   parallelism, retries, timeouts, reporter list
├── .env.example                # Template for env vars — copy to .env
├── src/
│   ├── config/
│   │   ├── env.ts              # Reads & validates process.env; fails fast on missing vars
│   │   └── index.ts            # Typed config; resolves active ENV → BASE_URL, timeouts, creds
│   ├── pages/
│   │   ├── BasePage.ts         # Shared base — navigation/wait helpers every page inherits
│   │   ├── LoginPage.ts        # Login page locators + actions
│   │   ├── InventoryPage.ts    # Products listing — add-to-cart, sort, open cart
│   │   └── CartPage.ts         # Cart + checkout steps
│   ├── fixtures/
│   │   └── index.ts            # The single composition layer — wires pages, API, data
│   ├── utils/
│   │   ├── apiClient.ts        # Thin APIRequestContext wrapper for setup/teardown
│   │   └── logger.ts           # Leveled logger
│   └── data/
│       └── userFactory.ts      # Generates unique user objects to isolate parallel tests
├── reporters/                  # Reporter wiring (HTML + Allure), kept out of the core config
├── tests/                      # Specs — one file per journey; steps + assertions only
│   ├── login.spec.ts
│   ├── inventory.spec.ts
│   ├── cart.spec.ts
│   └── checkout.spec.ts
└── .github/workflows/
    └── playwright.yml          # CI — browser × shard matrix, retries, HTML/Allure artifacts
```

---

## Architecture — the layer model

Each concern lives in **exactly one layer**. Specs assert, Page Objects act,
fixtures compose, config configures.

| Layer | Path | Responsibility | Must NOT contain |
| --- | --- | --- | --- |
| **Specs** | `tests/` | User-journey steps and assertions | Locators, waits, setup wiring |
| **Page Objects** | `src/pages/` | Locators + page-level actions; extend `BasePage` | Assertions, test data |
| **Fixtures** | `src/fixtures/` | The single composition point — wire pages, API, data | Business assertions |
| **Config** | `src/config/` | Resolve active env → base URL, timeouts, credentials | Test logic |
| **Utils** | `src/utils/` | Cross-cutting helpers (API client, logger) | Page-specific knowledge |
| **Data** | `src/data/` | Data factories + environment-scoped seed data | UI/locator knowledge |
| **Reporters** | `reporters/` | Reporter config (HTML + Allure) | — |
| **Framework core** | `playwright.config.ts` | Config projects, parallelism, retries, timeouts | — |

Specs receive everything they need — pages, an API request context, test data —
through **custom fixtures** (`src/fixtures/index.ts`), the single place a spec
imports `test`/`expect` from. Page Objects extend `BasePage` and own locators +
actions but never assertions. Typed config feeds `playwright.config.ts`, where
config projects define the per-browser run matrix.

**Load-bearing patterns:** POM with a shared `BasePage`; fixtures over
`beforeEach`/`beforeAll`; web-first auto-retrying assertions (no hard waits);
role/label/test-id locators; parallelism by default; config projects for the
matrix; the `@smoke`/`@regression`/`@slow` tagging convention; a single source
of truth in config; strict TypeScript.

### Test-data strategy

- Fixtures are the entry point for data — a test declares the data it needs as a
  fixture parameter and gets an isolated instance.
- `src/data/userFactory.ts` generates valid, **unique** users (timestamp + UUID
  suffix) so parallel workers never collide.
- Set up preconditions via `src/utils/apiClient.ts` where the SUT allows. Sauce
  Demo has no seeding API, so the client ships as the reusable wrapper pattern
  and UI login is the auth path (the `loginAsStandardUser` fixture).
- Credentials live only in `.env` locally and as GitHub secrets in CI.

---

## Tagging

Apply tags in test titles and select slices with `--grep`:

| Tag | Use | Example |
| --- | --- | --- |
| `@smoke` | Fast pre-merge gate — the happy paths | `npx playwright test --grep "@smoke"` |
| `@regression` | Full functional pass | `npx playwright test --grep "@regression"` |
| `@slow` | Long / end-to-end flows | `npx playwright test --grep "@slow"` |

---

## Reporting

- **HTML** (built-in) is generated on every run for fast local triage —
  `npx playwright show-report`.
- **Allure** is wired as a second reporter for history, trends, categorised
  failures, and step-level detail — `npm run allure:serve`.
- On failure, tests **automatically attach a trace, video, and screenshot**
  (`trace: 'on-first-retry'`, `video: 'retain-on-failure'`,
  `screenshot: 'only-on-failure'`) — viewable inline in both reports.
- In CI, the HTML report and per-shard `allure-results` are uploaded as
  artifacts, then **merged into a single Allure report** in a final job that
  restores the previous run's history so trend graphs build up over time.

---

## CI

`.github/workflows/playwright.yml` triggers on `push` and `pull_request` and
runs a **matrix of browsers × shards** — the suite scales horizontally instead
of running serially. Each matrix job runs one shard:

```bash
npx playwright test --project=<browser> --shard=<shard>/<shard_total>
```

Retries are enabled in CI (`retries: 2`) to absorb genuine infra flakiness.
Per-shard HTML reports and `allure-results` upload with `if: always()`, and a
final job merges them into one Allure report with persisted history. `BASE_URL`,
`ENV`, `TEST_USER_USERNAME`, and `TEST_USER_PASSWORD` come from repository
secrets (with public Sauce Demo fallbacks so the suite is green out of the box).

> **Sharding note:** the matrix keeps `shard_total` equal to the number of
> `shard` entries. If they drift apart, shards re-run overlapping tests — verify
> with `--list` that each shard reports a disjoint subset.

---

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md) for setup,
how to run the suite, how to add a test, and the commit/PR conventions. A
[pull request template](./.github/PULL_REQUEST_TEMPLATE.md) prompts for the
verification steps, and [Dependabot](./.github/dependabot.yml) keeps npm
packages and GitHub Actions current with weekly grouped bumps.

## License

MIT © qa.codes — see [LICENSE](./LICENSE).
