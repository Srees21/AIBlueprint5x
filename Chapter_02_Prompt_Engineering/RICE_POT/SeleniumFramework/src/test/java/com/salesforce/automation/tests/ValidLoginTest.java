package com.salesforce.automation.tests;

import com.salesforce.automation.base.BaseTest;
import com.salesforce.automation.config.ConfigReader;
import com.salesforce.automation.exceptions.FrameworkException;
import io.qameta.allure.Description;
import io.qameta.allure.Epic;
import io.qameta.allure.Feature;
import io.qameta.allure.Severity;
import io.qameta.allure.SeverityLevel;
import io.qameta.allure.Story;
import org.testng.Assert;
import org.testng.SkipException;
import org.testng.annotations.Test;

@Epic("Salesforce")
@Feature("Login")
public class ValidLoginTest extends BaseTest {

    private static final String SAMPLE_USERNAME = "rice.pot.ui.check@example.com";

    @Test(priority = 1, groups = {"smoke", "ui"})
    @Story("Login page UI")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify the username step displays the username field, Log In button and Remember Me checkbox")
    public void verifyLoginPageElementsAreDisplayed() {
        Assert.assertTrue(loginPage.isUsernameDisplayed(), "Username field should be displayed");
        Assert.assertEquals(loginPage.getUsernameFieldType(), "email", "Username field should be of type email");
        Assert.assertTrue(loginPage.isLoginButtonDisplayed(), "Log In button should be displayed");
        Assert.assertTrue(loginPage.isRememberMeDisplayed(), "Remember Me checkbox should be displayed");
        Assert.assertFalse(loginPage.isRememberMeSelected(), "Remember Me should be unselected by default");
    }

    @Test(priority = 2, groups = {"smoke", "ui"})
    @Story("Login page UI")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify submitting a username reveals a masked password field")
    public void verifyPasswordStepIsDisplayedAfterUsername() {
        Assert.assertTrue(loginPage.submitUsername(SAMPLE_USERNAME), "Password step should be displayed after submitting a username");
        Assert.assertTrue(loginPage.isPasswordDisplayed(), "Password field should be displayed");
        Assert.assertEquals(loginPage.getPasswordFieldType(), "password", "Password field should be masked");
    }

    @Test(priority = 3, groups = {"regression", "ui"})
    @Story("Remember Me")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify Remember Me checkbox can be selected and deselected")
    public void verifyRememberMeToggle() {
        loginPage.setRememberMe(true);
        Assert.assertTrue(loginPage.isRememberMeSelected(), "Remember Me should be selected");
        loginPage.setRememberMe(false);
        Assert.assertFalse(loginPage.isRememberMeSelected(), "Remember Me should be deselected");
    }

    @Test(priority = 4, groups = {"smoke", "functional"})
    @Story("Valid login")
    @Severity(SeverityLevel.BLOCKER)
    @Description("Verify a user with valid credentials (VALID_LOGIN / VALID_PASSWORD) leaves the login page after submitting")
    public void verifyValidLogin() {
        String username;
        String password;
        try {
            username = ConfigReader.getRequired("VALID_LOGIN");
            password = ConfigReader.getRequired("VALID_PASSWORD");
        } catch (FrameworkException e) {
            throw new SkipException(e.getMessage(), e);
        }
        loginPage.setRememberMe(true);
        loginPage.doLogin(username, password);
        Assert.assertTrue(loginPage.waitUntilLoginPageLeft(),
                "User should be redirected away from login.salesforce.com after a valid login. Error shown: '"
                        + loginPage.getErrorMessageIfDisplayed() + "'");
    }
}
