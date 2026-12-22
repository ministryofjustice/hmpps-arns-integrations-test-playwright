import { expect, Locator, Page } from '@playwright/test';

export class TrainingLauncherPage {
  readonly page: Page;
  readonly startSession: Locator;
  readonly generateLink: Locator;
  readonly confirmPrivacy: Locator;
  readonly randomCrn: Locator;
  readonly crn: Locator;
  readonly randomOASysPk: Locator;
  readonly oasysPk: Locator;
  readonly spPrivateBeta: Locator;
  readonly customise: Locator;
  readonly createSession: Locator;
  readonly privateBeta: Locator;
  readonly targetService: Locator;
  readonly scenarioFlags: Locator;
  readonly newPeriod: Locator;
  readonly criminogenicNeeds: Locator;
  readonly useMockedCriminogenicNeeds: Locator;
  readonly community: Locator;
  readonly sanPathway: Locator;
  readonly setNewPathway: Locator;
  readonly oasysData: Locator;

  constructor(page: Page) {
    this.page = page;
    this.startSession = page.getByRole('button', { name: 'Start session' });
    this.generateLink = page.getByRole('button', { name: 'Generate link' });
    this.confirmPrivacy = page.getByRole('checkbox', { name: 'confirm_privacy' });
    this.randomCrn = page.getByLabel('Randomise crn');
    this.crn = page.getByRole('textbox', { name: 'crn' });
    this.randomOASysPk = page.getByLabel('Randomise oasys assessment pk');
    this.oasysPk = page.getByRole('textbox', { name: 'OASys Assessment PK' });
    this.spPrivateBeta = page.getByRole('tab', { name: 'SP Private Beta' });
    this.customise = page.getByRole('button', { name: 'Customise scenario' });
    this.createSession = page.getByRole('button', { name: 'Create session' }).first();
    this.privateBeta = page.getByRole('checkbox', { name: 'SAN Private Beta' });
    this.targetService = page.locator('[name="targetApplication"]');
    this.scenarioFlags = page.locator('[data-panel-id="flags"]');
    this.newPeriod = page.getByRole('checkbox', { name: 'New Period of Supervision' });
    this.criminogenicNeeds = page.locator('[data-panel-id="criminogenic-needs"]');
    this.useMockedCriminogenicNeeds = page.getByRole('checkbox', { name: 'Use mocked criminogenic needs' });
    this.community = page.getByRole('radio', { name: 'Community' });
    this.sanPathway = page.getByRole('checkbox', { name: 'SAN Pathway' });
    this.setNewPathway = page.getByLabel('Set the SAN pathway');
    this.oasysData = page.getByRole('textbox', { name: 'OASys data' });
  }

  goto = async (scenario: string = 'default') => {
    await this.page.goto(`/training-session-launcher/browse?scenario=${scenario}`);
    await expect(this.page).toHaveTitle('Select a scenario - Training - Assess and plan');
    await expect(this.page.getByRole('heading', { name: 'Select a scenario' })).toBeVisible();
  };

  generateHandoverLink = async () => {
    await this.startSession.click();
    await this.generateLink.click();
  };

  startNationalRollout = async () => {
    await this.goto('sp-national-rollout');
    await this.startSession.click();
    await this.generateLink.click();
  };

  startPrivateBeta = async () => {
    await this.goto('sp-private-beta');
    await this.startSession.click();
    await this.generateLink.click();
  };

  customiseSubjectDetails = async (crn: string, oasysPk: string) => {
    await this.goto('sp-private-beta');
    await this.customise.click();
    await this.randomCrn.click();
    await this.crn.fill(crn);
    await this.randomOASysPk.click();
    await this.oasysPk.fill(oasysPk);
  };

  customiseSubjectDetailsStubbed = async (crn: string, oasysPk: string) => {
    await this.goto('sp-private-beta');
    await this.customise.click();
    await this.page.getByRole('radio', { name: crn }).check();
    await this.randomOASysPk.click();
    await this.oasysPk.fill(oasysPk);
  };

  customiseScenario = async (crn: string, oasysPk: string) => {
    await this.customiseSubjectDetails(crn, oasysPk);
    await this.createSession.click();
  };

  customiseScenarioWithArnsApi = async (crn: string, oasysPk: string) => {
    await this.customiseSubjectDetails(crn, oasysPk);
    await this.community.setChecked(true);
    await this.criminogenicNeeds.click();
    await this.useMockedCriminogenicNeeds.setChecked(false);
    await this.createSession.click();
  };

  customiseScenarioStubbed = async (crn: string, oasysPk: string) => {
    await this.customiseSubjectDetailsStubbed(crn, oasysPk);
    await this.createSession.click();
  };

  startPrivateBetaSAN = async () => {
    await this.goto('sp-private-beta');
    await this.customise.click();
    await this.community.setChecked(true);
    await this.createSession.click();
    await this.targetService.selectOption('strengths-and-needs');
    await this.generateLink.click();
  };

  newPeriodOfSupervision = async () => {
    await this.scenarioFlags.click();
    await this.newPeriod.click();
  };

  useCriminogenicNeeds = async () => {
    await this.criminogenicNeeds.click();
    await this.page.getByRole('checkbox', { name: 'Criminogenic Needs' }).check();
  };

  getScenarioDetails = async (scenario: string = 'default') => {
    await this.goto(scenario);
    const personSection = this.page.locator('section.scenario-picker__section').filter({
      has: this.page.getByRole('heading', { name: 'Person', exact: true }),
    });
    const getPersonDetail = (label: string) =>
      personSection
        .locator('.scenario-picker__inline-summary-item')
        .filter({ has: this.page.locator('dt').getByText(label, { exact: true }) })
        .locator('dd')
        .innerText();

    const [personName, personDateOfBirth, personCRN, personOASysPk, PersonPNC] = await Promise.all([
      getPersonDetail('Name'),
      getPersonDetail('Date of birth'),
      getPersonDetail('CRN'),
      getPersonDetail('OASys'),
      getPersonDetail('PNC'),
    ]);
    return {
      personName,
      personDateOfBirth,
      personCRN,
      personOASysPk,
      PersonPNC,
    };
  };

  newPathway = async (pathway: string) => {
    await this.scenarioFlags.click();
    await this.sanPathway.click();
    await this.setNewPathway.selectOption(pathway);
  };

  prePopulation = async (json: string) => {
    await this.scenarioFlags.click();
    await this.oasysData.fill(json);
  };
}
