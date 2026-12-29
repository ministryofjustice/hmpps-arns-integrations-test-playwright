import { expect, Locator, Page } from '@playwright/test';

export type LaunchpadRole = 'learner' | 'trainer';

export const ROLE_CAPTIONS: Record<LaunchpadRole, string> = {
  learner: 'Learners',
  trainer: 'Trainers',
};

const LAUNCHPAD_ROOT = '/training-launchpad';

export const LAUNCHPAD_PATHS = {
  root: LAUNCHPAD_ROOT,
  home: `${LAUNCHPAD_ROOT}/home`,
  scenarios: (role: LaunchpadRole) => `${LAUNCHPAD_ROOT}/${role}/select-a-scenario`,
  scenario: (role: LaunchpadRole) => `${LAUNCHPAD_ROOT}/${role}/scenario`,
  sessions: (role: LaunchpadRole) => `${LAUNCHPAD_ROOT}/${role}/your-sessions`,
  confirm: (role: LaunchpadRole, kind: ConfirmKind) => `${LAUNCHPAD_ROOT}/${role}/${kind}`,
  customise: `${LAUNCHPAD_ROOT}/trainer/customise-scenario`,
} as const;

export interface LaunchpadScenario {
  id: string;
  /** Name in the scenario list, on the scenario page and on session cards */
  name: string;
  /** Shorter name in the All sessions View filter */
  filterName: string;
}

/** Built-in scenarios, in the order All scenarios lists them */
export const SCENARIOS = {
  default: { id: 'default', name: 'Sentence Plan · Random practice case', filterName: 'SP · Random practice case' },
  nationalRollout: {
    id: 'sp-national-rollout',
    name: 'Sentence Plan · National Rollout',
    filterName: 'SP · National Rollout',
  },
  privateBeta: {
    id: 'sp-private-beta',
    name: 'Strengths and Needs & Sentence Plan · Private Beta',
    filterName: 'SAN & SP · Private Beta',
  },
  pqip: { id: 'pqip-pso-entrant-training', name: 'PQiP/PSO Entrant Training', filterName: 'PQiP/PSO Entrant Training' },
  pom: { id: 'pom-module-8', name: 'POM Module 8', filterName: 'POM Module 8' },
  sanCommunity: {
    id: 'san-v2-community',
    name: 'Strengths and Needs v2 · Community',
    filterName: 'SAN v2 · Community',
  },
  sanPrison: { id: 'san-v2-prison', name: 'Strengths and Needs v2 · Prison', filterName: 'SAN v2 · Prison' },
} as const satisfies Record<string, LaunchpadScenario>;

export const BUILT_IN_SCENARIOS: LaunchpadScenario[] = Object.values(SCENARIOS);

export const STATUS_FILTERS = ['Not started', 'In progress', 'Completed'] as const;

export type SessionStatus = (typeof STATUS_FILTERS)[number];

export type LaunchService = 'Strengths and Needs' | 'Sentence Plan';

export type ConfirmKind =
  'reset-session' | 'delete-session' | 'delete-all-sessions' | 'reset-sessions' | 'delete-scenario';

export type NotificationTitle =
  | 'Session reset'
  | 'Session deleted'
  | 'Sessions deleted'
  | 'Sessions reset'
  | 'New scenario added'
  | 'Scenario deleted';

const ai = (id: string) => `[data-ai-id="${id}"]`;

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches a URL whose path is exactly `path`, with any query string or hash */
export const pathPattern = (path: string) => new RegExp(`^[^?#]*${escapeRegExp(path)}(?:[?#].*)?$`);

/** Matches a URL with exactly `path` and a query that contains every `query` entry, in any order */
export const urlMatcher =
  (path: string, query: Record<string, string> = {}) =>
  (url: URL) =>
    url.pathname === path && Object.entries(query).every(([key, value]) => url.searchParams.get(key) === value);

/** Return links on the Strengths and Needs and Sentence Plan pages a handover opens, which go back to the launchpad */
const RETURN_TO_LAUNCHPAD = ['privacy-page-return-to-oasys-link', 'return-to-oasys-link', 'return-to-oasys-button']
  .map(ai)
  .join(', ');

/**
 * The training launchpad at /training-launchpad, following the research prototype's design journey:
 * Home, then for Learners and Trainers: All scenarios, a page per scenario, All sessions and the confirmation pages.
 * Trainers also have Customise scenario and Delete scenario.
 * Selectors follow server/forms/training-launchpad/views in hmpps-arns-assessment-platform-ui.
 */
