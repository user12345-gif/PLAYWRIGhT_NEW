import { test, expect } from '@playwright/test';

/**
 * ============================================================
 *  TEST FILE  : davita-login-logout.spec.ts
 *  APPLICATION: DaVita Secure Messaging (Staging)
 *  PURPOSE    : Verify that a user can log in and log out
 * ============================================================
 *
 *  PREREQUISITES
 *  -------------
 *  Add the following to your .env file in the project root:
 *    LOGIN_USERNAME=<your username>
 *    LOGIN_PASSWORD=<your password>
 *
 *  RUN COMMAND
 *  -----------
 *    npx playwright test tests/davita-login-logout.spec.ts --headed
 */

// ── App URLs ────────────────────────────────────────────────────────────────
const DASHBOARD_URL = 'https://staging.sync-np.davita.com/dashboard/message';

// ── Credentials (loaded from .env file) ────────────────────────────────────
const USERNAME = process.env.LOGIN_USERNAME!;
const PASSWORD = process.env.LOGIN_PASSWORD!;

// ── How long to stay on the dashboard before logging out ───────────────────
const STAY_ON_DASHBOARD_MS = 5000; // 5 seconds

// ════════════════════════════════════════════════════════════════════════════
//  TEST SUITE
// ════════════════════════════════════════════════════════════════════════════
test.describe('DaVita Secure Messaging – Login & Logout', () => {

  // ──────────────────────────────────────────────────────────────────────────
  //  TEST 1: Full login → stay → logout flow
  // ──────────────────────────────────────────────────────────────────────────
  test('User should be able to login and logout successfully', async ({ page }) => {

    // ── STEP 1: Navigate to the app ─────────────────────────────────────────
    // The app will automatically redirect to the DaVita SSO login page
    console.log('🌐 Navigating to the application...');
    await page.goto(DASHBOARD_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');

    // ── STEP 2: Enter Username ──────────────────────────────────────────────
    console.log('👤 Entering username...');
    await page.locator('input[name="username"], input[id="username"], input[type="text"]')
              .first()
              .fill(USERNAME);

    // ── STEP 3: Enter Password ──────────────────────────────────────────────
    console.log('🔒 Entering password...');
    await page.locator('input[name="password"], input[id="password"], input[type="password"]')
              .first()
              .fill(PASSWORD);

    // ── STEP 4: Click Login (press Enter to submit the form) ────────────────
    console.log('🚀 Submitting login form...');
    await page.keyboard.press('Enter');

    // ── STEP 5: Wait for Dashboard to Load ─────────────────────────────────
    // After successful login, the app redirects back to the dashboard
    console.log('⏳ Waiting for dashboard to load...');
    await page.waitForURL('**/dashboard/**', { timeout: 45000 });
    await page.waitForLoadState('networkidle');

    // ── ASSERTION: Confirm we are on the dashboard ──────────────────────────
    await expect(page).toHaveURL(/dashboard/);
    console.log('✅ LOGIN SUCCESSFUL – User is on the dashboard');

    // ── STEP 6: Stay on the Dashboard ──────────────────────────────────────
    console.log(`⏱️  Staying on dashboard for ${STAY_ON_DASHBOARD_MS / 1000} seconds...`);
    await page.waitForTimeout(STAY_ON_DASHBOARD_MS);

    // ── STEP 7: Open the Profile Menu ──────────────────────────────────────
    // Click the profile/avatar button in the top-right corner of the navbar
    console.log('👤 Opening profile menu...');
    await page.locator('app-navbar button').first().click();

    // ── STEP 8: Click "Log out" ─────────────────────────────────────────────
    console.log('🚪 Clicking Log out...');
    await page.getByText('Log out', { exact: true }).first().click();

    // ── STEP 9: Confirm Logout was Successful ──────────────────────────────
    // After logout, user should be redirected away from the dashboard
    await page.waitForLoadState('domcontentloaded');
    await expect(page).not.toHaveURL(/dashboard/);
    console.log('✅ LOGOUT SUCCESSFUL – User has been redirected to the login page');
  });

});
