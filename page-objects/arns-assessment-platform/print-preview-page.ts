import { expect, Locator, Page } from '@playwright/test';

export class PrintPreviewPage {
  static readonly printPreviewGoalTitle = 'I will work towards finding accommodation, so that I am no longer homeless';
  readonly page: Page;
  readonly printHeader: Locator;
  readonly exportPDF: Locator;
  readonly printBtn: Locator;
  readonly draftWaterMark: Locator;
  readonly goalTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.printBtn = page.getByRole('button', { name: 'Print' });
    this.printHeader = page.locator('[data-qa="print-goal-summary-card"]');
    this.exportPDF = page.getByRole('button', { name: 'Export as PDF' });
    this.draftWaterMark = page.locator('.draft-plan-watermark');
    this.goalTitle = page.locator('[data-qa="goal-title"]').first();
  }

  static async openFrom(page: Page, trigger: Locator): Promise<PrintPreviewPage> {
    const [newPage] = await Promise.all([page.waitForEvent('popup'), trigger.click()]);
    await newPage.waitForLoadState();
    await expect(newPage).toHaveURL(/print-preview/);
    return new PrintPreviewPage(newPage);
  }

  async exportPdfAndWaitForDownload() {
    const downloadPromise = this.page.waitForEvent('download', { timeout: 30_000 });
    await this.exportPDF.click();
    return await downloadPromise;
  }
}
