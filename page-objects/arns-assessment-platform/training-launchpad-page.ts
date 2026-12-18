import { expect, Locator, Page } from '@playwright/test';

export const LAUNCHPAD_PATHS = {
  root: '/training-launchpad',
  home: '/training-launchpad/home',
  learnerScenarios: '/training-launchpad/learner/select-a-scenario',
  learnerReset: '/training-launchpad/learner/reset-scenario',
  trainerScenarios: '/training-launchpad/trainer/select-a-scenario',
  trainerCustomise: '/training-launchpad/trainer/customise-scenario',
  trainerSessions: '/training-launchpad/trainer/your-sessions',
  trainerResetSessions: '/training-launchpad/trainer/reset-sessions',
  trainerDeleteSession: '/training-launchpad/trainer/delete-session',
  trainerDeleteScenario: '/training-launchpad/trainer/delete-scenario',
} as const;

export const LEARNER_SCENARIOS = {
  community: { id: 'san-v2-community', name: 'Strengths and Needs v2 · Community' },
  prison: { id: 'san-v2-prison', name: 'Strengths and Needs v2 · Prison' },
} as const;

export type LearnerScenario = (typeof LEARNER_SCENARIOS)[keyof typeof LEARNER_SCENARIOS];
export type LearnerService = 'Strengths and Needs' | 'Sentence Plan';
export const LEARNER_SERVICES: LearnerService[] = ['Strengths and Needs', 'Sentence Plan'];

export const CUSTOMISE_TABS = {
  Person: '#launchpad-settings-subject',
  'Criminogenic needs': '#launchpad-settings-needs',
  'Scenario flags': '#launchpad-settings-flags',
  Practitioner: '#launchpad-settings-practitioner',
} as const;

export type CustomiseTab = keyof typeof CUSTOMISE_TABS;

export type BannerTitle =
  | 'Scenario reset'
  | 'Session created'
  | 'New scenario added'
  | 'Scenario deleted'
  | 'Session deleted'
  | 'Sessions reset';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches a URL whose path is exactly `path`, with any query string or hash */
export const pathPattern = (path: string) => new RegExp(`^[^?#]*${escapeRegExp(path)}(?:[?#].*)?$`);

/**
 * The training launchpad at /training-launchpad: Home, the Learners space and the Trainers space.
 * Selectors follow the rendered templates in server/forms/training-launchpad/views of hmpps-arns-assessment-platform-ui.
 */
export class TrainingLaunchpadPage {
  readonly page: Page;

  // Shared layout
  readonly caption: Locator;
  readonly heading: Locator;
  readonly headerServiceNameLink: Locator;
  readonly backHome: Locator;
  readonly errorSummary: Locator;
  readonly notifications: Locator;

  // Home
  readonly learnersCard: Locator;
  readonly trainersCard: Locator;
  readonly learnersLink: Locator;
  readonly trainersLink: Locator;

  // Learners
  readonly learnerScenarios: Locator;
  readonly confirmResetScenario: Locator;
  readonly cancelResetScenario: Locator;

  // Trainers: Select or customise a scenario
  readonly trainerScenarioList: Locator;
  readonly savedScenarioList: Locator;
  readonly selectedScenario: Locator;
  readonly selectedScenarioName: Locator;
  readonly generateSession: Locator;
  readonly customiseScenario: Locator;
  readonly deleteScenario: Locator;
  readonly confirmDeleteScenario: Locator;

  // Trainers: Customise scenario
  readonly backToScenarios: Locator;
  readonly randomiseAllSettings: Locator;
  readonly customiseSettingsNav: Locator;
  readonly scenarioName: Locator;
  readonly givenName: Locator;
  readonly familyName: Locator;
  readonly crn: Locator;
  readonly pnc: Locator;
  readonly oasysAssessmentPk: Locator;
  readonly saveAsNewScenario: Locator;
  readonly customiseGenerateSession: Locator;
  readonly customiseCancel: Locator;

  // Trainers: Your sessions
  readonly trainerSessions: Locator;
  readonly openTrainerSession: Locator;
  readonly noSessionsMessage: Locator;
  readonly startNewSession: Locator;
  readonly resetAllSessions: Locator;
  readonly confirmDeleteSession: Locator;
  readonly confirmResetAllSessions: Locator;
  readonly confirmCancel: Locator;

