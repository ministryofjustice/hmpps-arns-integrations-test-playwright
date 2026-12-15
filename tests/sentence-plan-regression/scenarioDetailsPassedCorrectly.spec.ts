import { expect, test, type UiFixtures } from '../fixtures/ui';

const verifyPersonDetailsArePassedThrough = async (
  { trainingLauncher, privacy, sentencePlan }: Pick<UiFixtures, 'trainingLauncher' | 'privacy' | 'sentencePlan'>,
  scenario: string
) => {
  const personDetails = await trainingLauncher.getScenarioDetails(scenario);
  await trainingLauncher.generateHandoverLink();

  const subjectDetails = [
    personDetails.personCRN,
    personDetails.PersonPNC,
    personDetails.personName,
    personDetails.personDateOfBirth,
  ];

  await expect(privacy.page).toHaveTitle('Close other applications - Sentence plan');

  for (const detail of subjectDetails) {
    await privacy.checkSubjectDetails(detail);
  }

  await privacy.toPlan();

  for (const detail of subjectDetails) {
    await sentencePlan.checkSubjectDetails(detail);
  }

  await sentencePlan.checkPlanHeaderName(personDetails.personName);
  await sentencePlan.checkReportProblemLink(personDetails.personCRN);
  await sentencePlan.checkReportProblemLink(personDetails.personOASysPk);
};

test.describe(
  'Person details passed correctly from training launcher',
  {
    tag: '@reg',
  },
  () => {
    test('Default scenario', async ({ trainingLauncher, privacy, sentencePlan }) => {
      await verifyPersonDetailsArePassedThrough({ trainingLauncher, privacy, sentencePlan }, 'default');
    });

    test('National Rollout', async ({ trainingLauncher, privacy, sentencePlan }) => {
      await verifyPersonDetailsArePassedThrough({ trainingLauncher, privacy, sentencePlan }, 'sp-national-rollout');
    });

    test('Private Beta', async ({ trainingLauncher, privacy, sentencePlan }) => {
      await verifyPersonDetailsArePassedThrough({ trainingLauncher, privacy, sentencePlan }, 'sp-private-beta');
    });
  }
);
