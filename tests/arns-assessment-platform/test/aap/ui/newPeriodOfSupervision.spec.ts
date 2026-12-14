import { expect, test as base } from '../../../../fixtures/ui';

const test = base.extend({
  sentencePlan: async ({ trainingLauncher, privacy, sentencePlan }, use) => {
    await trainingLauncher.customiseSubjectDetails('I503813', '9640494');
    await trainingLauncher.newPeriodOfSupervision();
    await trainingLauncher.createSession.click();
    await trainingLauncher.generateLink.click();
    await privacy.toPlan();
    await use(sentencePlan);
  },
});

test.describe('National rollout', () => {
  test.describe.configure({ timeout: 20_000 });

  test(
    'should view sentence plan as new period of supervision',
    {
      tag: '@test',
    },
    async ({ sentencePlan, page, createGoal, areaOfNeed, addSteps }) => {
      const goalTitle = 'new period of supervision';

      await test.step('create goal', async () => {
        await sentencePlan.createGoal.click();
        await expect(page).toHaveTitle('Create a goal - Sentence plan');
        await areaOfNeed.select();
        await createGoal.createGoal(goalTitle);
      });
      await test.step('add steps', async () => {
        await addSteps.addStep();
        await expect(sentencePlan.goalTitle).toHaveText(goalTitle);
      });

      await test.step('agree plan', async () => {
        await sentencePlan.agreePlan.click();
        await sentencePlan.yesIAgree.click();
        await sentencePlan.save.click();
        await expect(page.getByText('agreed to their plan')).toBeVisible();
      });

      await test.step('removed goals', async () => {
        await sentencePlan.removedGoals.click();
        await expect(sentencePlan.goalTitle).toHaveText(
          'I will work towards finding accommodation, so that I am no longer homeless'
        );
      });
    }
  );
});
