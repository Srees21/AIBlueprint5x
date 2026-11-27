package com.salesforce.automation.driver;

import com.salesforce.automation.config.ConfigReader;
import com.salesforce.automation.exceptions.FrameworkException;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebDriverException;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

import java.time.Duration;

public final class DriverManager {

    private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>();

    private DriverManager() {
    }

    public static void initDriver() {
        try {
            ChromeOptions options = new ChromeOptions();
            if (ConfigReader.isHeadless()) {
                options.addArguments("--headless=new", "--window-size=1920,1080");
            } else {
                options.addArguments("--start-maximized");
            }
            options.addArguments("--disable-notifications", "--remote-allow-origins=*");
            WebDriver driver = new ChromeDriver(options);
            driver.manage().timeouts().pageLoadTimeout(Duration.ofSeconds(ConfigReader.PAGE_LOAD_TIMEOUT_SECONDS));
            driver.manage().timeouts().implicitlyWait(Duration.ZERO);
            DRIVER.set(driver);
        } catch (WebDriverException e) {
            throw new FrameworkException("Failed to initialise ChromeDriver", e);
        }
    }

    public static WebDriver getDriver() {
        WebDriver driver = DRIVER.get();
        if (driver == null) {
            throw new FrameworkException("WebDriver has not been initialised for the current thread");
        }
        return driver;
    }

    public static boolean hasDriver() {
        return DRIVER.get() != null;
    }

    public static void quitDriver() {
        WebDriver driver = DRIVER.get();
        if (driver == null) {
            return;
        }
        try {
            driver.quit();
        } catch (WebDriverException e) {
            throw new FrameworkException("Failed to quit WebDriver cleanly", e);
        } finally {
            DRIVER.remove();
        }
    }
}