  constructor(page: Page) {
    this.page = page;

    this.caption = page.locator('#launchpad-content .govuk-caption-l');
    this.heading = page.locator('#launchpad-content').getByRole('heading', { level: 1 });
    this.headerServiceNameLink = page.locator('[data-ai-id="hmpps-arns-header-link"]');
    this.backHome = page.getByRole('link', { name: 'Back home' });
    this.errorSummary = page.locator('[data-ai-id="training-launchpad-error-summary"]');
    this.notifications = page.locator('[data-ai-id="training-launchpad-notification"]');

    this.learnersCard = page.locator('[data-ai-id="training-launchpad-home-card-learners"]');
    this.trainersCard = page.locator('[data-ai-id="training-launchpad-home-card-trainers"]');
    this.learnersLink = this.learnersCard.getByRole('link', { name: 'Learners' });
    this.trainersLink = this.trainersCard.getByRole('link', { name: 'Trainers' });

    this.learnerScenarios = page.locator('[data-ai-id="training-launchpad-learner-scenarios"]');
    this.confirmResetScenario = page.getByRole('button', { name: 'Yes, reset this scenario' });
    this.cancelResetScenario = page.locator('[data-ai-id="training-launchpad-learner-reset-cancel"]');

    this.trainerScenarioList = page.locator('[data-ai-id="training-launchpad-trainer-scenarios"]');
    this.savedScenarioList = page.locator('[data-ai-id="training-launchpad-trainer-saved-scenarios"]');
    this.selectedScenario = page.locator('[data-ai-id="training-launchpad-trainer-selected-scenario"]');
    this.selectedScenarioName = page.locator('#launchpad-selected-scenario');
    this.generateSession = page.locator('[data-ai-id="training-launchpad-trainer-generate"]');
    this.customiseScenario = page.getByRole('button', { name: 'Customise scenario' });
    this.deleteScenario = page.getByRole('button', { name: 'Delete scenario' });
    this.confirmDeleteScenario = page.getByRole('button', { name: 'Yes, delete this scenario' });

    this.backToScenarios = page.getByRole('link', { name: 'Back to scenarios' });
    this.randomiseAllSettings = page.getByRole('button', { name: 'Randomise all settings' });
    this.customiseSettingsNav = page.getByRole('navigation', { name: 'Scenario settings' });
    this.scenarioName = page.locator('#scenarioName');
    this.givenName = page.locator('#givenName');
    this.familyName = page.locator('#familyName');
    this.crn = page.locator('#crn');
    this.pnc = page.locator('#pnc');
    this.oasysAssessmentPk = page.locator('#oasysAssessmentPk');
    this.saveAsNewScenario = page.getByRole('button', { name: 'Save as a new scenario' });
    this.customiseGenerateSession = page.locator('[data-ai-id="training-launchpad-customise-generate"]');
    this.customiseCancel = page.locator('[data-ai-id="training-launchpad-customise-cancel"]');

    this.trainerSessions = page.locator('[data-ai-id="training-launchpad-trainer-session"]');
    this.openTrainerSession = page.locator('details[data-ai-id="training-launchpad-trainer-session"][open]');
    this.noSessionsMessage = page.locator('[data-ai-id="training-launchpad-trainer-sessions-empty"]');
    this.startNewSession = page.getByRole('button', { name: 'Start a new session' });
    this.resetAllSessions = page.getByRole('link', { name: 'Reset all sessions' });
    this.confirmDeleteSession = page.getByRole('button', { name: 'Yes, delete this session' });
    this.confirmResetAllSessions = page.getByRole('button', { name: 'Yes, reset all sessions' });
    this.confirmCancel = page.locator('[data-ai-id="training-launchpad-trainer-confirm-cancel"]');
  }

  // Shared

  expectPage = async (path: string, caption: string, heading: string | RegExp) => {
    await expect(this.page).toHaveURL(pathPattern(path));
    await expect(this.heading).toHaveText(heading);
    await expect(this.caption).toHaveText(caption);
    await expect(this.errorSummary).toHaveCount(0);
  };

