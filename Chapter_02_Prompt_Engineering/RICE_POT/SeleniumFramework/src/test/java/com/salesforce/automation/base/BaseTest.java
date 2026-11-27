package com.salesforce.automation.base;

import com.salesforce.automation.config.ConfigReader;
import com.salesforce.automation.driver.DriverManager;
import com.salesforce.automation.exceptions.FrameworkException;
import com.salesforce.automation.pages.LoginPage;
import io.qameta.allure.Allure;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriverException;
import org.testng.ITestResult;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.AfterTest;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.BeforeTest;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Properties;

public abstract class BaseTest {

    protected LoginPage loginPage;

    @BeforeTest(alwaysRun = true)
    public void beforeTest() {
        Path resultsDir = Paths.get(System.getProperty("allure.results.directory", "target/allure-results"));
        Properties environment = new Properties();
        environment.setProperty("Application.URL", ConfigReader.BASE_URL);
        environment.setProperty("Browser", "Chrome");
        environment.setProperty("Headless", String.valueOf(ConfigReader.isHeadless()));
        environment.setProperty("Java.Version", System.getProperty("java.version"));
        environment.setProperty("OS", System.getProperty("os.name"));
        try {
            Files.createDirectories(resultsDir);
            try (OutputStream out = Files.newOutputStream(resultsDir.resolve("environment.properties"))) {
                environment.store(out, null);
            }
        } catch (IOException e) {
            throw new FrameworkException("Unable to write Allure environment properties to " + resultsDir, e);
        }
    }

    @BeforeMethod(alwaysRun = true)
    public void setUp() {
        try {
            DriverManager.initDriver();
            loginPage = new LoginPage(DriverManager.getDriver()).open();
        } catch (FrameworkException e) {
            DriverManager.quitDriver();
            throw e;
        }
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown(ITestResult result) {
        try {
            attachScreenshot(result);
        } finally {
            DriverManager.quitDriver();
        }
    }

    @AfterTest(alwaysRun = true)
    public void afterTest() {
        if (DriverManager.hasDriver()) {
            DriverManager.quitDriver();
        }
    }

    private void attachScreenshot(ITestResult result) {
        if (!DriverManager.hasDriver()) {
            return;
        }
        String status = result.isSuccess() ? "Final state" : "Failure";
        String name = status + " - " + result.getMethod().getMethodName();
        try {
            byte[] png = ((TakesScreenshot) DriverManager.getDriver()).getScreenshotAs(OutputType.BYTES);
            Allure.addAttachment(name, "image/png", new ByteArrayInputStream(png), ".png");
        } catch (WebDriverException e) {
            Allure.addAttachment(name + " (unavailable)", String.valueOf(e.getMessage()));
        }
    }
}
