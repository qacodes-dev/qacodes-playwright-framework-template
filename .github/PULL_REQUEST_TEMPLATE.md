## What & why

<!-- What does this change do, and why is it needed? Link any related issue. -->

## Type of change

- [ ] New test / coverage
- [ ] Page Object or fixture change
- [ ] Framework / config change (playwright.config, CI, reporters)
- [ ] Docs
- [ ] Bug fix
- [ ] Other:

## Verification

<!-- How did you verify this? Paste relevant output. -->

- [ ] `npm run typecheck` passes (strict, zero errors)
- [ ] `npx playwright test --project=chromium` passes locally
- [ ] New/changed specs are tagged (`@smoke` / `@regression` / `@slow`)
- [ ] No locators or hard waits in specs; assertions stay out of Page Objects
- [ ] Tests are independent and order-agnostic (shard/parallel safe)

## Notes

<!-- Screenshots, trade-offs, follow-ups, anything a reviewer should know. -->
