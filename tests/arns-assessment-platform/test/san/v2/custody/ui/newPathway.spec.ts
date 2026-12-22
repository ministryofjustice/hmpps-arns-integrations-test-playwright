import { expect, test } from '../../../../../../fixtures/ui';

test.describe('Private beta', () => {
  test(
    'should switch from community to new pathway custody',
    {
      tag: '@test',
    },
    async ({ newPathway: strengthsAndNeedsPage }) => {
      await expect(strengthsAndNeedsPage.employmentAndEducation).toBeVisible();
    }
  );
});
