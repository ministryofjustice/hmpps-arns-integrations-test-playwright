import { expect, test } from '@playwright/test';
import {
  CUSTOMISE_TABS,
  CustomiseTab,
  LAUNCHPAD_PATHS,
  LEARNER_SCENARIOS,
  TrainingLaunchpadPage,
} from '../../../page-objects/arns-assessment-platform/training-launchpad-page';

// Each test gets a new browser context, so a new preferences ID with no sessions or saved scenarios.
test.describe('Training launchpad', { tag: ['@training'] }, () => {
  let launchpad: TrainingLaunchpadPage;

  test.beforeEach(({ page }) => {
    launchpad = new TrainingLaunchpadPage(page);
  });

  test('should redirect to home and open the Learners and Trainers spaces', async () => {
    await test.step('/training-launchpad redirects to the home page', async () => {
      await launchpad.gotoRoot();
      await launchpad.expectHome();
    });

    await test.step('the Learners card opens the learner scenarios', async () => {
      await launchpad.learnersCard.click();
      await launchpad.expectLearnerScenarios();
    });

    await test.step('Back home returns to the home page', async () => {
      await launchpad.backHome.click();
      await launchpad.expectHome();
    });

    await test.step('the Trainers card opens the trainer scenarios', async () => {
      await launchpad.trainersCard.click();
      await launchpad.expectTrainerScenarios();
    });

    await test.step('the header service name returns to the home page', async () => {
      await expect(launchpad.headerServiceNameLink).toHaveAttribute('href', LAUNCHPAD_PATHS.home);
      await launchpad.headerServiceNameLink.click();
      await launchpad.expectHome();
    });
  });

  test('should show the learner scenarios and switch between the scenario details tabs', async () => {
    const scenario = LEARNER_SCENARIOS.community;

    await launchpad.gotoLearnerScenarios();

    await test.step('both learner scenarios are listed and not started', async () => {
      await launchpad.expectLearnerScenarioState(LEARNER_SCENARIOS.community, false);
      await launchpad.expectLearnerScenarioState(LEARNER_SCENARIOS.prison, false);
    });

    await test.step('View scenario details opens on the Person tab', async () => {
      await launchpad.openLearnerScenarioDetails(scenario);
      await expect(launchpad.scenarioDetailsTab(launchpad.learnerDetails(scenario), 'Person')).toHaveAttribute(
        'aria-current',
        'page'
      );
      await expect(launchpad.learnerPersonTable(scenario)).toBeVisible();
      await expect(
        launchpad.learnerPersonTable(scenario).getByRole('rowheader', { name: 'Scenario flags' })
      ).toBeVisible();
    });

    await test.step('the Criminogenic needs tab shows the needs table', async () => {
      await launchpad.selectLearnerDetailsTab(scenario, 'Criminogenic needs');
      await expect(launchpad.learnerNeedsTable(scenario)).toBeVisible();
      await expect(launchpad.learnerNeedsTable(scenario).getByRole('columnheader', { name: 'Score' })).toBeVisible();
      await expect(launchpad.learnerPersonTable(scenario)).toHaveCount(0);
    });

    await test.step('the Person tab shows the person table again', async () => {
      await launchpad.selectLearnerDetailsTab(scenario, 'Person');
      await expect(launchpad.learnerPersonTable(scenario)).toBeVisible();
      await expect(launchpad.learnerNeedsTable(scenario)).toHaveCount(0);
    });
  });

  test('should start, continue and reset a learner scenario', async () => {
    // Two handover round trips through the Coordinator and handover services
    test.slow();
    const scenario = LEARNER_SCENARIOS.community;

    await test.step('Start Strengths and Needs leaves the launchpad through the handover link', async () => {
      await launchpad.gotoLearnerScenarios();
      await launchpad.expectLearnerScenarioState(scenario, false);
      await launchpad.launchLearnerScenario(scenario, 'Start', 'Strengths and Needs');
    });

    await test.step('the scenario shows as in progress with Continue buttons', async () => {
      await launchpad.gotoLearnerScenarios();
      await launchpad.expectLearnerScenarioState(scenario, true);
      await launchpad.expectLearnerScenarioState(LEARNER_SCENARIOS.prison, false);
    });

    await test.step('Continue Sentence Plan leaves the launchpad through the handover link', async () => {
      await launchpad.launchLearnerScenario(scenario, 'Continue', 'Sentence Plan');
    });

    await test.step('Reset scenario removes the progress', async () => {
      await launchpad.gotoLearnerScenarios();
      await launchpad.expectLearnerScenarioState(scenario, true);
      await launchpad.resetLearnerScenario(scenario);
      await expect(launchpad.banner('Scenario reset')).toContainText(`${scenario.name} has been reset.`);
      await launchpad.expectLearnerScenarioState(scenario, false);
      await launchpad.expectAndDismissBanner('Scenario reset');
      await launchpad.expectLearnerScenarios();
    });
  });

  test('should customise, save and delete a trainer scenario', async () => {
    const scenarioName = `ATE-101 scenario ${Date.now()}`;

    await test.step('Home, Trainers, Select or customise a scenario', async () => {
      await launchpad.gotoHome();
      await launchpad.trainersLink.click();
      await launchpad.expectTrainerScenarios();
      await expect(launchpad.deleteScenario).toHaveCount(0);
    });

    await test.step('Customise scenario shows the settings tabs', async () => {
      await launchpad.openCustomiseScenario();
      for (const tab of Object.keys(CUSTOMISE_TABS) as CustomiseTab[]) {
        await expect(launchpad.customiseTab(tab)).toBeVisible();
      }
      for (const tab of ['Criminogenic needs', 'Scenario flags', 'Practitioner', 'Person'] as CustomiseTab[]) {
        await launchpad.selectCustomiseTab(tab);
      }
    });

    await test.step('Randomise all settings fills the person and identifiers with new values', async () => {
      await launchpad.randomiseSettings();
    });

    await test.step('Save as a new scenario adds it to Your scenarios', async () => {
      await launchpad.saveScenarioAs(scenarioName);
      await launchpad.expectAndDismissBanner('New scenario added');
    });

    await test.step('Delete scenario removes the saved scenario', async () => {
      await launchpad.savedScenarioOption(scenarioName).click();
      await expect(launchpad.selectedScenarioName).toHaveText(scenarioName);
      await launchpad.deleteSelectedScenario(scenarioName);
      await launchpad.expectAndDismissBanner('Scenario deleted');
      await expect(launchpad.savedScenarioList).toHaveCount(0);
    });
  });

  test('should generate, start, delete and reset trainer sessions', async () => {
    // Includes a handover round trip through the Coordinator and handover services
    test.slow();
    let sessionName = '';

    await test.step('Your sessions starts empty', async () => {
      await launchpad.gotoTrainerSessions();
      await expect(launchpad.noSessionsMessage).toBeVisible();
      await expect(launchpad.resetAllSessions).toHaveCount(0);
    });

    await test.step('Generate session opens Your sessions with the new session', async () => {
      await launchpad.gotoTrainerScenarios();
      sessionName = await launchpad.generateSessionFromSelectedScenario();
      await expect(launchpad.trainerSessions).toHaveCount(1);
    });

    await test.step('Start session leaves the launchpad through the handover link', async () => {
      await launchpad.startOpenSession();
    });

    await test.step('Delete session removes the session', async () => {
      await launchpad.gotoTrainerSessions();
      await expect(launchpad.trainerSessions).toHaveCount(1);
      await launchpad.openFirstTrainerSession();
      await launchpad.deleteOpenSession(sessionName);
      await expect(launchpad.noSessionsMessage).toBeVisible();
      await launchpad.expectAndDismissBanner('Session deleted');
    });

    await test.step('Reset all sessions removes every session', async () => {
      await launchpad.startNewSession.click();
      await launchpad.expectTrainerScenarios();
      await launchpad.generateSessionFromSelectedScenario();
      await expect(launchpad.trainerSessions).toHaveCount(1);
      await launchpad.resetAllTrainerSessions();
      await expect(launchpad.noSessionsMessage).toBeVisible();
      await expect(launchpad.trainerSessions).toHaveCount(0);
      await launchpad.expectAndDismissBanner('Sessions reset');
    });
  });
});

test.describe('Training session launcher', { tag: ['@training'] }, () => {
  test('should still show the scenario browser at /training-session-launcher/browse', async ({ page }) => {
    await page.goto('/training-session-launcher/browse');
    await expect(page).toHaveURL(/\/training-session-launcher\/browse/);
    await expect(page.getByRole('heading', { level: 1, name: 'Select a scenario' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start session' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Customise scenario' }).first()).toBeVisible();
  });
});
