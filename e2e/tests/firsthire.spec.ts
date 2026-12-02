import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'test-results', 'job-card-states');
const DOCS_DIR = path.resolve(process.cwd(), 'docs');

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  fs.mkdirSync(DOCS_DIR, { recursive: true });
});

test.describe('FirstHire E2E User Journey & Accessibility', () => {
  test('complete job discovery, filtering, modal, persistence, and offline sync journey', async ({
    page,
    context,
  }) => {
    await page.goto('/');

    // 1. Open application & verify feed loads
    await expect(page.getByRole('heading', { name: 'Discover opportunities' })).toBeVisible();
    const firstCard = page.locator('article').first();
    await expect(firstCard).toBeVisible();

    // Capture Default JobCard screenshot
    await firstCard.screenshot({ path: path.join(SCREENSHOT_DIR, 'job-card-default.png') });

    // 2. Search for a job
    const searchInput = page.getByLabel('Search jobs by title, company, or skill');
    await searchInput.fill('Frontend');
    await expect(page.getByTestId('results-count')).toContainText('matching');

    // 3. Apply experience and location filters
    await page.getByLabel('Location').selectOption('San Francisco, CA');
    await page.getByRole('checkbox', { name: 'Senior' }).check();
    await expect(page.locator('article').first()).toBeVisible();

    // Clear filters to restore full list for subsequent steps
    await page.getByTestId('clear-filters-btn').click();
    await expect(page.locator('article').first()).toBeVisible();

    // 4. Open job details modal & verify keyboard accessibility (Escape + focus restore)
    const firstViewDetailsBtn = page.getByTestId('view-job-job-001');
    await firstViewDetailsBtn.click();
    const modal = page.getByTestId('job-detail-modal');
    await expect(modal).toBeVisible();

    // Test demo apply button
    await page.getByTestId('modal-apply-demo').click();
    await expect(page.getByTestId('demo-apply-confirmation')).toBeVisible();

    // Escape closes modal and restores focus to trigger
    await page.keyboard.press('Escape');
    await expect(modal).not.toBeVisible();
    await expect(firstViewDetailsBtn).toBeFocused();

    // 5. Save a job
    const saveBtn = page.getByTestId('save-job-job-001');
    await saveBtn.click();
    await expect(saveBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('sidebar-saved-count')).toHaveText('1');

    // Capture Saved JobCard screenshot
    await page.getByTestId('job-card-job-001').screenshot({
      path: path.join(SCREENSHOT_DIR, 'job-card-saved.png'),
    });

    // 6. Reload the application & 7. Confirm saved job persists via IndexedDB
    await page.reload();
    await expect(page.getByTestId('save-job-job-001')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('sidebar-saved-count')).toHaveText('1');

    // 8. Go offline & 9. Confirm offline banner appears
    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await expect(page.getByTestId('offline-banner')).toBeVisible();

    // Capture Offline JobCard screenshot
    await page.getByTestId('job-card-job-001').screenshot({
      path: path.join(SCREENSHOT_DIR, 'job-card-offline.png'),
    });

    // 10. Save another job while offline
    const secondSaveBtn = page.getByTestId('save-job-job-002');
    await secondSaveBtn.click();
    await expect(secondSaveBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('offline-banner')).toContainText('1 queued action');

    // 11. Restore connectivity & 12. Confirm queued actions synchronize
    const syncRequestPromise = page.waitForResponse(
      (res) => res.url().includes('/api/jobs/job-002/save') && res.status() === 200,
    );
    await context.setOffline(false);
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await syncRequestPromise;

    await expect(page.getByTestId('offline-banner')).not.toBeVisible();
    await expect(page.getByTestId('sidebar-saved-count')).toHaveText('2');
  });

  test('receives live WebSocket jobs, shows notification pill, and preserves scroll position', async ({
    page,
  }) => {
    await page.goto('/');

    // Confirm WebSocket connects
    await expect(page.getByTestId('connection-status')).toContainText('Live');

    // Scroll down in the virtualized list
    const list = page.getByTestId('virtualized-job-list');
    await expect(list).toBeVisible();
    await list.evaluate((el) => {
      el.scrollTop = 600;
    });
    const scrollBefore = await list.evaluate((el) => el.scrollTop);
    expect(scrollBefore).toBeGreaterThanOrEqual(500);

    // Wait for a live job from the WebSocket backend (configured 3-4s in E2E)
    const pill = page.getByTestId('live-update-pill');
    await expect(pill).toBeVisible({ timeout: 10000 });
    await expect(pill).toContainText('new job');

    // Click the notification pill to prepend live jobs
    await pill.click();
    await expect(pill).not.toBeVisible();

    // Scroll position should be preserved (not reset to 0)
    const scrollAfter = await list.evaluate((el) => el.scrollTop);
    expect(scrollAfter).toBeGreaterThan(scrollBefore);
  });

  test('passes axe-core WCAG accessibility checks on Discover and Saved views', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('article').first()).toBeVisible();

    const discoverResults = await new AxeBuilder({ page }).analyze();
    const discoverViolations = discoverResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );

    await page.goto('/saved');
    await expect(page.getByRole('heading', { name: 'Saved jobs', exact: true })).toBeVisible();

    const savedResults = await new AxeBuilder({ page }).analyze();
    const savedViolations = savedResults.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );

    const report = {
      generatedAt: new Date().toISOString(),
      discover: {
        totalViolations: discoverResults.violations.length,
        criticalOrSerious: discoverViolations.length,
        passes: discoverResults.passes.length,
      },
      saved: {
        totalViolations: savedResults.violations.length,
        criticalOrSerious: savedViolations.length,
        passes: savedResults.passes.length,
      },
    };
    fs.writeFileSync(
      path.join(DOCS_DIR, 'accessibility-report.json'),
      JSON.stringify(report, null, 2),
    );

    expect(discoverViolations).toEqual([]);
    expect(savedViolations).toEqual([]);
  });
});
