import { expect, test } from '../../../../../../fixtures/ui';

test.describe(
  'Private beta',
  {
    tag: '@dev',
  },
  () => {
    test.describe.configure({ timeout: 60_000 });

    test('complete a strengths and needs assessment', async ({ privateBetaAssessment: strengthsAndNeedsPage }) => {
      await strengthsAndNeedsPage.accommodation.complete();

      await strengthsAndNeedsPage.employmentAndEducation.click();
      await strengthsAndNeedsPage.employment.complete();

      await strengthsAndNeedsPage.finances.click();
      await strengthsAndNeedsPage.finance.complete();

      await strengthsAndNeedsPage.drugUse.click();
      await strengthsAndNeedsPage.drug.complete();

      await strengthsAndNeedsPage.alcoholUse.click();
      await strengthsAndNeedsPage.alcohol.complete();

      await strengthsAndNeedsPage.healthAndWellbeing.click();
      await strengthsAndNeedsPage.health.complete();

      await strengthsAndNeedsPage.personalRelationships.click();
      await strengthsAndNeedsPage.personal.complete();

      await strengthsAndNeedsPage.behavioursAndAttitudes.click();
      await strengthsAndNeedsPage.behaviours.complete();

      await strengthsAndNeedsPage.offenceAnalysis.click();
      await strengthsAndNeedsPage.offence.complete();

      await expect(strengthsAndNeedsPage.offence.offenceAnalysisHeading).toBeVisible();
    });
  }
);
