import { expect, test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const VALID_LOGIN = process.env.VALID_LOGIN ?? '';
const VALID_PASSWORD = process.env.VALID_PASSWORD ?? '';

test.describe('Salesforce Login - Valid', () => {
  test.skip(!VALID_LOGIN || !VALID_PASSWORD, 'VALID_LOGIN and VALID_PASSWORD environment variables are required');

  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.open();
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus && !page.isClosed()) {
      try {
        await testInfo.attach('final-state', { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
      } catch (error) {
        testInfo.annotations.push({ type: 'teardown-warning', description: String(error) });
      }
    }
  });

  test('TC_VALID_01 - Login succeeds with valid credentials', async ({ page }, testInfo) => {
    test.setTimeout(7 * 60 * 1000);
    const headed = !testInfo.project.use.headless;
    try {
      await loginPage.doLogin(VALID_LOGIN, VALID_PASSWORD);
      await loginPage.waitForLoginSuccess(headed);
      await expect(page).toHaveURL(/lightning\.force\.com|\/lightning\/|\/home\/home\.jsp/);
      await expect(page).not.toHaveTitle('Login | Salesforce');
    } catch (error) {
      throw new Error(`Valid login flow failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  test('TC_VALID_02 - Remember Me retains the username after login step', async () => {
    try {
      await loginPage.setRememberMe(true);
      await loginPage.submitUsername(VALID_LOGIN);
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.rememberMeCheckbox).toBeChecked();
    } catch (error) {
      throw new Error(`Remember Me flow failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  });
});
