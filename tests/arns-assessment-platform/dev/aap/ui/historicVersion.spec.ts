import { expect, test } from '../../../../fixtures/ui-api';

test.describe('National rollout', { tag: '@dev' }, () => {
  test('should navigate directly to Sentence Plan historic version', async ({ historicPlanUrl, page, privacy }) => {
    await page.goto(historicPlanUrl);
    await privacy.toHistoricPlan();

    await expect(page.getByText('This version is from')).toBeVisible();
  });
});