export class TrainingLaunchpadPage {
  readonly page: Page;

  // Layout
  readonly content: Locator;
  readonly caption: Locator;
  readonly heading: Locator;
  readonly headerServiceNameLink: Locator;
  readonly navigation: Locator;
  readonly navHome: Locator;
  readonly navScenarios: Locator;
  readonly navSessions: Locator;
  readonly backHome: Locator;
  readonly backToScenarios: Locator;
  readonly errorSummary: Locator;
  readonly notifications: Locator;

  // Home
  readonly learnersCard: Locator;
  readonly trainersCard: Locator;
  readonly learnersLink: Locator;
  readonly trainersLink: Locator;

  // All scenarios
  readonly scenarioRows: Locator;
  readonly legacySidebar: Locator;

  // Scenario page
  readonly createSession: Locator;
  readonly customiseScenario: Locator;
  readonly latestSessionHeading: Locator;
  readonly sessionHistoryHeading: Locator;
  readonly latestSession: Locator;
  readonly previousSessions: Locator;
  readonly sessionCards: Locator;
  readonly sessionsEmpty: Locator;
  readonly deleteAllSessions: Locator;

  // All sessions
  readonly sessionsStart: Locator;
  readonly sessionsFilter: Locator;
  readonly sessionsFilterSubmit: Locator;

  // Confirmation pages
  readonly confirmTitle: Locator;
  readonly confirmPerson: Locator;
  readonly confirmCancel: Locator;

  // Customise scenario
  readonly customiseBasedOn: Locator;
  readonly customiseName: Locator;
  readonly customiseSave: Locator;
  readonly customiseCancel: Locator;
  readonly customiseRandomise: Locator;
  readonly givenName: Locator;
  readonly familyName: Locator;
  readonly crn: Locator;
  readonly pnc: Locator;
  readonly oasysAssessmentPk: Locator;

  constructor(page: Page) {
    this.page = page;

    this.content = page.locator('#launchpad-content');
    this.caption = this.content.locator('.govuk-caption-l');
    this.heading = this.content.getByRole('heading', { level: 1 });
    this.headerServiceNameLink = page.locator(ai('hmpps-arns-header-link'));
    this.navigation = page.locator(ai('training-launchpad-navigation'));
    this.navHome = page.locator(ai('training-launchpad-nav-home'));
    this.navScenarios = page.locator(ai('training-launchpad-nav-scenarios'));
    this.navSessions = page.locator(ai('training-launchpad-nav-sessions'));
    this.backHome = page.locator(ai('training-launchpad-back-home'));
    this.backToScenarios = page.locator(ai('training-launchpad-back-to-scenarios'));
    this.errorSummary = page.locator(ai('training-launchpad-error-summary'));
    this.notifications = page.locator(ai('training-launchpad-notification'));

    this.learnersCard = page.locator(ai('training-launchpad-home-card-learners'));
    this.trainersCard = page.locator(ai('training-launchpad-home-card-trainers'));
    this.learnersLink = this.learnersCard.getByRole('link', { name: 'Learners', exact: true });
    this.trainersLink = this.trainersCard.getByRole('link', { name: 'Trainers', exact: true });

    this.scenarioRows = page.locator(ai('training-launchpad-scenario-row'));
    // The earlier launchpad design picked scenarios from a sidebar
    this.legacySidebar = page.locator(
      [
        '.launchpad-workspace__sidebar',
        ai('training-launchpad-trainer-scenarios'),
        ai('training-launchpad-trainer-scenario-option'),
        ai('training-launchpad-learner-scenarios'),
      ].join(', ')
    );

    this.createSession = page.locator(ai('training-launchpad-create-session'));
    this.customiseScenario = page.locator(ai('training-launchpad-customise-scenario'));
    this.latestSessionHeading = page.getByRole('heading', { level: 2, name: 'Latest session', exact: true });
    this.sessionHistoryHeading = page.getByRole('heading', { level: 2, name: 'Session history', exact: true });
    this.latestSession = page.locator(`${ai('training-launchpad-latest-session')} ${ai('training-launchpad-session')}`);
    this.previousSessions = page.locator(
      `${ai('training-launchpad-previous-sessions')} ${ai('training-launchpad-session')}`
    );
    this.sessionCards = page.locator(ai('training-launchpad-session'));
    this.sessionsEmpty = page.locator(ai('training-launchpad-sessions-empty'));
    this.deleteAllSessions = page.locator(ai('training-launchpad-delete-all-sessions'));

    this.sessionsStart = page.locator(ai('training-launchpad-sessions-start'));
    this.sessionsFilter = page.locator(ai('training-launchpad-sessions-filter-select'));
    this.sessionsFilterSubmit = page.locator(ai('training-launchpad-sessions-filter-submit'));

    this.confirmTitle = page.locator(ai('training-launchpad-confirm-title'));
    this.confirmPerson = page.locator(ai('training-launchpad-confirm-person'));
    this.confirmCancel = page.locator(ai('training-launchpad-confirm-cancel'));

    this.customiseBasedOn = page.locator(ai('training-launchpad-customise-based-on'));
    this.customiseName = page.locator(ai('training-launchpad-customise-name'));
    this.customiseSave = page.locator(ai('training-launchpad-customise-save'));
    this.customiseCancel = page.locator(ai('training-launchpad-customise-cancel'));
    this.customiseRandomise = page.locator(ai('training-launchpad-customise-randomise'));
    this.givenName = page.locator('#givenName');
    this.familyName = page.locator('#familyName');
    this.crn = page.locator('#crn');
    this.pnc = page.locator('#pnc');
    this.oasysAssessmentPk = page.locator('#oasysAssessmentPk');
  }

