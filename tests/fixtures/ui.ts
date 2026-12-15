import { expect, test as base } from '@playwright/test';
import { AboutPage } from '../../page-objects/arns-assessment-platform/about-page';
import { AddStepsPage } from '../../page-objects/arns-assessment-platform/add-steps-page';
import { AreaOfNeedPage } from '../../page-objects/arns-assessment-platform/area-of-need-page';
import { CreateGoalPage } from '../../page-objects/arns-assessment-platform/create-goal-page';
import { MpopPages } from '../../page-objects/arns-assessment-platform/mpop-page';
import { PreviousVersionsPage } from '../../page-objects/arns-assessment-platform/previous-versions-page';
import { PrivacyPage } from '../../page-objects/arns-assessment-platform/privacy-page';
import { SentencePlanPage } from '../../page-objects/arns-assessment-platform/sentence-plan-page';
import { TrainingLauncherPage } from '../../page-objects/arns-assessment-platform/training-launcher-page';
import { StrengthsAndNeedsPage } from '../../page-objects/strengths-and-needs/strengths-and-needs-pages';
import { PrintPreviewPage } from '../../page-objects/arns-assessment-platform/print-preview-page';

export type UiFixtures = {
  about: AboutPage;
  addSteps: AddStepsPage;
  areaOfNeed: AreaOfNeedPage;
  createGoal: CreateGoalPage;
  previousVersions: PreviousVersionsPage;
  privacy: PrivacyPage;
  sentencePlan: SentencePlanPage;
  trainingLauncher: TrainingLauncherPage;
  strengthsAndNeedsPage: StrengthsAndNeedsPage;
  nationalRolloutPlan: SentencePlanPage;
  printPreviewPlan: SentencePlanPage;
  previousVersionsPlan: SentencePlanPage;
  newPeriodOfSupervisionPlan: SentencePlanPage;
  sentencePlanWithArnsApiData: SentencePlanPage;
  privateBetaAssessment: StrengthsAndNeedsPage;
  mpopCrn: string;
  mpopSentencePlan: SentencePlanPage;
  newPathway: StrengthsAndNeedsPage;
};

export const test = base.extend<UiFixtures>({
  about: async ({ page }, use) => {
    await use(new AboutPage(page));
  },
  addSteps: async ({ page }, use) => {
    await use(new AddStepsPage(page));
  },
  areaOfNeed: async ({ page }, use) => {
    await use(new AreaOfNeedPage(page));
  },
  createGoal: async ({ page }, use) => {
    await use(new CreateGoalPage(page));
  },
  previousVersions: async ({ page }, use) => {
    await use(new PreviousVersionsPage(page));
  },
  privacy: async ({ page }, use) => {
    await use(new PrivacyPage(page));
  },
  sentencePlan: async ({ page }, use) => {
    await use(new SentencePlanPage(page));
  },
  trainingLauncher: async ({ page }, use) => {
    await use(new TrainingLauncherPage(page));
  },
  strengthsAndNeedsPage: async ({ page }, use) => {
    await use(new StrengthsAndNeedsPage(page));
  },
  nationalRolloutPlan: async ({ privacy, sentencePlan, trainingLauncher }, use) => {
    await trainingLauncher.startNationalRollout();
    await privacy.toPlan();
    await use(sentencePlan);
  },
  printPreviewPlan: async ({ addSteps, areaOfNeed, createGoal, nationalRolloutPlan, page }, use) => {
    await expect(nationalRolloutPlan.printAllGoals).toHaveCount(0);
    await nationalRolloutPlan.createGoal.click();
    await expect(page).toHaveTitle('Create a goal - Sentence plan');
    await areaOfNeed.select('Accommodation');
    await createGoal.createGoalNoAON(PrintPreviewPage.printPreviewGoalTitle);
    await addSteps.addStep();
    await use(nationalRolloutPlan);
  },
  previousVersionsPlan: async ({ privacy, sentencePlan, trainingLauncher }, use) => {
    await trainingLauncher.customiseScenario('F286273', '6019199');
    await trainingLauncher.generateLink.click();
    await privacy.toPlan();
    await use(sentencePlan);
  },
  newPeriodOfSupervisionPlan: async ({ privacy, sentencePlan, trainingLauncher }, use) => {
    await trainingLauncher.customiseSubjectDetails('I503813', '9640494');
    await trainingLauncher.newPeriodOfSupervision();
    await trainingLauncher.createSession.click();
    await trainingLauncher.generateLink.click();
    await privacy.toPlan();
    await use(sentencePlan);
  },
  sentencePlanWithArnsApiData: async ({ privacy, sentencePlan, trainingLauncher }, use) => {
    await trainingLauncher.customiseScenarioWithArnsApi('Y091938', '4204072');
    await trainingLauncher.generateLink.click();
    await privacy.toPlan();
    await use(sentencePlan);
  },
  privateBetaAssessment: async ({ privacy, strengthsAndNeedsPage, trainingLauncher }, use) => {
    await trainingLauncher.startPrivateBetaSAN();
    await privacy.toSan();
    await use(strengthsAndNeedsPage);
  },
  mpopCrn: 'X998795',
  mpopSentencePlan: async ({ page, mpopCrn, privacy, sentencePlan }, use) => {
    const mpop = new MpopPages(page);
    await page.goto(`/access/sentence-plan/crn/${mpopCrn}`);
    await mpop.authenticateWithHmppsAuthCredentials();
    await privacy.toPlan();
    await use(sentencePlan);
  },
  newPathway: async ({ privacy, strengthsAndNeedsPage, trainingLauncher }, use) => {
    await trainingLauncher.customiseSubjectDetails('E223022', '6003022');
    await trainingLauncher.newPathway('Custody');
    await trainingLauncher.createSession.click();
    await trainingLauncher.targetService.selectOption('strengths-and-needs');
    await trainingLauncher.generateLink.click();
    await privacy.toSan();
    await use(strengthsAndNeedsPage);
  },
});

export { expect } from '@playwright/test';
