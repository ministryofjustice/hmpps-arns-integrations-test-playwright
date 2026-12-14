import { expect, type APIRequest, type APIRequestContext } from '@playwright/test';
import type { SentencePlanPage } from '../../page-objects/arns-assessment-platform/sentence-plan-page';
import { createAccommodation, createDrugs } from '../../page-objects/arns-assessment-platform/api/setup-assessment';
import { createGoalAndStep } from '../../page-objects/arns-assessment-platform/api/setup-plan';
import { getBaseUrl, getToken } from '../../utils/aapClient';
import {
  createOasysAssociationV1,
  entityVersions,
  getCoordinatorUrl,
  getVersionDate,
  lock,
} from '../../utils/coordinator/coordinatorClient';
import { createHandoverLink, createSanHandoverLink, getHandoverUrl } from '../../utils/handover/handoverClient';
import { test as uiTest } from './ui';

type UiApiFixtures = {
  aapApi: APIRequestContext;
  coordinatorApi: APIRequestContext;
  handoverApi: APIRequestContext;
  historicPlanUrl: string;
  historicAssessmentUrl: string;
  planWithGoal: SentencePlanPage;
  assessmentWithDrugs: string;
  assessmentWithAccommodation: string;
};

async function withApiContext(
  request: APIRequest,
  baseURL: string,
  use: (context: APIRequestContext) => Promise<void>
) {
  const context = await request.newContext({
    baseURL,
    extraHTTPHeaders: {
      Authorization: `Bearer ${getToken()}`,
      'Content-Type': 'application/json',
    },
  });

  try {
    await use(context);
  } finally {
    await context.dispose();
  }
}

async function getHistoricHandoverUrl(
  coordinatorApi: APIRequestContext,
  handoverApi: APIRequestContext,
  clientId: 'sentence-plan' | 'strengths-and-needs-assessment'
) {
  const crn = Math.random().toString().substring(2, 7);
  const oasysPk = Math.floor(Math.random() * 1000000000).toString();
  const { sentencePlanId, sanAssessmentId } = await createOasysAssociationV1(coordinatorApi, crn, oasysPk);
  await lock(coordinatorApi, oasysPk);

  const isSentencePlan = clientId === 'sentence-plan';
  const entityId = isSentencePlan ? sentencePlanId : sanAssessmentId;
  const versions = await entityVersions(coordinatorApi, entityId);
  if (!('allVersions' in versions)) {
    throw new Error(`Could not find historic versions for ${clientId}: ${versions.userMessage}`);
  }

  const date = getVersionDate();
  const version = versions.allVersions[date]?.[isSentencePlan ? 'planVersion' : 'assessmentVersion']?.version;
  if (version === undefined) {
    throw new Error(`Could not find a historic version for ${clientId} on ${date}`);
  }

  const link = isSentencePlan
    ? await createHandoverLink(handoverApi, version, oasysPk)
    : await createSanHandoverLink(handoverApi, version, oasysPk);
  return `${link}?clientId=${clientId}`;
}

export const test = uiTest.extend<UiApiFixtures>({
  aapApi: async ({ playwright, baseURL }, use) => {
    await withApiContext(playwright.request, getBaseUrl(baseURL), use);
  },
  coordinatorApi: async ({ playwright, baseURL }, use) => {
    await withApiContext(playwright.request, getCoordinatorUrl(baseURL), use);
  },
  handoverApi: async ({ playwright, baseURL }, use) => {
    await withApiContext(playwright.request, getHandoverUrl(baseURL), use);
  },
  historicPlanUrl: async ({ coordinatorApi, handoverApi }, use) => {
    await use(await getHistoricHandoverUrl(coordinatorApi, handoverApi, 'sentence-plan'));
  },
  historicAssessmentUrl: async ({ coordinatorApi, handoverApi }, use) => {
    await use(await getHistoricHandoverUrl(coordinatorApi, handoverApi, 'strengths-and-needs-assessment'));
  },
  planWithGoal: async ({ aapApi, nationalRolloutPlan, page }, use) => {
    await createGoalAndStep(page, aapApi);
    await page.reload();
    await expect(nationalRolloutPlan.goalTitle).toHaveText(
      'I will work towards finding accommodation, so that I am no longer homeless'
    );
    await use(nationalRolloutPlan);
  },
  assessmentWithDrugs: async ({ aapApi, privateBetaAssessment }, use) => {
    await use(await createDrugs(privateBetaAssessment.page, aapApi));
  },
  assessmentWithAccommodation: async ({ aapApi, privateBetaAssessment }, use) => {
    const assessmentId = await createAccommodation(privateBetaAssessment.page, aapApi);
    await privateBetaAssessment.page.reload();
    await use(assessmentId);
  },
});

export { expect } from './ui';
