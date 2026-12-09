import { expect, test } from '@playwright/test';
import { PrivacyPage } from '../../../../../page-objects/arns-assessment-platform/privacy-page';
import { SentencePlanPage } from '../../../../../page-objects/arns-assessment-platform/sentence-plan-page';
import { MpopPages } from '../../../../../page-objects/arns-assessment-platform/mpop-page';

const crn = 'X998795';

test.beforeEach(async ({ page }) => {
  const privacy = new PrivacyPage(page);
  const mpop = new MpopPages(page);

  await page.goto(`/access/sentence-plan/crn/${crn}`);

  await mpop.authenticateWithHmppsAuthCredentials();

  await expect(page).toHaveTitle('Close other applications - Sentence plan');
  await privacy.confirmPrivacy.click();
  await privacy.confirm.click();
  await expect(page).toHaveTitle('Plan - Sentence plan');
});

test.describe('Private beta', () => {
  test(
    'should display goals, steps and sentence information',
    {
      tag: '@test',
    },
    async ({ page }) => {
      test.setTimeout(15_000);

      const sentencePlan = new SentencePlanPage(page);

      await expect(sentencePlan.header).toContainText(crn);
      await expect(sentencePlan.goalTitle).toContainText('I will work towards finding accommodation');
      await expect(sentencePlan.goalSummary).toContainText('Probation practitioner');

      await sentencePlan.about.click();
      await expect(page.getByText('Adult Custody < 12m')).toBeVisible();
    }
  );
});
