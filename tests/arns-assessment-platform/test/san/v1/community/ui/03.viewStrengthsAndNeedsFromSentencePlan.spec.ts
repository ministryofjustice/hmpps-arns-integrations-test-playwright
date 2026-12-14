import { expect, test as base } from '../../../../../../fixtures/ui';

const test = base.extend({
  sentencePlan: async ({ trainingLauncher, privacy, sentencePlan }, use) => {
    await trainingLauncher.customiseScenarioWithArnsApi('Y091938', '4204072');
    await trainingLauncher.generateLink.click();
    await privacy.toPlan();
    await use(sentencePlan);
  },
});

test(
  'should view Strengths and Needs assessment information as private beta user',
  {
    tag: '@test',
  },
  async ({ sentencePlan, page, createGoal, areaOfNeed }) => {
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

test(
  'should view Strengths and Needs risks and needs scores as private beta user',
  {
    tag: '@test',
  },
  async ({ sentencePlan, about }) => {
    await sentencePlan.about.click();
    await about.alcoholUse.click();

    await expect(about.assessmentInfoAndScore.filter({ hasText: 'did not have to answer' })).toHaveCount(1);
  }
);
