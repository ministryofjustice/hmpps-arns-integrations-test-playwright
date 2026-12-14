import { expect, test } from '../../../../../../fixtures/ui-api';

test.describe(
  'Private beta',
  {
    tag: '@dev',
  },
  () => {
    test('should navigate directly to SAN historic version', async ({ historicAssessmentUrl, page, privacy }) => {
      await page.goto(historicAssessmentUrl);
      await privacy.toHistoricPlan('Strengths and needs');

      await expect(page.getByText('This version is from')).toBeVisible();
    });
  }
);
