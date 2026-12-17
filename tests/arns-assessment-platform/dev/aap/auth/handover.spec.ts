import { test, expect, APIRequestContext } from '@playwright/test';
import { getToken } from '../../../../../utils/aapClient';
import { getHandoverUrl, getModsecError } from '../../../../../utils/handover/handoverClient';

let handoverContext: APIRequestContext;

test.beforeAll(async ({ playwright, baseURL }) => {
  handoverContext = await playwright.request.newContext({
    baseURL: getHandoverUrl(baseURL),
    extraHTTPHeaders: {
      Authorization: `Bearer ${getToken()}`,
      'Content-Type': 'application/json',
    },
  });
});

test.afterAll(async () => {
  await handoverContext.dispose();
});

// https://dsdmoj.atlassian.net/wiki/spaces/ARN/pages/6150881391/ModSec+-+AAP+Team+Guide#Testing
test(
  'Modsec handover',
  {
    tag: '@security',
  },
  async () => {
    const modSecResponse: number = await getModsecError(handoverContext);

    expect(modSecResponse).toBe(406);
  }
);
