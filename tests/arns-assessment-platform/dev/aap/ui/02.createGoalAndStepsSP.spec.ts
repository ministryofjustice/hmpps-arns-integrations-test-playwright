import { expect, test } from '../../../../fixtures/ui';

test.describe(
  'National rollout',
  {
    tag: ['@dev', '@local'],
  },
  () => {
    test('should create goal and steps as national rollout user', async ({
      nationalRolloutPlan: sentencePlan,
      page,
      areaOfNeed,
      createGoal,
      addSteps,
    }) => {
      const goalTitle = 'I will work towards finding accommodation, so that I am no longer homeless';

      await sentencePlan.createGoal.click();
      await expect(page).toHaveTitle('Create a goal - Sentence plan');
      await areaOfNeed.finances.click();
      await areaOfNeed.continue.click();
      await createGoal.searchGoal.fill(goalTitle);
      await createGoal.searchGoal.blur();
      await createGoal.relatedGoalYes.click();
      await createGoal.relatedAreaAlcohol.click();
      await createGoal.startWorkingOnThisGoalYes.click();
      await createGoal.whenAimToAchieveGoal.click();
      await createGoal.addSteps.click();
      await addSteps.whoWillDoTheStep('Probation practitioner');
      await addSteps.whatShouldTheyDo.fill('Step 1');
      await addSteps.addStatus('Not started');
      await addSteps.saveAndContinue.click();

      await expect(sentencePlan.goalTitle).toHaveText(goalTitle);
    });
  }
);