  // Layout

  expectPage = async (path: string, caption: string, heading: string, query: Record<string, string> = {}) => {
    await expect(this.page).toHaveURL(urlMatcher(path, query));
    await expect(this.heading).toHaveText(heading);
    await expect(this.caption).toHaveText(caption);
    await expect(this.errorSummary).toHaveCount(0);
  };

  /** Checks the Home, Scenarios and Sessions links, and which one is current */
  expectNavigation = async (
    role: LaunchpadRole | undefined,
    current: 'home' | 'scenarios' | 'scenario' | 'sessions'
  ) => {
    await expect(this.navigation).toBeVisible();
    await expect(this.navHome).toHaveAttribute('href', LAUNCHPAD_PATHS.home);

    if (!role) {
      await expect(this.navHome).toHaveAttribute('aria-current', 'page');
      await expect(this.navScenarios).toHaveCount(0);
      await expect(this.navSessions).toHaveCount(0);
      return;
    }

    await expect(this.navHome).not.toHaveAttribute('aria-current', /.*/);
    await expect(this.navScenarios).toHaveAttribute('href', LAUNCHPAD_PATHS.scenarios(role));
    await expect(this.navSessions).toHaveAttribute('href', LAUNCHPAD_PATHS.sessions(role));

    if (current === 'scenarios') {
      await expect(this.navScenarios).toHaveAttribute('aria-current', 'page');
    } else if (current === 'scenario') {
      await expect(this.navScenarios).toHaveAttribute('aria-current', 'location');
    } else {
      await expect(this.navScenarios).not.toHaveAttribute('aria-current', /.*/);
    }

    if (current === 'sessions') {
      await expect(this.navSessions).toHaveAttribute('aria-current', 'page');
    } else {
      await expect(this.navSessions).not.toHaveAttribute('aria-current', /.*/);
    }
  };

