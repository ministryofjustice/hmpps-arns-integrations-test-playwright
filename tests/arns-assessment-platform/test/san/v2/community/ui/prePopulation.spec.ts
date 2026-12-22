import { expect, test } from '../../../../../../fixtures/ui';

test.describe('Private beta', () => {
  test(
    'should display pre-populated data',
    {
      tag: '@test',
    },
    async ({ prePopulation: strengthsAndNeedsPage }) => {
      await strengthsAndNeedsPage.offenceAnalysis.click();
      await expect(strengthsAndNeedsPage.offence.offenceDescription).toHaveText('e2e test');
    }
  );
});
