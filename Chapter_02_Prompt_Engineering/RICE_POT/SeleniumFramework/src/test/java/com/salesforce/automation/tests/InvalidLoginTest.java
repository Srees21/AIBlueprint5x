package com.salesforce.automation.tests;

import com.salesforce.automation.base.BaseTest;
import io.qameta.allure.Description;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;
import io.qameta.allure.Severity;
import io.qameta.allure.SeverityLevel;
import io.qameta.allure.Story;
import org.testng.Assert;
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;

@Epic("Salesforce")
@Feature("Login")
public class InvalidLoginTest extends BaseTest {

    private static final String INVALID_USERNAME = "invalid.user.rice.pot@example.com";
    private static final String INVALID_PASSWORD = "WrongPassword@123";
    private static final String INVALID_CREDENTIALS_ERROR = "Please check your username and password";
    private static final String EMPTY_USERNAME_ERROR = "Please enter your username";
    private static final String EMPTY_PASSWORD_ERROR = "Please enter your password";

    @DataProvider(name = "invalidCredentials")
    public Object[][] invalidCredentials() {
        return new Object[][]{
                {"Unregistered username and wrong password", INVALID_USERNAME, INVALID_PASSWORD, INVALID_CREDENTIALS_ERROR},
                {"Empty username", "", INVALID_PASSWORD, EMPTY_USERNAME_ERROR},
                {"Valid format username and empty password", INVALID_USERNAME, "", EMPTY_PASSWORD_ERROR},
                {"Empty username and empty password", "", "", EMPTY_USERNAME_ERROR}
        };
    }

    @Test(dataProvider = "invalidCredentials", groups = {"regression", "negative"})
    @Story("Invalid login")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify login is rejected with the correct error message for invalid or missing credentials")
    public void verifyInvalidLoginShowsError(String scenario, String username, String password, String expectedError) {
        loginPage.doLogin(username, password);
        String actualError = loginPage.getErrorMessage();
        Assert.assertTrue(actualError.contains(expectedError),
                scenario + ": expected error containing '" + expectedError + "' but was '" + actualError + "'");
        Assert.assertTrue(loginPage.isOnLoginPage(), scenario + ": user should remain on the login page");
    }

    @Test(groups = {"regression", "negative"})
    @Story("Invalid login")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify the password is cleared and the username step is shown again after a failed login")
    public void verifyFieldStateAfterFailedLogin() {
        loginPage.doLogin(INVALID_USERNAME, INVALID_PASSWORD);
        Assert.assertTrue(loginPage.getErrorMessage().contains(INVALID_CREDENTIALS_ERROR),
                "Invalid credentials error should be displayed");
        Assert.assertTrue(loginPage.isUsernameDisplayed(), "Username field should be displayed again after failed login");
        Assert.assertTrue(loginPage.getPasswordValue().isEmpty(), "Password field should be cleared after failed login");
        Assert.assertTrue(loginPage.isOnLoginPage(), "User should remain on the login page");
    }
}
