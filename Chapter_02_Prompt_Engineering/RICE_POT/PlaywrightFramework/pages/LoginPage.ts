import { expect, test, type Locator, type Page } from '@playwright/test';

export class LoginPageError extends Error {
  constructor(action: string, cause: unknown) {
    super(`LoginPage.${action} failed: ${cause instanceof Error ? cause.message : String(cause)}`);
    this.name = 'LoginPageError';
  }
}

export const LOGIN_URL = 'https://login.salesforce.com/?locale=in';

export const ERROR_MESSAGES = {
  emptyUsername: 'Error: Please enter your username.',
  emptyPassword: 'Error: Please enter your password.',
  invalidCredentials: 'Please check your username and password.',
} as const;

const VERIFICATION_TIMEOUT_MS = 5 * 60 * 1000;
const PAGE_READY_TIMEOUT_MS = 60_000;
const SUCCESS_URL_PATTERN = /lightning\.force\.com|\/lightning\/|\/home\/home\.jsp/;

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly rememberMeLabel: Locator;
  readonly errorMessage: Locator;
  readonly forgotPasswordLink: Locator;
  readonly loginHeading: Locator;
  readonly verifyIdentityHeading: Locator;
  readonly emailVariantSwitch: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator("xpath=//input[@id='username']");
    this.passwordInput = page.locator("xpath=//input[@id='password']");
    this.loginButton = page.locator("xpath=//input[@id='Login']");
    this.rememberMeCheckbox = page.locator("xpath=//input[@id='rememberUn']");
    this.rememberMeLabel = page.locator("xpath=//label[@for='rememberUn']");
    this.errorMessage = page.locator("xpath=//div[@id='error']");
    this.forgotPasswordLink = page.locator("xpath=//a[@id='forgot_password_link']");
    this.loginHeading = page.locator("xpath=//h1[normalize-space()='Salesforce login']");
    this.verifyIdentityHeading = page.locator("xpath=//*[self::h1 or self::h2][contains(normalize-space(),'Verify Your Identity')]");
    this.emailVariantSwitch = page.getByRole('link', { name: 'Log In with Username' });
  }

  async open(): Promise<void> {
    await test.step('Open Salesforce login page', async () => {
      try {
        await expect(async () => {
          await this.page.goto(LOGIN_URL, { waitUntil: 'commit' });
          await this.ensureUsernameForm();
        }).toPass({ timeout: PAGE_READY_TIMEOUT_MS * 2, intervals: [2_000] });
        await this.page.waitForLoadState('domcontentloaded', { timeout: PAGE_READY_TIMEOUT_MS });
      } catch (error) {
        throw new LoginPageError('open', error);
      }
    });
  }

  private async ensureUsernameForm(): Promise<void> {
    const variant = await Promise.any([
      this.usernameInput.waitFor({ state: 'visible', timeout: PAGE_READY_TIMEOUT_MS / 2 }).then(() => 'classic' as const),
      this.emailVariantSwitch.waitFor({ state: 'visible', timeout: PAGE_READY_TIMEOUT_MS / 2 }).then(() => 'email' as const),
    ]);
    if (variant === 'email') {
      await this.emailVariantSwitch.click();
      await this.usernameInput.waitFor({ state: 'visible', timeout: PAGE_READY_TIMEOUT_MS });
    }
  }

  private async fillAndVerify(field: Locator, value: string): Promise<void> {
    await expect(async () => {
      await field.fill(value);
      await expect(field).toHaveValue(value, { timeout: 2_000 });
    }).toPass({ timeout: 20_000 });
  }

  async enterUsername(username: string): Promise<void> {
    await test.step('Enter username', async () => {
      try {
        await this.fillAndVerify(this.usernameInput, username);
      } catch (error) {
        throw new LoginPageError('enterUsername', error);
      }
    });
  }

  async enterPassword(password: string): Promise<void> {
    await test.step('Enter password', async () => {
      try {
        await this.passwordInput.waitFor({ state: 'visible', timeout: PAGE_READY_TIMEOUT_MS });
        await this.fillAndVerify(this.passwordInput, password);
      } catch (error) {
        throw new LoginPageError('enterPassword', error);
      }
    });
  }

  async clickLogin(): Promise<void> {
    await test.step('Click Log In', async () => {
      try {
        await this.loginButton.click({ noWaitAfter: true });
      } catch (error) {
        throw new LoginPageError('clickLogin', error);
      }
    });
  }

  async submitUsername(username: string): Promise<void> {
    await test.step(`Submit username step`, async () => {
      await this.enterUsername(username);
      await this.clickLogin();
    });
  }

  async doLogin(username: string, password: string): Promise<void> {
    await test.step('Login with username and password', async () => {
      await this.submitUsername(username);
      await this.enterPassword(password);
      await this.clickLogin();
    });
  }

  async setRememberMe(checked: boolean): Promise<void> {
    await test.step(`Set Remember Me to ${checked}`, async () => {
      try {
        await this.rememberMeCheckbox.setChecked(checked);
      } catch (error) {
        throw new LoginPageError('setRememberMe', error);
      }
    });
  }

  async getErrorMessage(): Promise<string> {
    return test.step('Read login error message', async () => {
      try {
        await this.errorMessage.waitFor({ state: 'visible' });
        return (await this.errorMessage.innerText()).trim();
      } catch (error) {
        throw new LoginPageError('getErrorMessage', error);
      }
    });
  }

  async waitForLoginSuccess(allowManualVerification: boolean): Promise<void> {
    await test.step('Wait for successful login', async () => {
      try {
        const outcome = await Promise.any([
          this.page.waitForURL(SUCCESS_URL_PATTERN).then(() => 'success' as const),
          this.verifyIdentityHeading.waitFor({ state: 'visible' }).then(() => 'verification' as const),
          this.errorMessage.waitFor({ state: 'visible' }).then(() => 'error' as const),
        ]);
        if (outcome === 'error') {
          throw new Error(`Salesforce rejected credentials: ${(await this.errorMessage.innerText()).trim()}`);
        }
        if (outcome === 'verification') {
          if (!allowManualVerification) {
            throw new Error('Identity verification required; rerun in headed mode to enter the code manually');
          }
          console.log('\n>>> Salesforce "Verify Your Identity" page detected. Enter the verification code in the browser window and submit it. Waiting up to 5 minutes...\n');
          await this.page.waitForURL(SUCCESS_URL_PATTERN, { timeout: VERIFICATION_TIMEOUT_MS });
        }
        await expect(this.usernameInput).toBeHidden();
      } catch (error) {
        throw new LoginPageError('waitForLoginSuccess', error);
      }
    });
  }
}
