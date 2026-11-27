package com.salesforce.automation.pages;

import com.salesforce.automation.config.ConfigReader;
import com.salesforce.automation.exceptions.FrameworkException;
import io.qameta.allure.Step;
import org.openqa.selenium.TimeoutException;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebDriverException;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;

public class LoginPage {

    private static final int OPEN_ATTEMPTS = 2;

    private final WebDriver driver;
    private final WebDriverWait wait;

    @FindBy(xpath = "//input[@id='username']")
    private WebElement usernameInput;

    @FindBy(xpath = "//input[@id='password']")
    private WebElement passwordInput;

    @FindBy(xpath = "//input[@id='Login']")
    private WebElement loginButton;

    @FindBy(xpath = "//input[@id='rememberUn']")
    private WebElement rememberMeCheckbox;

    @FindBy(xpath = "//div[@id='error']")
    private WebElement errorMessage;

    @FindBy(xpath = "//a[contains(@class,'gid-username-link')]")
    private WebElement logInWithUsernameLink;

    public LoginPage(WebDriver driver) {
        if (driver == null) {
            throw new FrameworkException("WebDriver instance passed to LoginPage is null");
        }
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(ConfigReader.EXPLICIT_WAIT_SECONDS));
        PageFactory.initElements(driver, this);
    }

    @Step("Open Salesforce login page")
    public LoginPage open() {
        TimeoutException lastFailure = null;
        for (int attempt = 1; attempt <= OPEN_ATTEMPTS; attempt++) {
            try {
                navigate(attempt);
                wait.until(ExpectedConditions.or(
                        ExpectedConditions.visibilityOf(usernameInput),
                        ExpectedConditions.visibilityOf(logInWithUsernameLink)));
                switchToUsernameLoginIfRequired();
                wait.until(ExpectedConditions.visibilityOf(usernameInput));
                return this;
            } catch (TimeoutException e) {
                lastFailure = e;
            } catch (WebDriverException e) {
                throw new FrameworkException("Unable to navigate to " + ConfigReader.BASE_URL, e);
            }
        }
        throw new FrameworkException("Salesforce login page did not load after " + OPEN_ATTEMPTS + " attempts", lastFailure);
    }

    @Step("Enter username")
    public LoginPage enterUsername(String username) {
        type(usernameInput, username, "username");
        return this;
    }

    @Step("Enter password")
    public LoginPage enterPassword(String password) {
        type(passwordInput, password, "password");
        return this;
    }

    @Step("Click Log In button")
    public void clickLogin() {
        try {
            wait.until(ExpectedConditions.elementToBeClickable(loginButton)).click();
        } catch (TimeoutException e) {
            throw new FrameworkException("Log In button was not clickable", e);
        } catch (WebDriverException e) {
            throw new FrameworkException("Failed to click Log In button", e);
        }
    }

    @Step("Submit username and proceed to password step")
    public boolean submitUsername(String username) {
        enterUsername(username);
        clickLogin();
        try {
            wait.until(ExpectedConditions.or(
                    ExpectedConditions.visibilityOf(passwordInput),
                    ExpectedConditions.visibilityOf(errorMessage)));
            return isPresentAndVisible(passwordInput);
        } catch (TimeoutException e) {
            throw new FrameworkException("Neither the password step nor an error was displayed after submitting the username", e);
        }
    }

    @Step("Log in with provided credentials")
    public void doLogin(String username, String password) {
        boolean passwordStepDisplayed = submitUsername(username);
        if (!passwordStepDisplayed) {
            return;
        }
        enterPassword(password);
        clickLogin();
    }

    @Step("Set Remember Me to {selected}")
    public LoginPage setRememberMe(boolean selected) {
        try {
            WebElement checkbox = wait.until(ExpectedConditions.elementToBeClickable(rememberMeCheckbox));
            if (checkbox.isSelected() != selected) {
                checkbox.click();
            }
            wait.until(ExpectedConditions.elementSelectionStateToBe(rememberMeCheckbox, selected));
            return this;
        } catch (TimeoutException e) {
            throw new FrameworkException("Remember Me checkbox could not be set to " + selected, e);
        } catch (WebDriverException e) {
            throw new FrameworkException("Failed to set Remember Me checkbox", e);
        }
    }

    public boolean isUsernameDisplayed() {
        return isVisible(usernameInput);
    }

    public boolean isPasswordDisplayed() {
        return isVisible(passwordInput);
    }

    public boolean isLoginButtonDisplayed() {
        return isVisible(loginButton);
    }

    public boolean isRememberMeDisplayed() {
        return isVisible(rememberMeCheckbox);
    }

    public boolean isRememberMeSelected() {
        try {
            return rememberMeCheckbox.isSelected();
        } catch (WebDriverException e) {
            throw new FrameworkException("Unable to read Remember Me checkbox state", e);
        }
    }

    public String getPasswordFieldType() {
        return readDomProperty(passwordInput, "type", "password field type");
    }

    public String getUsernameFieldType() {
        return readDomProperty(usernameInput, "type", "username field type");
    }

    public String getPasswordValue() {
        return readDomProperty(passwordInput, "value", "password field value");
    }

    @Step("Read login error message")
    public String getErrorMessage() {
        try {
            wait.until(ExpectedConditions.visibilityOf(errorMessage));
            wait.until(driverInstance -> !errorMessage.getText().isBlank());
            return errorMessage.getText().trim();
        } catch (TimeoutException e) {
            throw new FrameworkException("Login error message was not displayed", e);
        } catch (WebDriverException e) {
            throw new FrameworkException("Unable to read login error message", e);
        }
    }

    public boolean isOnLoginPage() {
        try {
            return driver.getCurrentUrl().contains("login.salesforce.com");
        } catch (WebDriverException e) {
            throw new FrameworkException("Unable to determine current page", e);
        }
    }

    @Step("Wait until browser leaves the login page")
    public boolean waitUntilLoginPageLeft() {
        try {
            return wait.until(ExpectedConditions.not(ExpectedConditions.urlContains("login.salesforce.com")));
        } catch (TimeoutException e) {
            return false;
        }
    }

    public String getErrorMessageIfDisplayed() {
        return isPresentAndVisible(errorMessage) ? errorMessage.getText().trim() : "";
    }

    private void navigate(int attempt) {
        try {
            if (attempt == 1) {
                driver.get(ConfigReader.BASE_URL);
            } else {
                driver.navigate().refresh();
            }
        } catch (TimeoutException e) {
            driver.navigate().to(ConfigReader.BASE_URL);
        }
    }

    private void switchToUsernameLoginIfRequired() {
        if (!isPresentAndVisible(usernameInput) && isPresentAndVisible(logInWithUsernameLink)) {
            try {
                logInWithUsernameLink.click();
            } catch (WebDriverException e) {
                throw new FrameworkException("Failed to switch from 'Log In with Email' to 'Log In with Username'", e);
            }
        }
    }

    private void type(WebElement element, String value, String fieldName) {
        try {
            WebElement field = wait.until(ExpectedConditions.visibilityOf(element));
            field.clear();
            if (value != null && !value.isEmpty()) {
                field.sendKeys(value);
            }
        } catch (TimeoutException e) {
            throw new FrameworkException("The " + fieldName + " field was not visible", e);
        } catch (WebDriverException e) {
            throw new FrameworkException("Failed to type into the " + fieldName + " field", e);
        }
    }

    private String readDomProperty(WebElement element, String property, String description) {
        try {
            return element.getDomProperty(property);
        } catch (WebDriverException e) {
            throw new FrameworkException("Unable to read " + description, e);
        }
    }

    private boolean isVisible(WebElement element) {
        try {
            return wait.until(ExpectedConditions.visibilityOf(element)).isDisplayed();
        } catch (TimeoutException e) {
            return false;
        }
    }

    private boolean isPresentAndVisible(WebElement element) {
        try {
            return element.isDisplayed();
        } catch (WebDriverException e) {
            return false;
        }
    }
}
