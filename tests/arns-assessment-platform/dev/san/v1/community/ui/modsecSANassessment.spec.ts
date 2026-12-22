import { expect, test } from '../../../../../../fixtures/ui';

test.describe(
  'Private beta',
  {
    tag: '@dev',
  },
  () => {
    test('modsec give details', async ({ privateBetaAssessment: strengthsAndNeedsPage }) => {
      await strengthsAndNeedsPage.finances.click();
      await strengthsAndNeedsPage.finance.other.setChecked(true);
      await strengthsAndNeedsPage.finance.giveDetails.fill(`test '|'`);
      await strengthsAndNeedsPage.saveAndContinue.click();

      await expect(strengthsAndNeedsPage.page.getByText('406 Not Acceptable')).toBeVisible();
    });
  }
);
