# hmpps-arns-integrations-test-playwright

[![MOJ Repository Compliance Badge](https://github-community.service.justice.gov.uk/repository-standards/api/hmpps-arns-integrations-test-playwright/badge)](https://github-community.service.justice.gov.uk/repository-standards/technical-standard/repositories/hmpps-arns-integrations-test-playwright)

## Introduction
This framework is built using Playwright and Typescript. The idea is to start with some journeys running across SAN and SP, and use those as smoke tests as and when needed to start with. The tests are configured to run as scheduled jobs using a self-hosted runner on Github Actions.

## Pre-requisites
- Ensure you have node.js installed on your machine. This can be gotten from the self service
- Make sure npm is also installed on your machine.
- Install playwright with 'npx playwright install'
- Once you have cloned this repository, run the following commands to install depedencies:

`npm install`

- then

`npx playwright install`

## Overview
Initially, the config is set to have tests run on the following browsers:

- Desktop Firefox
- Desktop Chrome
- Desktop Safari

Test runs on the pipeline are configured dto run on Chrome for runtime speed purposes.
These can be later expanded in the playwright.config file.

## Running the tests

Note: When running locally on to Dev or Test there have been some instances where the tests were failing due to "Test timeout while running "beforeEach" hook." These are not happeing in the pipeline. When running locally against Dev or Test, use `LOCAL_RUN=1` to increase the default timeouts. The `test:ui` and `dev:ui` scripts already set this flag.

### CI

#### AAP Only

Dev: `npm run dev:aap:ci`    
Test: `npm run test:aap:ci`

#### SAN Only

Dev: `npm run dev:san:ci`    
Test: `npm run test:san:ci`

#### All

Dev: `npm run dev:all:ci`    
Test: `npm run test:all:ci`

#### API

Dev: `npm run dev:api`    
Security: `npm run dev:api:security`    
Test: `npm run test:api`

### UI

#### All

Dev: `npm run dev:ui`   
Test: `npm run test:ui`

#### API

Security: `npm run dev:api:security:ui`    
Dev: `npm run dev:api:ui`    
Test: `npm run test:api:ui`

NOTE: a .env file is required to run certain test features locally. This file is available upon request as and when needed.

### Octo STS
Ability for other projects consume e2e test projects in GitHub Actions. [Accessing private repositories from GitHub Actions](https://user-guidance.analytical-platform.service.justice.gov.uk/github/accessing-private-repositories-from-github-actions#accessing-private-repositories-from-github-actions). See example: [moj-hmpps-assess-risks-and-needs.sts.yaml](.github/chainguard/moj-hmpps-assess-risks-and-needs.sts.yaml)

## Generating reports
To open last HTML report run: npx playwright show-report

## Contributing to playwright-api-test-demo

### UI test fixtures

Import `test` and `expect` from [the shared UI fixtures](./tests/fixtures/ui.ts), or from [the API-backed UI fixtures](./tests/fixtures/ui-api.ts) if the test needs an authenticated API context, a historic handover link, or a plan prepopulated with a goal. Request page objects and setup fixtures in the test's arguments so Playwright sets up only the dependencies it needs. Shared fixtures are test-scoped, and API contexts are disposed after each test.

For setup unique to a spec, use [Playwright's `test.extend()`](https://playwright.dev/docs/test-fixtures) to compose the shared fixtures or override a page fixture with the scenario's entry steps. Keep the actions and assertions under test in the test body.

### Linting

We use a mix of [Husky](https://github.com/typicode/husky), [ESLint](https://eslint.org/) and [Prettier](https://prettier.io/) within our repository to help enforce consistent coding practices. Husky is a tool that will install a pre-commit hook to run the linter any time before you attempt to make a commit. This replaces the old pre-commit hook that was used before. to install the pre-commit hook you will need to run

```bash
npm run prepare
```

### Test Catalogue

Add description here