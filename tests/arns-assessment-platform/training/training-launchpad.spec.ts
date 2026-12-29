import { expect, test } from '@playwright/test';
import {
  BUILT_IN_SCENARIOS,
  LAUNCHPAD_PATHS,
  SCENARIOS,
  STATUS_FILTERS,
  TrainingLaunchpadPage,
  urlMatcher,
} from '../../../page-objects/arns-assessment-platform/training-launchpad-page';
import { TrainingLauncherPage } from '../../../page-objects/arns-assessment-platform/training-launcher-page';

// Each test gets a new browser context, so a new preferences ID with no sessions or saved scenarios.
test.describe('Training launchpad', { tag: ['@training'] }, () => {
  let launchpad: TrainingLaunchpadPage;

  test.beforeEach(({ page }) => {
    launchpad = new TrainingLaunchpadPage(page);
  });

  test('should redirect to home and move between the Learners and Trainers pages', async () => {
    await test.step('/training-launchpad redirects to Home', async () => {
      await launchpad.gotoRoot();
      await launchpad.expectHome();
    });

    await test.step('Learners opens All scenarios, then Sessions opens All sessions', async () => {
      await launchpad.learnersLink.click();
      await launchpad.expectScenarios('learner');
      await launchpad.navSessions.click();
      await launchpad.expectSessions('learner');
      await expect(launchpad.sessionsEmpty).toHaveText('No sessions yet.');
    });

    await test.step('Home in the navigation returns to Home', async () => {
      await launchpad.navHome.click();
      await launchpad.expectHome();
    });

    await test.step('Trainers opens All scenarios, then Sessions and Scenarios move between the pages', async () => {
      await launchpad.trainersLink.click();
      await launchpad.expectScenarios('trainer');
      await launchpad.navSessions.click();
      await launchpad.expectSessions('trainer');
      await launchpad.navScenarios.click();
      await launchpad.expectScenarios('trainer');
    });

    await test.step('Back home returns to Home', async () => {
      await launchpad.backHome.click();
      await launchpad.expectHome();
    });

    await test.step('the header service name returns to Home', async () => {
      await launchpad.gotoSessions('trainer');
      await expect(launchpad.headerServiceNameLink).toHaveAttribute('href', LAUNCHPAD_PATHS.home);
      await launchpad.headerServiceNameLink.click();
      await launchpad.expectHome();
    });
  });

  test('should list all scenarios and switch between the scenario details tabs', async ({ page }) => {
    const row = launchpad.scenarioRow(SCENARIOS.sanCommunity);

    await test.step('All scenarios lists every built-in scenario in one column, with no sidebar', async () => {
      await launchpad.gotoScenarios('learner');
      await expect(launchpad.scenarioRows).toHaveCount(BUILT_IN_SCENARIOS.length);
      await expect(launchpad.scenarioLink(launchpad.scenarioRows)).toHaveText(BUILT_IN_SCENARIOS.map((s) => s.name));
      await expect(launchpad.scenarioSessionCount(launchpad.scenarioRows)).toHaveText(
        BUILT_IN_SCENARIOS.map(() => '0 sessions')
      );
      await expect(launchpad.scenarioLink(row)).toHaveAttribute(
        'href',
        `${LAUNCHPAD_PATHS.scenario('learner')}?scenario=${SCENARIOS.sanCommunity.id}`
      );
      // Learners cannot delete scenarios
      await expect(launchpad.deleteScenario(launchpad.scenarioRows)).toHaveCount(0);
    });

    await test.step('View scenario details opens on the Person tab', async () => {
      await expect(launchpad.scenarioPreview(row)).not.toHaveAttribute('open');
      await expect(launchpad.scenarioPreviewToggle(row)).toContainText('View scenario details');
      await launchpad.scenarioPreviewToggle(row).click();
      await expect(launchpad.scenarioPreview(row)).toHaveAttribute('open');

      await expect(launchpad.detailsTab(row, 'Person')).toHaveAttribute('aria-current', 'page');
      await expect(launchpad.detailsTab(row, 'Criminogenic needs')).not.toHaveAttribute('aria-current', /.*/);
      const person = launchpad.personTable(row);
      await expect(person).toBeVisible();
      await expect(person.getByRole('row', { name: /Name\s+Charlie Patterson/ })).toBeVisible();
      await expect(person.getByRole('row', { name: /Location\s+Community/ })).toBeVisible();
      await expect(person.getByRole('rowheader', { name: 'Scenario flags' })).toBeVisible();
      await expect(person.getByText('SAN Private Beta')).toBeVisible();
      await expect(launchpad.needsTable(row)).toHaveCount(0);
    });

    await test.step('the Criminogenic needs tab shows the needs table', async () => {
      await launchpad.detailsTab(row, 'Criminogenic needs').click();
      await launchpad.expectScenarios('learner', { scenario: SCENARIOS.sanCommunity.id, section: 'needs' });
      await expect(launchpad.scenarioPreview(row)).toHaveAttribute('open');
      await expect(launchpad.detailsTab(row, 'Criminogenic needs')).toHaveAttribute('aria-current', 'page');
      const needs = launchpad.needsTable(row);
      await expect(needs).toBeVisible();
      await expect(needs.getByRole('columnheader', { name: 'Criminogenic need' })).toBeVisible();
      await expect(needs.getByRole('columnheader', { name: 'Score' })).toBeVisible();
      await expect(needs.locator('summary').getByText('Accommodation', { exact: true })).toBeVisible();
      await expect(needs.locator('summary').getByText('Lifestyle and associates', { exact: true })).toBeVisible();
      await expect(launchpad.personTable(row)).toHaveCount(0);
      // Only the chosen scenario opens
      await expect(launchpad.scenarioPreview(launchpad.scenarioRow(SCENARIOS.sanPrison))).not.toHaveAttribute('open');
    });

    await test.step('the Person tab shows the person table again', async () => {
      await launchpad.detailsTab(row, 'Person').click();
      await launchpad.expectScenarios('learner', { scenario: SCENARIOS.sanCommunity.id, section: 'person' });
      await expect(launchpad.detailsTab(row, 'Person')).toHaveAttribute('aria-current', 'page');
      await expect(launchpad.personTable(row)).toBeVisible();
      await expect(launchpad.needsTable(row)).toHaveCount(0);
    });

    await test.step('Hide scenario details closes the details', async () => {
      await launchpad.scenarioPreviewToggle(row).click();
      await expect(launchpad.scenarioPreview(row)).not.toHaveAttribute('open');
      await expect(page.locator('.launchpad-workspace__sidebar')).toHaveCount(0);
    });
  });

  test('should start, continue, reset and delete learner sessions on a scenario page', async ({ page }) => {
    // Includes a handover round trip through the Coordinator, Handover and Sentence Plan
    test.slow();
    const scenario = SCENARIOS.sanCommunity;
    const scenarioPath = LAUNCHPAD_PATHS.scenario('learner');
    let firstSessionId = '';
    let secondSessionId = '';

    await test.step('the scenario page starts with no sessions', async () => {
      await launchpad.gotoScenarios('learner');
      await launchpad.openScenario('learner', scenario);
      // Only trainers can customise a scenario
      await expect(launchpad.customiseScenario).toHaveCount(0);
      await expect(launchpad.sessionsEmpty).toHaveText('There are no sessions for this scenario.');
      await expect(launchpad.latestSessionHeading).toHaveCount(0);
      await expect(launchpad.deleteAllSessions).toHaveCount(0);
    });

    await test.step('Start a new session adds a Not started session under Latest session', async () => {
      firstSessionId = await launchpad.startNewSession('learner', scenario);
      await expect(launchpad.latestSessionHeading).toBeVisible();
      await expect(launchpad.sessionHistoryHeading).toHaveCount(0);
      await expect(launchpad.sessionCards).toHaveCount(1);
      await expect(launchpad.sessionParts(launchpad.latestSession).person).toContainText('Charlie Patterson');
      await expect(launchpad.sessionParts(launchpad.latestSession).person).toContainText('Community');
      await expect(launchpad.deleteAllSessions).toHaveText('Delete all sessions');
    });

    await test.step('Start Sentence Plan opens Sentence Plan and Return to OASys comes back to the scenario', async () => {
      await launchpad.launchAndReturn(
        launchpad.sessionParts(launchpad.latestSession).startSentencePlan,
        /sentence-plan/,
        urlMatcher(scenarioPath, { scenario: scenario.id, history: firstSessionId })
      );
      await launchpad.expectScenarioPage('learner', scenario, { history: firstSessionId });
    });

    await test.step('the session is now In progress with Continue session', async () => {
      const card = launchpad.sessionCard(firstSessionId);
      await launchpad.expectSessionCard(card, 'In progress');
      // The return link expands the session it came from
      await expect(launchpad.sessionParts(card).toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(launchpad.sessionParts(card).reset).toBeVisible();
      await expect(launchpad.sessionParts(card).delete).toBeVisible();
    });

    await test.step('a second session becomes the latest session, with the first under Session history', async () => {
      secondSessionId = await launchpad.startNewSession('learner', scenario);
      expect(secondSessionId).not.toBe(firstSessionId);
      await expect(launchpad.latestSessionHeading).toBeVisible();
      await expect(launchpad.sessionHistoryHeading).toBeVisible();
      await expect(launchpad.previousSessions).toHaveCount(1);
      await expect(launchpad.previousSessions).toHaveAttribute('data-session-id', firstSessionId);
      await launchpad.expectSessionCard(launchpad.previousSessions, 'In progress');
      await launchpad.expectSessionCard(launchpad.latestSession, 'Not started');
      // Session actions start hidden
      await expect(launchpad.sessionParts(launchpad.previousSessions).actions).toBeHidden();
    });

    await test.step('Reset session asks first, and Cancel keeps the session In progress', async () => {
      const card = launchpad.sessionCard(firstSessionId);
      await launchpad.expandSession(card);
      await launchpad.sessionParts(card).reset.click();
      await launchpad.expectConfirmPage(
        'learner',
        'reset-session',
        'Are you sure you want to reset this session?',
        'Yes, reset session'
      );
      await expect(launchpad.confirmPerson).toContainText(`${scenario.name}, Charlie Patterson`);
      await launchpad.confirmCancel.click();
      await launchpad.expectScenarioPage('learner', scenario, { history: firstSessionId });
      await launchpad.expectSessionCard(launchpad.sessionCard(firstSessionId), 'In progress');
    });

    await test.step('Reset session makes the session Not started again', async () => {
      const card = launchpad.sessionCard(firstSessionId);
      await launchpad.sessionParts(card).reset.click();
      await launchpad.confirmButton('reset-session').click();
      await launchpad.expectScenarioPage('learner', scenario, { history: firstSessionId });
      await launchpad.expectNotification(
        'Session reset',
        `${scenario.name} session for Charlie Patterson is now Not started.`
      );
      await launchpad.expectSessionCard(card, 'Not started');
      await expect(launchpad.sessionCards).toHaveCount(2);
    });

    await test.step('Delete session removes only that session', async () => {
      const card = launchpad.sessionCard(secondSessionId);
      await launchpad.expandSession(card);
      await launchpad.sessionParts(card).delete.click();
      await launchpad.expectConfirmPage(
        'learner',
        'delete-session',
        'Are you sure you want to delete this session?',
        'Yes, delete session'
      );
      await launchpad.confirmButton('delete-session').click();
      await launchpad.expectScenarioPage('learner', scenario);
      await launchpad.expectNotification(
        'Session deleted',
        `${scenario.name} session for Charlie Patterson has been deleted.`
      );
      await expect(launchpad.sessionCard(secondSessionId)).toHaveCount(0);
      await expect(launchpad.latestSession).toHaveAttribute('data-session-id', firstSessionId);
      await expect(launchpad.sessionHistoryHeading).toHaveCount(0);
      await launchpad.dismissNotification('Session deleted');
    });

    await test.step('Delete all sessions removes every session for the scenario', async () => {
      await launchpad.startNewSession('learner', scenario);
      await expect(launchpad.sessionCards).toHaveCount(2);
      await launchpad.deleteAllSessions.click();
      await launchpad.expectConfirmPage(
        'learner',
        'delete-all-sessions',
        'Are you sure you want to delete all sessions for this scenario?',
        'Yes, delete all sessions'
      );
      await expect(launchpad.confirmPerson).toHaveText(scenario.name);
      await launchpad.confirmButton('delete-all-sessions').click();
      await launchpad.expectScenarioPage('learner', scenario);
      await launchpad.expectNotification('Sessions deleted', `All sessions for ${scenario.name} have been deleted.`);
      await expect(launchpad.sessionCards).toHaveCount(0);
      await expect(launchpad.sessionsEmpty).toHaveText('There are no sessions for this scenario.');
      await expect(launchpad.deleteAllSessions).toHaveCount(0);
      await launchpad.dismissNotification('Sessions deleted');
    });

    await test.step('Back to all scenarios shows no sessions for the scenario', async () => {
      await launchpad.backToScenarios.click();
      await launchpad.expectScenarios('learner');
      await expect(launchpad.scenarioSessionCount(launchpad.scenarioRow(scenario))).toHaveText('0 sessions');
      await expect(page).toHaveURL(urlMatcher(LAUNCHPAD_PATHS.scenarios('learner')));
    });
  });

  test('should filter All sessions by scenario and status, then reset all sessions', async () => {
    // Includes a handover redirect through the Coordinator and Handover
    test.slow();

    await test.step('All sessions starts empty with every View option', async () => {
      await launchpad.gotoSessions('learner');
      await expect(launchpad.sessionsEmpty).toHaveText('No sessions yet.');
      await expect(launchpad.deleteAllSessions).toHaveCount(0);
      await expect(launchpad.sessionsFilter.locator('option')).toHaveText([
        'All sessions',
        ...BUILT_IN_SCENARIOS.map((scenario) => scenario.filterName),
        ...STATUS_FILTERS,
      ]);
      // The select submits on change, so the Filter button only shows without JavaScript
      await expect(launchpad.sessionsFilterSubmit).toBeHidden();
    });

    await test.step('start a Community session and an In progress Prison session', async () => {
      await launchpad.sessionsStart.click();
      await launchpad.expectScenarios('learner');
      await launchpad.openScenario('learner', SCENARIOS.sanCommunity);
      await launchpad.startNewSession('learner', SCENARIOS.sanCommunity);

      await launchpad.backToScenarios.click();
      await expect(launchpad.scenarioSessionCount(launchpad.scenarioRow(SCENARIOS.sanCommunity))).toHaveText(
        '1 session'
      );
      await launchpad.openScenario('learner', SCENARIOS.sanPrison);
      await launchpad.startNewSession('learner', SCENARIOS.sanPrison);
      await launchpad.launchButton(launchpad.latestSession, 'Strengths and Needs').click();
      await launchpad.expectToLeaveLaunchpad();
    });

    await test.step('All sessions shows both sessions, newest first', async () => {
      await launchpad.gotoSessions('learner');
      await expect(launchpad.sessionCards).toHaveCount(2);
      await expect(launchpad.latestSession).toContainText(SCENARIOS.sanPrison.name);
      await launchpad.expectSessionCard(launchpad.latestSession, 'In progress');
      await expect(launchpad.previousSessions).toContainText(SCENARIOS.sanCommunity.name);
      await launchpad.expectSessionCard(launchpad.previousSessions, 'Not started');
      await expect(launchpad.deleteAllSessions).toHaveText('Delete all sessions');
    });

    await test.step('Trainers do not see learner sessions', async () => {
      await launchpad.gotoSessions('trainer');
      await expect(launchpad.sessionsEmpty).toHaveText('No sessions yet.');
      await launchpad.gotoSessions('learner');
    });

    await test.step('View by scenario shows only that scenario', async () => {
      await launchpad.filterSessions('learner', SCENARIOS.sanCommunity.filterName, SCENARIOS.sanCommunity.id);
      await expect(launchpad.sessionCards).toHaveCount(1);
      await expect(launchpad.sessionCards).toContainText(SCENARIOS.sanCommunity.name);
      // Delete all sessions only shows without a filter
      await expect(launchpad.deleteAllSessions).toHaveCount(0);

      await launchpad.filterSessions('learner', SCENARIOS.nationalRollout.filterName, SCENARIOS.nationalRollout.id);
      await expect(launchpad.sessionCards).toHaveCount(0);
      await expect(launchpad.sessionsEmpty).toHaveText('There are no sessions for this scenario.');
    });

    await test.step('View by status shows only sessions with that status', async () => {
      await launchpad.filterSessions('learner', 'Not started', 'status:Not started');
      await expect(launchpad.sessionCards).toHaveCount(1);
      await expect(launchpad.sessionCards).toContainText(SCENARIOS.sanCommunity.name);
      await launchpad.expectSessionCard(launchpad.sessionCards, 'Not started');

      await launchpad.filterSessions('learner', 'In progress', 'status:In progress');
      await expect(launchpad.sessionCards).toHaveCount(1);
      await expect(launchpad.sessionCards).toContainText(SCENARIOS.sanPrison.name);
      await launchpad.expectSessionCard(launchpad.sessionCards, 'In progress');

      await launchpad.filterSessions('learner', 'Completed', 'status:Completed');
      await expect(launchpad.sessionCards).toHaveCount(0);
      await expect(launchpad.sessionsEmpty).toHaveText('There are no sessions with this status.');
    });

    await test.step('View All sessions shows both sessions again', async () => {
      await launchpad.sessionsFilter.selectOption({ label: 'All sessions' });
      await launchpad.expectSessions('learner', { view: '' });
      await expect(launchpad.sessionCards).toHaveCount(2);
    });

    await test.step('Delete all sessions asks first, and Cancel keeps the sessions', async () => {
      await launchpad.deleteAllSessions.click();
      await launchpad.expectConfirmPage(
        'learner',
        'reset-sessions',
        'Are you sure you want to reset all sessions?',
        'Yes, reset all sessions'
      );
      await launchpad.confirmCancel.click();
      await launchpad.expectSessions('learner');
      await expect(launchpad.sessionCards).toHaveCount(2);
    });

    await test.step('confirming removes every learner session', async () => {
      await launchpad.deleteAllSessions.click();
      await launchpad.confirmButton('reset-sessions').click();
      await launchpad.expectSessions('learner');
      await launchpad.expectNotification('Sessions reset', 'All your training sessions have been deleted.');
      await expect(launchpad.sessionCards).toHaveCount(0);
      await expect(launchpad.sessionsEmpty).toHaveText('No sessions yet.');
      await launchpad.dismissNotification('Sessions reset');
      await launchpad.expectSessions('learner');
    });
  });

  test('should customise, randomise, save and delete a trainer scenario', async () => {
    const basedOn = SCENARIOS.sanCommunity;
    const scenarioName = `ATE-101 scenario ${Date.now()}`;
    const saved = { id: '', name: scenarioName, filterName: scenarioName };

    await test.step('the trainer scenario page has Customise scenario', async () => {
      await launchpad.gotoScenarios('trainer');
      // Built-in scenarios cannot be deleted
      await expect(launchpad.deleteScenario(launchpad.scenarioRows)).toHaveCount(0);
      await launchpad.openScenario('trainer', basedOn);
      await expect(launchpad.customiseScenario).toHaveText('Customise scenario');
    });

    await test.step('Customise scenario shows the form, and Cancel returns to the scenario', async () => {
      await launchpad.customiseScenario.click();
      await launchpad.expectCustomisePage(basedOn);
      await expect(launchpad.givenName).toHaveValue('Charlie');
      await expect(launchpad.familyName).toHaveValue('Patterson');
      await launchpad.customiseCancel.click();
      await launchpad.expectScenarioPage('trainer', basedOn);
    });

    await test.step('Randomise all details fills the person details and identifiers', async () => {
      await launchpad.customiseScenario.click();
      await launchpad.expectCustomisePage(basedOn);
      await expect(launchpad.crn).toHaveValue('');
      await expect(launchpad.oasysAssessmentPk).toHaveValue('');

      await launchpad.customiseRandomise.click();
      await launchpad.expectCustomisePage(basedOn);
      await expect(launchpad.givenName).not.toHaveValue('');
      await expect(launchpad.familyName).not.toHaveValue('');
      await expect(launchpad.crn).toHaveValue(/^[A-Z]\d{6}$/);
      await expect(launchpad.pnc).toHaveValue(/^\d{4}\/\d{7}[A-Z]$/);
      await expect(launchpad.oasysAssessmentPk).toHaveValue(/^\d{7}$/);
    });

    await test.step('Save as a new scenario adds it to All scenarios', async () => {
      await launchpad.customiseName.fill(scenarioName);
      await launchpad.customiseSave.click();
      await expect(launchpad.page).toHaveURL(
        (url) => urlMatcher(LAUNCHPAD_PATHS.scenarios('trainer'))(url) && url.searchParams.has('scenario')
      );
      saved.id = new URL(launchpad.page.url()).searchParams.get('scenario') ?? '';
      await launchpad.expectScenarios('trainer', { scenario: saved.id });
      await launchpad.expectNotification(
        'New scenario added',
        `${scenarioName} has been added to your scenarios list.`
      );

      await expect(launchpad.scenarioRows).toHaveCount(BUILT_IN_SCENARIOS.length + 1);
      await expect(launchpad.scenarioLink(launchpad.scenarioRows.last())).toHaveText(scenarioName);
      const row = launchpad.scenarioRow(saved);
      await expect(row).toHaveAttribute('data-scenario-id', saved.id);
      await expect(launchpad.scenarioSessionCount(row)).toHaveText('0 sessions');
      await expect(row).toContainText(`Custom scenario based on ${basedOn.name}.`);
      // Saving opens the new scenario's details
      await expect(launchpad.scenarioPreview(row)).toHaveAttribute('open');
      await expect(launchpad.deleteScenario(row)).toHaveText('Delete scenario');
    });

    await test.step('Learners see the saved scenario too, without Delete scenario', async () => {
      await launchpad.gotoScenarios('learner');
      await expect(launchpad.scenarioRow(saved)).toHaveCount(1);
      await expect(launchpad.deleteScenario(launchpad.scenarioRows)).toHaveCount(0);
    });

    await test.step('Delete scenario asks first, and Cancel keeps the scenario', async () => {
      await launchpad.gotoScenarios('trainer');
      const row = launchpad.scenarioRow(saved);
      await launchpad.scenarioPreviewToggle(row).click();
      await launchpad.deleteScenario(row).click();
      await launchpad.expectConfirmPage(
        'trainer',
        'delete-scenario',
        `Are you sure you want to delete '${scenarioName}'?`,
        'Yes, delete'
      );
      await launchpad.confirmCancel.click();
      await launchpad.expectScenarioPage('trainer', saved);
    });

    await test.step('confirming removes the scenario from All scenarios', async () => {
      await launchpad.backToScenarios.click();
      await launchpad.expectScenarios('trainer');
      const row = launchpad.scenarioRow(saved);
      await launchpad.scenarioPreviewToggle(row).click();
      await launchpad.deleteScenario(row).click();
      await launchpad.confirmButton('delete-scenario').click();
      await launchpad.expectScenarios('trainer');
      await launchpad.expectNotification('Scenario deleted', `${scenarioName} has been deleted.`);
      await expect(launchpad.scenarioRow(saved)).toHaveCount(0);
      await expect(launchpad.scenarioRows).toHaveCount(BUILT_IN_SCENARIOS.length);
      await launchpad.dismissNotification('Scenario deleted');
      await launchpad.expectScenarios('trainer');
    });
  });
});

test.describe('Training session launcher', { tag: ['@training'] }, () => {
  test('should still start a session at /training-session-launcher beside the launchpad', async ({ page }) => {
    const launcher = new TrainingLauncherPage(page);
    const launchpad = new TrainingLaunchpadPage(page);

    await test.step('the scenario browser still renders', async () => {
      await launcher.goto();
      await expect(launcher.startSession.first()).toBeVisible();
      await expect(launcher.customise.first()).toBeVisible();
    });

    await test.step('Start session still opens Your sessions with Generate link', async () => {
      await launcher.startSession.first().click();
      await expect(page).toHaveURL(/\/training-session-launcher\/sessions/);
      await expect(launcher.generateLink.first()).toBeVisible();
    });

    await test.step('the launcher session shows under the Trainers All sessions, not the Learners', async () => {
      await launchpad.gotoSessions('trainer');
      await expect(launchpad.sessionCards).toHaveCount(1);
      // Launcher sessions have no launchpad status, so they count as In progress
      await launchpad.expectSessionCard(launchpad.sessionCards, 'In progress');
      await launchpad.gotoSessions('learner');
      await expect(launchpad.sessionsEmpty).toHaveText('No sessions yet.');
    });

    await test.step('the launcher is still reachable after using the launchpad', async () => {
      await launcher.goto();
    });
  });
});
