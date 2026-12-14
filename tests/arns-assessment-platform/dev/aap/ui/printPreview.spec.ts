import { PrintPreviewPage } from '../../../../../page-objects/arns-assessment-platform/print-preview-page';
import { expect, test } from '../../../../fixtures/ui';

test.describe(
  'National rollout',
  {
    tag: ['@dev'],
  },
  () => {
    test.describe.configure({ timeout: 60_000 });
    test('Pre Agreement Print Preview', async ({ printPreviewPlan: sentencePlan, page }) => {
      await expect(sentencePlan.goalTitle).toHaveText(PrintPreviewPage.printPreviewGoalTitle);
      const printPage = await PrintPreviewPage.openFrom(page, sentencePlan.printAllGoals);

      await expect(printPage.printHeader).toBeVisible();
      await expect(printPage.draftWaterMark).toBeVisible();
      await expect(printPage.goalTitle).toHaveText(PrintPreviewPage.printPreviewGoalTitle);

      await printPage.exportPdfAndWaitForDownload();
    });

    test('Post Agreemet Print Preview', async ({ printPreviewPlan: sentencePlan, page }) => {
      await expect(sentencePlan.goalTitle).toHaveText(PrintPreviewPage.printPreviewGoalTitle);
      await sentencePlan.agreePlan.click();
      await sentencePlan.yesIAgree.click();
      await sentencePlan.save.click();
      await expect(page.getByText('agreed to their plan')).toBeVisible();
      const printPage = await PrintPreviewPage.openFrom(page, sentencePlan.printAllGoals);

      await expect(printPage.printHeader).toBeVisible();
      await expect(printPage.draftWaterMark).toBeHidden();
      await expect(printPage.goalTitle).toHaveText(PrintPreviewPage.printPreviewGoalTitle);

      await printPage.exportPdfAndWaitForDownload();
      await printPage.printBtn.click();
      await expect(printPage.printBtn).toBeEnabled();
      await expect(printPage.printHeader).toBeVisible();
    });
  }
);
