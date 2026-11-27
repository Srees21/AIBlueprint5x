import { expect, test } from '@playwright/test';
import { ERROR_MESSAGES, LoginPage } from '../pages/LoginPage';

const INVALID_USERNAME = 'invalid.user.qa.automation@example.com';
const INVALID_PASSWORD = 'WrongPass#2026';

test.describe('Salesforce Login - Invalid & UI', () => {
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

  test('TC_UI_01 - Login page renders all core elements', async ({ page }) => {
    try {
      await expect(page).toHaveTitle('Login | Salesforce');
      await expect(loginPage.loginHeading).toBeVisible();
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.usernameInput).toHaveAttribute('type', 'email');
      await expect(loginPage.loginButton).toBeVisible();
      await expect(loginPage.loginButton).toHaveValue('Log In');
      await expect(loginPage.rememberMeCheckbox).toBeVisible();
      await expect(loginPage.rememberMeLabel).toHaveText('Remember me');
      await expect(loginPage.forgotPasswordLink).toBeVisible();
    } catch (error) {
      throw new Error(`UI verification failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  test('TC_UI_02 - Remember Me checkbox toggles on and off', async () => {
    try {
      await loginPage.setRememberMe(true);
      await expect(loginPage.rememberMeCheckbox).toBeChecked();
      await loginPage.setRememberMe(false);
      await expect(loginPage.rememberMeCheckbox).not.toBeChecked();
    } catch (error) {
      throw new Error(`Remember Me toggle failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  test('TC_INVALID_01 - Empty username shows username required error', async () => {
    try {
      await loginPage.clickLogin();
      expect(await loginPage.getErrorMessage()).toBe(ERROR_MESSAGES.emptyUsername);
      await expect(loginPage.passwordInput).toBeHidden();
    } catch (error) {
      throw new Error(`Empty username validation failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  test('TC_INVALID_02 - Empty password shows password required error', async () => {
    try {
      await loginPage.submitUsername(INVALID_USERNAME);
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
      await loginPage.clickLogin();
      expect(await loginPage.getErrorMessage()).toBe(ERROR_MESSAGES.emptyPassword);
    } catch (error) {
      throw new Error(`Empty password validation failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  test('TC_INVALID_03 - Invalid credentials are rejected', async ({ page }) => {
    try {
      await loginPage.doLogin(INVALID_USERNAME, INVALID_PASSWORD);
      expect(await loginPage.getErrorMessage()).toContain(ERROR_MESSAGES.invalidCredentials);
      await expect(page).toHaveURL(/login\.salesforce\.com/);
      await expect(page).toHaveTitle('Login | Salesforce');
    } catch (error) {
      throw new Error(`Invalid credentials validation failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  });
});
