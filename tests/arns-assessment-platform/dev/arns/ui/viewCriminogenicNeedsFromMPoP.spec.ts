import { expect, test } from '../../../../fixtures/ui';

test.describe('Private beta', () => {
  test.describe.configure({ timeout: 15_000 });

  test(
    'should view Criminogenic Needs information as mpop user',
    {
      tag: '@dev',
    },
    async ({ mpopSentencePlan: sentencePlan, page, createGoal, areaOfNeed }) => {
      await sentencePlan.createGoal.click();
      await areaOfNeed.select('Accommodation');
      await expect(page).toHaveTitle('Add goal details - Sentence plan');
      await createGoal.viewInformation.click();
      await expect(page.getByText('has already made positive changes and wants to maintain them.')).toBeVisible();

      await createGoal.changeAreaOfNeed.click();
      await areaOfNeed.select('Employment and education');
      await createGoal.viewInformation.click();
      await expect(page.getByText('does not want to answer.')).toBeVisible();
    }
  );
});