  banner = (title: BannerTitle) =>
    this.notifications.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });

  /** Checks the success banner is shown, then dismisses it */
  expectAndDismissBanner = async (title: BannerTitle) => {
    const banner = this.banner(title);
    await expect(banner).toBeVisible();
    await banner.getByRole('link', { name: 'Dismiss this message' }).click();
    await expect(banner).toHaveCount(0);
  };

  /**
   * Waits for the handover redirect to leave the launchpad, for example into the handover service, Strengths and
   * Needs or Sentence Plan. A failed launch renders the launchpad page again with an error, so it never leaves.
   */
  expectToLeaveLaunchpad = async () => {
    await this.page.waitForURL((url) => !url.pathname.startsWith(LAUNCHPAD_PATHS.root), { timeout: 45_000 });
    await expect(
      this.page.getByRole('heading', { name: /problem with the service|page not found|internal server error/i })
    ).toHaveCount(0);
  };

  // Home

  gotoRoot = async () => {
    await this.page.goto(LAUNCHPAD_PATHS.root);
  };

  gotoHome = async () => {
    await this.page.goto(LAUNCHPAD_PATHS.home);
    await this.expectHome();
  };

  expectHome = async () => {
    await this.expectPage(LAUNCHPAD_PATHS.home, 'ARNS Assess and plan', 'Training environment');
    await expect(this.learnersLink).toBeVisible();
    await expect(this.trainersLink).toBeVisible();
  };

  // Learners

  gotoLearnerScenarios = async () => {
    await this.page.goto(LAUNCHPAD_PATHS.learnerScenarios);
    await this.expectLearnerScenarios();
  };

  expectLearnerScenarios = async () => {
    await this.expectPage(LAUNCHPAD_PATHS.learnerScenarios, 'Learners', 'Start or continue a scenario');
    await expect(this.backHome).toBeVisible();
  };

  learnerScenario = (scenario: LearnerScenario) =>
    this.page.locator(`[data-ai-id="training-launchpad-learner-scenario-${scenario.id}"]`);

  learnerScenarioName = (scenario: LearnerScenario) =>
    this.learnerScenario(scenario).getByRole('heading', { level: 2, name: scenario.name });

  learnerInProgressTag = (scenario: LearnerScenario) =>
    this.learnerScenario(scenario).locator('[data-ai-id="training-launchpad-learner-in-progress"]');

  learnerLaunchButton = (scenario: LearnerScenario, mode: 'Start' | 'Continue', service: LearnerService) =>
    this.learnerScenario(scenario).getByRole('button', { name: `${mode} ${service}`, exact: true });

  learnerResetLink = (scenario: LearnerScenario) =>
    this.learnerScenario(scenario).getByRole('link', { name: `Reset scenario ${scenario.name}` });

  learnerDetails = (scenario: LearnerScenario) =>
    this.learnerScenario(scenario).locator('details[data-ai-id="training-launchpad-learner-details"]');

  /** Checks every Start or Continue button, the In progress tag and the Reset scenario link for a scenario */
  expectLearnerScenarioState = async (scenario: LearnerScenario, inProgress: boolean) => {
    const mode = inProgress ? 'Continue' : 'Start';
    const otherMode = inProgress ? 'Start' : 'Continue';

    await expect(this.learnerScenarioName(scenario)).toBeVisible();
    for (const service of LEARNER_SERVICES) {
      await expect(this.learnerLaunchButton(scenario, mode, service)).toBeVisible();
      await expect(this.learnerLaunchButton(scenario, otherMode, service)).toHaveCount(0);
    }
    if (inProgress) {
      await expect(this.learnerInProgressTag(scenario)).toHaveText('In progress');
      await expect(this.learnerResetLink(scenario)).toBeVisible();
    } else {
      await expect(this.learnerInProgressTag(scenario)).toHaveCount(0);
      await expect(this.learnerResetLink(scenario)).toHaveCount(0);
    }
  };

  launchLearnerScenario = async (scenario: LearnerScenario, mode: 'Start' | 'Continue', service: LearnerService) => {
    await this.learnerLaunchButton(scenario, mode, service).click();
    await this.expectToLeaveLaunchpad();
  };

  openLearnerScenarioDetails = async (scenario: LearnerScenario) => {
    const details = this.learnerDetails(scenario);
    await details.getByText('View scenario details', { exact: true }).click();
    await expect(details).toHaveAttribute('open', '');
  };

  scenarioDetailsTab = (container: Locator, tab: 'Person' | 'Criminogenic needs') =>
    container.getByRole('navigation', { name: 'Scenario details' }).getByRole('link', { name: tab, exact: true });

  /** The Person and Criminogenic needs tabs are links that reload the page with that tab and the details open */
  selectLearnerDetailsTab = async (scenario: LearnerScenario, tab: 'Person' | 'Criminogenic needs') => {
    const details = this.learnerDetails(scenario);
    await this.scenarioDetailsTab(details, tab).click();
    await expect(this.page).toHaveURL(
      new RegExp(`scenario=${scenario.id}&section=${tab === 'Person' ? 'person' : 'needs'}`)
    );
    await expect(details).toHaveAttribute('open', '');
    await expect(this.scenarioDetailsTab(details, tab)).toHaveAttribute('aria-current', 'page');
  };

  learnerPersonTable = (scenario: LearnerScenario) =>
    this.learnerDetails(scenario).locator('[data-ai-id="training-launchpad-details-person"]');

  learnerNeedsTable = (scenario: LearnerScenario) =>
    this.learnerDetails(scenario).locator('[data-ai-id="training-launchpad-details-needs"]');

  resetLearnerScenario = async (scenario: LearnerScenario) => {
    await this.learnerResetLink(scenario).click();
    await this.expectPage(
      LAUNCHPAD_PATHS.learnerReset,
      'Learners',
      `Are you sure you want to reset the '${scenario.name}' scenario?`
    );
    await expect(this.page).toHaveURL(new RegExp(`scenario=${scenario.id}`));
    await expect(this.cancelResetScenario).toBeVisible();
    await this.confirmResetScenario.click();
    await this.expectLearnerScenarios();
  };

  // Trainers: Select or customise a scenario

  gotoTrainerScenarios = async () => {
    await this.page.goto(LAUNCHPAD_PATHS.trainerScenarios);
    await this.expectTrainerScenarios();
  };

  expectTrainerScenarios = async () => {
    await this.expectPage(LAUNCHPAD_PATHS.trainerScenarios, 'Trainers', 'Select or customise a scenario');
    await expect(this.backHome).toBeVisible();
    await expect(this.generateSession).toBeVisible();
    await expect(this.customiseScenario).toBeVisible();
  };

  savedScenarioOption = (name: string) =>
    this.savedScenarioList.locator('[data-ai-id="training-launchpad-trainer-scenario-option"]').filter({
      has: this.page.getByText(name, { exact: true }),
    });

  // Trainers: Customise scenario

  openCustomiseScenario = async () => {
    const baseScenarioName = (await this.selectedScenarioName.innerText()).trim();
    await this.customiseScenario.click();
    await this.expectCustomiseScenario(baseScenarioName);
  };

  expectCustomiseScenario = async (baseScenarioName: string) => {
    await this.expectPage(LAUNCHPAD_PATHS.trainerCustomise, 'Trainers', 'Customise scenario');
    await expect(this.page.locator('[data-ai-id="training-launchpad-customise-based-on"]')).toContainText(
      `This scenario is based on ${baseScenarioName}`
    );
    await expect(this.backToScenarios).toBeVisible();
    await expect(this.randomiseAllSettings).toBeVisible();
    await expect(this.saveAsNewScenario).toBeVisible();
    await expect(this.customiseGenerateSession).toHaveText('Generate session');
    await expect(this.customiseCancel).toHaveText('Cancel');
  };

  customiseTab = (tab: CustomiseTab) => this.customiseSettingsNav.getByRole('link', { name: tab, exact: true });

  customiseSection = (tab: CustomiseTab) => this.page.locator(CUSTOMISE_TABS[tab]);

  /** The settings sidebar works as tabs: only the targeted section shows */
  selectCustomiseTab = async (tab: CustomiseTab) => {
    await this.customiseTab(tab).click();
    for (const other of Object.keys(CUSTOMISE_TABS) as CustomiseTab[]) {
      const section = this.customiseSection(other);
      if (other === tab) {
        await expect(section).toBeVisible();
        await expect(section.getByRole('heading', { level: 2, name: tab, exact: true })).toBeVisible();
      } else {
        await expect(section).toBeHidden();
      }
    }
  };

  personSettings = async () => ({
    givenName: await this.givenName.inputValue(),
    familyName: await this.familyName.inputValue(),
    crn: await this.crn.inputValue(),
    pnc: await this.pnc.inputValue(),
    oasysAssessmentPk: await this.oasysAssessmentPk.inputValue(),
  });

  /** Randomises the settings and checks the person and identifiers are filled with new values */
  randomiseSettings = async () => {
    const before = await this.personSettings();
    // Randomise posts the form and renders the customise page again, without a redirect
    const randomised = this.page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes(LAUNCHPAD_PATHS.trainerCustomise)
    );
    await this.randomiseAllSettings.click();
    expect((await randomised).ok()).toBe(true);
    await this.page.waitForLoadState('domcontentloaded');
    await this.expectPage(LAUNCHPAD_PATHS.trainerCustomise, 'Trainers', 'Customise scenario');
    await expect(this.crn).toHaveValue(/^[A-Z]\d{6}$/);
    await expect(this.oasysAssessmentPk).toHaveValue(/^\d+$/);
    for (const field of [this.givenName, this.familyName, this.pnc]) {
      await expect(field).not.toHaveValue('');
    }
    expect(await this.personSettings()).not.toEqual(before);
  };

  saveScenarioAs = async (name: string) => {
    await this.scenarioName.fill(name);
    await this.saveAsNewScenario.click();
    await this.expectTrainerScenarios();
    await expect(this.banner('New scenario added')).toContainText(`${name} has been added to your scenarios list.`);
    await expect(this.selectedScenarioName).toHaveText(name);
    await expect(this.savedScenarioOption(name)).toBeVisible();
    await expect(this.deleteScenario).toBeVisible();
  };

  deleteSelectedScenario = async (name: string) => {
    await this.deleteScenario.click();
    await this.expectPage(
      LAUNCHPAD_PATHS.trainerDeleteScenario,
      'Trainers',
      `Are you sure you want to delete the '${name}' scenario?`
    );
    await expect(this.confirmCancel).toBeVisible();
    await this.confirmDeleteScenario.click();
    await this.expectTrainerScenarios();
    await expect(this.banner('Scenario deleted')).toContainText(`${name} has been deleted.`);
    await expect(this.savedScenarioOption(name)).toHaveCount(0);
  };

  // Trainers: Your sessions

  gotoTrainerSessions = async () => {
    await this.page.goto(LAUNCHPAD_PATHS.trainerSessions);
    await this.expectTrainerSessions();
  };

  expectTrainerSessions = async () => {
    await this.expectPage(LAUNCHPAD_PATHS.trainerSessions, 'Trainers', 'Your sessions');
    await expect(this.backHome).toBeVisible();
    await expect(this.startNewSession).toBeVisible();
  };

  /** Generates a session from the selected scenario and checks Your sessions shows it open */
  generateSessionFromSelectedScenario = async () => {
    const scenarioName = (await this.selectedScenarioName.innerText()).trim();
    await this.generateSession.click();
    await this.expectTrainerSessions();
    await expect(this.page).toHaveURL(/[?&]session=/);
    await expect(this.banner('Session created')).toContainText(`${scenarioName} session started.`);
    await this.expectOpenSessionControls();
    return scenarioName;
  };

  expectOpenSessionControls = async () => {
    const session = this.openTrainerSession;
    await expect(session).toHaveCount(1);
    await expect(session.getByLabel('Service to open')).toBeVisible();
    await expect(session.getByRole('button', { name: 'Start session' })).toBeVisible();
    await expect(session.getByRole('link', { name: /^Delete session/ })).toBeVisible();
    await expect(this.resetAllSessions).toBeVisible();
  };

  openFirstTrainerSession = async () => {
    const session = this.trainerSessions.first();
    await session.locator('summary').click();
    await expect(session).toHaveAttribute('open', '');
    await this.expectOpenSessionControls();
  };

  startOpenSession = async () => {
    await this.openTrainerSession.getByRole('button', { name: 'Start session' }).click();
    await this.expectToLeaveLaunchpad();
  };

  deleteOpenSession = async (sessionName: string) => {
    await this.openTrainerSession.getByRole('link', { name: /^Delete session/ }).click();
    await this.expectPage(
      LAUNCHPAD_PATHS.trainerDeleteSession,
      'Trainers',
      `Are you sure you want to delete the '${sessionName}' session?`
    );
    await expect(this.confirmCancel).toBeVisible();
    await this.confirmDeleteSession.click();
    await this.expectTrainerSessions();
    await expect(this.banner('Session deleted')).toContainText(`${sessionName} has been deleted.`);
  };

  resetAllTrainerSessions = async () => {
    await this.resetAllSessions.click();
    await this.expectPage(
      LAUNCHPAD_PATHS.trainerResetSessions,
      'Trainers',
      'Are you sure you want to reset all sessions?'
    );
    await expect(this.confirmCancel).toBeVisible();
    await this.confirmResetAllSessions.click();
    await this.expectTrainerSessions();
    await expect(this.banner('Sessions reset')).toContainText('All sessions were deleted.');
  };
}