  notification = (title: NotificationTitle) =>
    this.notifications.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });

  expectNotification = async (title: NotificationTitle, message: string) => {
    await expect(this.notification(title)).toBeVisible();
    await expect(this.notification(title)).toContainText(message);
  };

  /** Dismisses a notification, which reloads the page without it */
  dismissNotification = async (title: NotificationTitle) => {
    const notification = this.notification(title);
    await expect(notification).toBeVisible();
    await notification.locator(ai('training-launchpad-notification-dismiss')).click();
    await expect(notification).toHaveCount(0);
    await expect(this.notifications).toHaveCount(0);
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
    await expect(this.learnersCard).toContainText('Quickly start or continue existing training scenarios');
    await expect(this.trainersCard).toContainText('Advanced controls to customise training scenarios');
    await this.expectNavigation(undefined, 'home');
  };

  // All scenarios

  gotoScenarios = async (role: LaunchpadRole) => {
    await this.page.goto(LAUNCHPAD_PATHS.scenarios(role));
    await this.expectScenarios(role);
  };

  expectScenarios = async (role: LaunchpadRole, query: Record<string, string> = {}) => {
    await this.expectPage(LAUNCHPAD_PATHS.scenarios(role), ROLE_CAPTIONS[role], 'All scenarios', query);
    await this.expectNavigation(role, 'scenarios');
    await expect(this.backHome).toHaveAttribute('href', LAUNCHPAD_PATHS.home);
    await expect(this.legacySidebar).toHaveCount(0);
  };

  scenarioRow = (scenario: Pick<LaunchpadScenario, 'name'>) =>
    this.scenarioRows.filter({
      has: this.page.locator(ai('training-launchpad-scenario-link')).getByText(scenario.name, { exact: true }),
    });

  scenarioLink = (row: Locator) => row.locator(ai('training-launchpad-scenario-link'));

  scenarioSessionCount = (row: Locator) => row.locator(ai('training-launchpad-scenario-session-count'));

  scenarioPreview = (row: Locator) => row.locator(ai('training-launchpad-scenario-preview'));

  scenarioPreviewToggle = (row: Locator) => row.locator(ai('training-launchpad-scenario-preview-toggle'));

  detailsTab = (container: Locator, tab: 'Person' | 'Criminogenic needs') =>
    container.locator(
      ai(tab === 'Person' ? 'training-launchpad-details-tab-person' : 'training-launchpad-details-tab-needs')
    );

  personTable = (container: Locator) => container.locator(ai('training-launchpad-details-person'));

  needsTable = (container: Locator) => container.locator(ai('training-launchpad-details-needs'));

  deleteScenario = (row: Locator) => row.locator(ai('training-launchpad-delete-scenario'));

  openScenario = async (role: LaunchpadRole, scenario: LaunchpadScenario) => {
    await this.scenarioLink(this.scenarioRow(scenario)).click();
    await this.expectScenarioPage(role, scenario);
  };

  // Scenario page

  gotoScenario = async (role: LaunchpadRole, scenario: LaunchpadScenario) => {
    await this.page.goto(`${LAUNCHPAD_PATHS.scenario(role)}?scenario=${scenario.id}`);
    await this.expectScenarioPage(role, scenario);
  };

  expectScenarioPage = async (role: LaunchpadRole, scenario: LaunchpadScenario, query: Record<string, string> = {}) => {
    await this.expectPage(LAUNCHPAD_PATHS.scenario(role), 'Scenario', scenario.name, {
      scenario: scenario.id,
      ...query,
    });
    await this.expectNavigation(role, 'scenario');
    await expect(this.backToScenarios).toHaveText('Back to all scenarios');
    await expect(this.backToScenarios).toHaveAttribute('href', LAUNCHPAD_PATHS.scenarios(role));
    await expect(this.createSession).toHaveText('Start a new session');
  };

  /** Starts a new session on the scenario page and returns its ID */
  startNewSession = async (role: LaunchpadRole, scenario: LaunchpadScenario): Promise<string> => {
    await this.createSession.click();
    await expect(this.page).toHaveURL(
      (url) =>
        urlMatcher(LAUNCHPAD_PATHS.scenario(role), { scenario: scenario.id })(url) && url.searchParams.has('created')
    );
    const sessionId = new URL(this.page.url()).searchParams.get('created') ?? '';
    expect(sessionId).not.toBe('');
    await expect(this.latestSession).toHaveAttribute('data-session-id', sessionId);
    await this.expectSessionCard(this.latestSession, 'Not started');

    return sessionId;
  };

  // Session cards

  sessionCard = (sessionId: string) => this.sessionCards.and(this.page.locator(`[data-session-id="${sessionId}"]`));

  sessionParts = (card: Locator) => ({
    toggle: card.locator(ai('training-launchpad-session-toggle')),
    status: card.locator(ai('training-launchpad-session-status')),
    person: card.locator(ai('training-launchpad-session-person')),
    startStrengthsAndNeeds: card.locator(ai('training-launchpad-start-strengths-and-needs')),
    startSentencePlan: card.locator(ai('training-launchpad-start-sentence-plan')),
    continueSession: card.locator(ai('training-launchpad-continue-session')),
    actions: card.locator(ai('training-launchpad-session-actions')),
    reset: card.locator(ai('training-launchpad-reset-session')),
    delete: card.locator(ai('training-launchpad-delete-session')),
  });

  /** Checks a session's status tag and the buttons that go with it */
  expectSessionCard = async (card: Locator, status: SessionStatus) => {
    const parts = this.sessionParts(card);
    await expect(parts.status).toHaveText(status);

    if (status === 'Not started') {
      await expect(parts.startStrengthsAndNeeds).toHaveText('Start Strengths and Needs');
      await expect(parts.startSentencePlan).toHaveText('Start Sentence Plan');
      await expect(parts.continueSession).toHaveCount(0);
      await expect(parts.reset).toHaveCount(0);
    } else {
      await expect(parts.continueSession).toHaveText('Continue session');
      await expect(parts.startStrengthsAndNeeds).toHaveCount(0);
      await expect(parts.startSentencePlan).toHaveCount(0);
      await expect(parts.reset).toHaveCount(1);
    }
  };

  /** Opens a session's Reset session and Delete session actions, which start hidden */
  expandSession = async (card: Locator) => {
    const parts = this.sessionParts(card);

    if ((await parts.toggle.getAttribute('aria-expanded')) !== 'true') {
      await parts.toggle.click();
    }
    await expect(parts.toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(parts.actions).toBeVisible();
  };

  launchButton = (card: Locator, service: LaunchService) => {
    const parts = this.sessionParts(card);
    return service === 'Strengths and Needs' ? parts.startStrengthsAndNeeds : parts.startSentencePlan;
  };

  /**
   * Waits for the handover redirect to leave the launchpad. A failed launch renders the launchpad page again with an
   * error, so the browser never leaves.
   */
  expectToLeaveLaunchpad = async () => {
    await this.page.waitForURL((url) => !url.pathname.startsWith(LAUNCHPAD_ROOT), { timeout: 45_000 });
  };

  /**
   * Opens a session in a service through the Handover service, then follows the service's Return to OASys link,
   * which the launchpad points back at the page the session was opened from.
   */
  launchAndReturn = async (launch: Locator, servicePath: RegExp, returnTo: (url: URL) => boolean) => {
    await launch.click();
    await this.expectToLeaveLaunchpad();

    const returnLink = this.page.locator(RETURN_TO_LAUNCHPAD).first();
    await expect(returnLink).toBeVisible({ timeout: 45_000 });
    await expect(this.page).toHaveURL(servicePath);

    const href = await returnLink.getAttribute('href');
    expect(returnTo(new URL(href ?? '', this.page.url()))).toBe(true);

    await returnLink.click();
    await expect(this.page).toHaveURL(returnTo);
    await expect(this.errorSummary).toHaveCount(0);
  };

  // All sessions

  gotoSessions = async (role: LaunchpadRole) => {
    await this.page.goto(LAUNCHPAD_PATHS.sessions(role));
    await this.expectSessions(role);
  };

  expectSessions = async (role: LaunchpadRole, query: Record<string, string> = {}) => {
    await this.expectPage(LAUNCHPAD_PATHS.sessions(role), ROLE_CAPTIONS[role], 'All sessions', query);
    await this.expectNavigation(role, 'sessions');
    await expect(this.sessionsStart).toHaveText('Start a new session');
    await expect(this.sessionsStart).toHaveAttribute('href', LAUNCHPAD_PATHS.scenarios(role));
    await expect(this.page.getByLabel('View', { exact: true })).toBeVisible();
  };

  /** Picks a View option. The select submits its form on change, so the page reloads with the filter */
  filterSessions = async (role: LaunchpadRole, option: string, view: string) => {
    await this.sessionsFilter.selectOption({ label: option });
    await this.expectSessions(role, { view });
    await expect(this.sessionsFilter.locator('option:checked')).toHaveText(option);
  };

  // Confirmation pages

  confirmButton = (kind: ConfirmKind) => this.page.locator(ai(`training-launchpad-confirm-${kind}`));

  expectConfirmPage = async (role: LaunchpadRole, kind: ConfirmKind, title: string, confirmText: string) => {
    await expect(this.page).toHaveURL(pathPattern(LAUNCHPAD_PATHS.confirm(role, kind)));
    await expect(this.caption).toHaveText('Training');
    await expect(this.confirmTitle).toHaveText(title);
    await expect(this.confirmButton(kind)).toHaveText(confirmText);
    await expect(this.confirmCancel).toHaveText('Cancel');
    // The research prototype hides the navigation on confirmation pages
    await expect(this.navigation).toHaveCount(0);
  };

  // Customise scenario

  expectCustomisePage = async (basedOn: LaunchpadScenario) => {
    await this.expectPage(LAUNCHPAD_PATHS.customise, 'Trainers', 'Customise scenario', { scenario: basedOn.id });
    await expect(this.navigation).toHaveCount(0);
    await expect(this.customiseBasedOn).toContainText(`This new scenario is based on: ${basedOn.name}`);
    await expect(this.customiseName).toHaveValue(`${basedOn.name} (Customised)`);
    await expect(this.customiseSave).toHaveText('Save as a new scenario');
    await expect(this.customiseRandomise).toHaveText('Randomise all details');
    await expect(this.customiseCancel).toHaveAttribute(
      'href',
      `${LAUNCHPAD_PATHS.scenario('trainer')}?scenario=${basedOn.id}`
    );
  };
}
