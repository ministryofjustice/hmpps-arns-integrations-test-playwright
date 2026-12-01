import { APIRequestContext, expect, test } from '@playwright/test';
import { PrivacyPage } from '../../../../../../../page-objects/arns-assessment-platform/privacy-page';
import { getToken } from '../../../../../../../utils/aapClient';
import { createSanHandoverLink, getHandoverUrl } from '../../../../../../../utils/handover/handoverClient';
import {
  createOasysAssociationV1,
  entityVersions,
  getCoordinatorUrl,
  getVersionDate,
  lock,
  PreviousVersionsResponses,
} from '../../../../../../../utils/coordinator/coordinatorClient';

let apiContext: APIRequestContext;
let coordinatorContext: APIRequestContext;
const today = getVersionDate();

test.beforeAll(async ({ playwright, baseURL }) => {
  apiContext = await playwright.request.newContext({
    baseURL: getHandoverUrl(baseURL),
    extraHTTPHeaders: {
      Authorization: `Bearer ${getToken()}`,
      'Content-Type': 'application/json',
    },
  });
  coordinatorContext = await playwright.request.newContext({
    baseURL: getCoordinatorUrl(baseURL),
    extraHTTPHeaders: {
      Authorization: `Bearer ${getToken()}`,
      'Content-Type': 'application/json',
    },
  });
});

test.afterAll(async () => {
  await apiContext.dispose();
  await coordinatorContext.dispose();
});

const crn = Math.random().toString().substring(2, 7);
const oasysPk = Math.floor(Math.random() * 1000000000).toString();
let assessmentVersion: number;

test.describe(
  'Private beta',
  {
    tag: '@dev',
  },
  () => {
    test.beforeEach(async () => {
      const oasysResponse = await createOasysAssociationV1(coordinatorContext, crn, oasysPk);
      await lock(coordinatorContext, oasysPk);
      const previousVersion: PreviousVersionsResponses = await entityVersions(
        coordinatorContext,
        oasysResponse.sanAssessmentId
      );
      assessmentVersion = previousVersion.allVersions[today].assessmentVersion.version;
    });

    test('should navigate directly to SAN historic version', async ({ page }) => {
      const handoverLink = await createSanHandoverLink(apiContext, assessmentVersion, oasysPk);
      const privacy = new PrivacyPage(page);

      await page.goto(`${handoverLink}?clientId=strengths-and-needs-assessment`);
      await privacy.toHistoricPlan('Strengths and needs');

      await expect(page.getByText('This version is from')).toBeVisible();
    });
  }
);
