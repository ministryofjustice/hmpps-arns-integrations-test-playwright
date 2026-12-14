import { expect, test } from '../../../../fixtures/ui';

test.describe('Private beta', () => {
  test.describe.configure({ timeout: 15_000 });

  test(
    'should display goals, steps and sentence information',
    {
      tag: '@test',
    },
    async ({ mpopSentencePlan: sentencePlan, page, mpopCrn }) => {
      await expect(sentencePlan.header).toContainText(mpopCrn);
      await expect(sentencePlan.goalTitle).toContainText('I will work towards finding accommodation');
      await expect(sentencePlan.goalSummary).toContainText('Probation practitioner');

      await sentencePlan.about.click();
      await expect(page.getByText('Adult Custody < 12m')).toBeVisible();
    }
  );
});
