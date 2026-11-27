package com.salesforce.automation.config;

import com.salesforce.automation.exceptions.FrameworkException;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public final class ConfigReader {

    public static final String BASE_URL = "https://login.salesforce.com/?locale=in";
    public static final int EXPLICIT_WAIT_SECONDS = 30;
    public static final int PAGE_LOAD_TIMEOUT_SECONDS = 90;

    private static final Map<String, String> ENV_FILE_VALUES = loadEnvFile();

    private ConfigReader() {
    }

    public static Optional<String> get(String key) {
        String value = System.getenv(key);
        if (value == null || value.isBlank()) {
            value = System.getProperty(key);
        }
        if (value == null || value.isBlank()) {
            value = ENV_FILE_VALUES.get(key);
        }
        return Optional.ofNullable(value).map(String::trim).filter(v -> !v.isEmpty());
    }

    public static String getRequired(String key) {
        return get(key).orElseThrow(() -> new FrameworkException(
                "Required configuration '" + key + "' is not set as an environment variable, system property or in the .env file"));
    }

    public static boolean isHeadless() {
        return Boolean.parseBoolean(System.getProperty("headless", "false"));
    }

    private static Map<String, String> loadEnvFile() {
        Map<String, String> values = new HashMap<>();
        Path envPath = Paths.get(System.getProperty("envFile", "../.env")).toAbsolutePath().normalize();
        if (!Files.isRegularFile(envPath)) {
            return values;
        }
        try {
            List<String> lines = Files.readAllLines(envPath, StandardCharsets.UTF_8);
            for (String rawLine : lines) {
                String line = rawLine.replace("﻿", "").trim();
                if (line.isEmpty() || line.startsWith("#")) {
                    continue;
                }
                int separator = indexOfSeparator(line);
                if (separator <= 0) {
                    continue;
                }
                String key = line.substring(0, separator).trim();
                String value = stripQuotes(line.substring(separator + 1).trim());
                values.put(key, value);
            }
        } catch (IOException e) {
            throw new FrameworkException("Unable to read env file at " + envPath, e);
        }
        return values;
    }

    private static int indexOfSeparator(String line) {
        int equals = line.indexOf('=');
        int colon = line.indexOf(':');
        if (equals < 0) {
            return colon;
        }
        if (colon < 0) {
            return equals;
        }
        return Math.min(equals, colon);
    }

    private static String stripQuotes(String value) {
        if (value.length() >= 2
                && ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'")))) {
            return value.substring(1, value.length() - 1);
        }
        return value;
    }
}
