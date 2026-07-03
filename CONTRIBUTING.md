# Contributing

Thanks for helping improve this template! It's a **reference framework** — the
architecture and patterns are the product — so contributions that keep the
layers thin and single-purpose are especially welcome.

## Prerequisites

- **Node.js 20+** and npm
- Playwright browsers (installed below)

## Setup

```bash
git clone https://github.com/qacodes-dev/qacodes-playwright-framework-template.git
cd qacodes-playwright-framework-template
npm install
npx playwright install --with-deps
cp .env.example .env          # then set BASE_URL / ENV if needed
```

## Run the suite

```bash
npm test                       # full suite, all projects, headless
npx playwright test --project=chromium   # single browser
npx playwright test --grep "@smoke"      # one tag slice
npm run typecheck              # tsc --noEmit (strict) — the first test
npm run report                 # open the last HTML report
npm run allure:serve           # build + serve the Allure report
```

Before opening a PR, make sure **both** are green:

```bash
npm run typecheck
npx playwright test --project=chromium
```

## How to add a test

The framework keeps every concern in exactly one layer. Adding coverage usually
touches a spec and (sometimes) a Page Object — never the config or fixtures for
a routine test.

1. **Need a new page or new element?** Add a Page Object under `src/pages/`
   extending `BasePage`, or add the locator to the existing one. Page Objects
   own locators + page-level **actions** only — **no assertions, no test data**.
   Prefer `getByRole` / `getByLabel` / `getByTestId` over CSS/XPath.
2. **Need shared setup, an authenticated session, or test data?** Wire it as a
   fixture in `src/fixtures/index.ts` — the single composition layer. Prefer
   fixtures over `beforeEach`/`beforeAll`.
3. **Write the spec** in `tests/` — one file per user journey. Specs contain
   **steps + assertions only**: no locators, no waits, no setup wiring. Use
   web-first assertions (`expect(locator).toBeVisible()`, `toHaveText()`); never
   `page.waitForTimeout` or hard sleeps.
4. **Tag it** in the test title so the right CI gate can select it:
   - `@smoke` — fast pre-merge happy path
   - `@regression` — full functional pass
   - `@slow` — long / end-to-end flows
5. **Keep tests independent and order-agnostic** so parallel workers and
   `--shard` split cleanly. No shared mutable state; generate unique data via
   `src/data/userFactory.ts`.

## Commit & PR conventions

- Keep commits small and focused; write imperative subject lines
  (`Add cart removal spec`, not `added tests`).
- Branch off `main`; open a PR against `main`. The
  [PR template](.github/PULL_REQUEST_TEMPLATE.md) prompts for what/why, type of
  change, and verification steps — fill it in.
- CI (browser × shard matrix) must be green on the PR before merge.
- Keep TypeScript strict-mode clean — zero `tsc` errors.
