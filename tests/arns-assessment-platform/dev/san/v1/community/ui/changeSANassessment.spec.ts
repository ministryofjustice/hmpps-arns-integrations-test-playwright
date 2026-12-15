import { queryAssessment } from '../../../../../../../utils/aapClient';
import type { AssessmentQueryResponse, MultiValue } from '../../../../../../../utils/aap/assessmentTypes';
import { expect, test } from '../../../../../../fixtures/ui-api';

test.describe(
  'Private beta',
  {
    tag: '@dev',
  },
  () => {
    test('change drugs on a strengths and needs assessment', async ({
      assessmentWithDrugs: assessmentId,
      privateBetaAssessment: strengthsAndNeedsPage,
      aapApi,
    }) => {
      await strengthsAndNeedsPage.drugUse.click();
      await strengthsAndNeedsPage.back.click();
      await expect(strengthsAndNeedsPage.drug.drugMisused).toBeChecked();
      await strengthsAndNeedsPage.drug.drugMisused.setChecked(false);
      await strengthsAndNeedsPage.drug.drugMisusedBenzo.setChecked(true);
      await expect(strengthsAndNeedsPage.drug.drugMisused).not.toBeChecked();
      await strengthsAndNeedsPage.drug.drugLastUsed.setChecked(true);
      await strengthsAndNeedsPage.saveAndContinue.click();
      await expect(
        strengthsAndNeedsPage.page.getByRole('heading', { name: 'Benzodiazepines (including diazepam, temazepam)' })
      ).toBeVisible();

      const queryResponse = (await queryAssessment(aapApi, assessmentId)) as AssessmentQueryResponse;

      expect(queryResponse).toBeTruthy();
      const selectedDrugs = queryResponse.queries[0].result.answers.select_misused_drugs as MultiValue;
      expect(selectedDrugs.values).not.toContain('AMPHETAMINES');
      expect(queryResponse.queries[0].result.answers).not.toHaveProperty('drug_last_used_amphetamines');
      expect(queryResponse.queries[0].result.answers).not.toHaveProperty('how_often_used_last_six_months_amphetamines');
      expect(queryResponse.queries[0].result.answers).not.toHaveProperty(
        'how_often_used_last_six_months_amphetamines_details'
      );
      expect(queryResponse.queries[0].result.answers).not.toHaveProperty('drugs_injected_amphetamines');
      expect(queryResponse.queries[0].result.answers).not.toHaveProperty('drugs_injected');
    });

    test('change accommodation on a strengths and needs assessment', async ({
      assessmentWithAccommodation: assessmentId,
      privateBetaAssessment: strengthsAndNeedsPage,
      aapApi,
    }) => {
      await strengthsAndNeedsPage.back.click();
      await expect(strengthsAndNeedsPage.accommodation.homeowner).toBeChecked();
      await strengthsAndNeedsPage.accommodation.temporary.setChecked(true);
      await expect(strengthsAndNeedsPage.accommodation.settled).not.toBeChecked();
      await strengthsAndNeedsPage.accommodation.unknown.setChecked(true);
      await strengthsAndNeedsPage.saveAndContinue.click();
      await expect(strengthsAndNeedsPage.page.getByText(/accommodation suitable/).first()).toBeVisible();

      const queryResponse = (await queryAssessment(aapApi, assessmentId)) as AssessmentQueryResponse;

      expect(queryResponse).toBeTruthy();
      expect(queryResponse.queries[0].result.answers).not.toHaveProperty('living_with');
      expect(queryResponse.queries[0].result.answers).not.toHaveProperty('type_of_settled_accommodation');
    });
  }
);
