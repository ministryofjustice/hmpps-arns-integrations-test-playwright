import { expect, test } from '../../../../fixtures/ui-api';

test.describe(
  'National rollout',
  {
    tag: '@dev',
  },
  () => {
    test('should agree plan', async ({ planWithGoal: sentencePlan, page }) => {
      await sentencePlan.agreePlan.click();
      await sentencePlan.yesIAgree.click();
      await sentencePlan.save.click();
      await expect(page.getByText('agreed to their plan')).toBeVisible();

      await sentencePlan.planHistory.click();
      await expect(page.getByText('Plan agreed')).toBeVisible();
    });
  }
);
