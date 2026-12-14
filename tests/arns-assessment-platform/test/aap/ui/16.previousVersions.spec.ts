import { expect, test } from '../../../../fixtures/ui';

test(
  'should view sentence plan previous version as private beta user',
  {
    tag: '@test',
  },
  async ({ previousVersionsPlan: sentencePlan, previousVersions, page }) => {
    await sentencePlan.viewPreviousVersions.click();

    const sentencePlanVersion = page.waitForEvent('popup');
    await previousVersions.viewSentencePlan.click();

    const historicPlan = await sentencePlanVersion;
    await expect(historicPlan).toHaveTitle('View historic version - Sentence plan');
    await expect(historicPlan.getByText('This version is from')).toBeVisible();
  }
);

test(
  'should view Strengths and Needs previous version as private beta user',
  {
    tag: '@test',
  },
  async ({ previousVersionsPlan: sentencePlan, previousVersions, page }) => {
    await sentencePlan.viewPreviousVersions.click();

    const assessmentVersion = page.waitForEvent('popup');
    await previousVersions.viewAssessment.click();

    const assessment = await assessmentVersion;
    await expect(assessment).toHaveTitle('Accommodation analysis - Strengths and needs');
    await expect(assessment.getByText('This version is from')).toBeVisible();
  }
);
