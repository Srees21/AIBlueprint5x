# Test Plan: VWO Login Module (Functional)

| Field | Value |
|---|---|
| **Test Plan ID** | TP-VWO-LOGIN-001 |
| **Title** | Functional Test Plan for VWO Login Module |
| **Application Under Test** | VWO web application login page: https://app.vwo.com/ |
| **Version** | 0.1 (Draft for review) |
| **Prepared by** | _TBD_ |
| **Date** | _TBD_ |
| **Status** | Draft. Awaiting review and approval |

> **How to read this plan**
> - Anything not covered by the four approved requirements is marked **"Requires clarification"**.
> - Any criteria, thresholds, or process steps proposed by the author (not given by the requirements) are labelled **(Recommendation)**.
> - This plan does not assume any password rules, exact error message text, field length limits, or session timeouts.

---

## Table of Contents

1. [Approved Requirements (Baseline)](#1-approved-requirements-baseline)
2. [Objective](#2-objective)
3. [Scope](#3-scope)
4. [Inclusions](#4-inclusions)
5. [Exclusions (Out of Scope)](#5-exclusions-out-of-scope)
6. [Test Strategy / Approach](#6-test-strategy--approach)
7. [Test Scenarios](#7-test-scenarios)
8. [Test Environments](#8-test-environments)
9. [Test Data](#9-test-data)
10. [Defect Reporting Procedure](#10-defect-reporting-procedure)
11. [Test Schedule](#11-test-schedule)
12. [Test Deliverables](#12-test-deliverables)
13. [Entry and Exit Criteria](#13-entry-and-exit-criteria)
14. [Tools](#14-tools)
15. [Risks and Mitigations](#15-risks-and-mitigations)
16. [Open Questions (Requires Clarification)](#16-open-questions-requires-clarification)
17. [Approvals](#17-approvals)

---

## 1. Approved Requirements (Baseline)

These four requirements are the only confirmed basis for expected results in this plan.

| Req ID | Requirement |
|---|---|
| REQ-01 | Registered users can log in with valid credentials. |
| REQ-02 | Invalid credentials must not grant access. |
| REQ-03 | Email and password are mandatory. |
| REQ-04 | Successful login opens the authenticated dashboard. |

---

## 2. Objective

The objective of this test plan is to confirm that the login module of the VWO application at https://app.vwo.com/ works as the approved requirements describe. Specifically, testing will show that:

- A registered user with valid credentials can log in (REQ-01).
- Invalid credentials never grant access (REQ-02).
- Login cannot succeed if the email or password field is empty (REQ-03).
- A successful login opens the authenticated dashboard, and the dashboard cannot be reached without logging in (REQ-04).

Any behavior the requirements do not define will be recorded and raised for clarification, not judged as pass or fail.

---

## 3. Scope

Functional testing of the email-and-password login flow on the VWO web login page, covering:

1. **Valid login:** registered user, correct email and password.
2. **Invalid credentials:** wrong password, unregistered email, mismatched credential pairs.
3. **Mandatory fields:** empty email, empty password, both empty.
4. **Boundary scenarios:** only where REQ-03 supports them (for example, the edge between an empty and a non-empty field).
5. **Dashboard access:** the dashboard opens after a successful login, and is not reachable without one.

---

## 4. Inclusions

| Area | What will be tested | Linked Req |
|---|---|---|
| Valid login | Registered user logs in with correct email and password | REQ-01 |
| Post-login landing | The authenticated dashboard opens after a successful login | REQ-04 |
| Invalid credentials | Access is denied for every combination of wrong or unregistered credentials | REQ-02 |
| Mandatory field checks | Login does not succeed when the email, the password, or both are empty | REQ-03 |
| Boundary checks | Whitespace-only input, minimal non-empty input, and case/space variations of valid credentials | REQ-02, REQ-03 |
| Unauthenticated access | The dashboard cannot be reached directly without logging in | REQ-02, REQ-04 |

---

## 5. Exclusions (Out of Scope)

The following are outside this plan because the approved requirements do not cover them. They can be added once requirements exist.

| Excluded item | Reason |
|---|---|
| Sign up / registration | Not part of the login requirements |
| Forgot password / password reset | Not specified |
| Third-party / SSO login (e.g., Google, SAML) | Not specified |
| Two-factor / multi-factor authentication | Not specified |
| "Remember me" / persistent login | Not specified |
| Logout, session timeout, concurrent sessions | Not specified |
| Account lockout, CAPTCHA, rate limiting | Not specified |
| Password rules (length, complexity, expiry) | Not specified. Must not be assumed |
| Exact error message wording and placement | Not specified. Must not be assumed |
| Performance, load, and stress testing | Non-functional |
| Security / penetration testing (SQL injection, XSS, brute force) | Non-functional. Needs separate authorization |
| Accessibility, localization, UI/visual design | Non-functional / not specified |
| Native mobile apps and APIs | Only the web login page is in scope |

---

## 6. Test Strategy / Approach

### 6.1 Test Type
- **Functional, black-box, manual testing** through the web UI.
- Expected results come **only** from REQ-01 to REQ-04. Where the requirements are silent, the scenario result is recorded as **"Observed: ___ / Requires clarification"**.

### 6.2 Test Design Techniques

| Technique | How it is applied |
|---|---|
| Equivalence Class Partitioning | Credentials split into classes: valid/registered, valid email + wrong password, unregistered email, empty, whitespace-only |
| Boundary Value Analysis | Applied only to the empty / non-empty edge supported by REQ-03 (0 characters, whitespace-only, 1 character). Maximum-length boundaries are **not** tested because limits are not specified |
| Decision Table Testing | Combinations of email state × password state (valid / invalid / empty), see 6.3 |
| State Transition Testing | Unauthenticated → Authenticated (dashboard); Unauthenticated → direct dashboard URL |
| Error Guessing / Exploratory | Short, time-boxed sessions to note unspecified behavior for clarification. Not for pass/fail |

### 6.3 Decision Table (Email × Password)

| # | Email | Password | Expected outcome | Req |
|---|---|---|---|---|
| D1 | Registered | Correct | Access granted → dashboard opens | REQ-01, REQ-04 |
| D2 | Registered | Wrong | Access denied | REQ-02 |
| D3 | Unregistered | Any non-empty | Access denied | REQ-02 |
| D4 | Registered | Empty | Access denied | REQ-03 |
| D5 | Empty | Correct | Access denied | REQ-03 |
| D6 | Empty | Empty | Access denied | REQ-03 |
| D7 | Unregistered | Empty | Access denied | REQ-02, REQ-03 |
| D8 | Empty | Wrong | Access denied | REQ-02, REQ-03 |

> "Access denied" means: the dashboard does not open and the user stays unauthenticated. The **form of feedback** (inline validation, error banner, disabled button, message text) **Requires clarification**.

### 6.4 Execution Approach (Recommendation)
1. **Smoke check:** the login page loads and the D1 valid login works. If the smoke check fails, testing stops until a working build is available.
2. **Full functional run:** run all scenarios in Section 7 by priority (P1 → P2 → P3).
3. **Defect logging and retest:** log failures, then retest once fixes are made.
4. **Regression:** after any fix, re-run all P1 scenarios.

---

## 7. Test Scenarios

**Priority key (Recommendation):** P1 = Critical path, P2 = Important, P3 = Supplementary.
**Type key:** Positive / Negative / Boundary.

### 7.1 Valid Login and Dashboard Access

| ID | Scenario | Type | Steps (summary) | Expected Result | Req | Priority |
|---|---|---|---|---|---|---|
| TS-01 | Log in with valid registered credentials | Positive | Open login page → enter registered email + correct password → submit | Login succeeds and the authenticated dashboard opens | REQ-01, REQ-04 | P1 |
| TS-02 | Dashboard shows the logged-in user's authenticated view | Positive | Complete TS-01 → look at the dashboard | The page displayed is the authenticated dashboard (not the login page or a public page). What exactly identifies the user on the dashboard **Requires clarification** | REQ-04 | P1 |
| TS-03 | Submit valid login with the Enter key | Positive | Enter valid credentials → press Enter instead of clicking the button | Whether Enter submits the form **Requires clarification**. If it submits, expected result is the same as TS-01 | REQ-01 | P3 |

### 7.2 Invalid Credentials

| ID | Scenario | Type | Steps (summary) | Expected Result | Req | Priority |
|---|---|---|---|---|---|---|
| TS-04 | Registered email + wrong password | Negative | Enter registered email + incorrect password → submit | Access denied; dashboard does not open. Message text **Requires clarification** | REQ-02 | P1 |
| TS-05 | Unregistered email + any password | Negative | Enter an email that is not registered + any password → submit | Access denied; dashboard does not open | REQ-02 | P1 |
| TS-06 | Credentials mixed across two accounts | Negative | Enter User A's email + User B's correct password → submit | Access denied | REQ-02 | P1 |
| TS-07 | Wrong email + correct password of a real account | Negative | Enter a different/misspelled email + a valid account's password → submit | Access denied | REQ-02 | P2 |
| TS-08 | Both email and password wrong | Negative | Enter unregistered email + random password → submit | Access denied | REQ-02 | P2 |
| TS-09 | Invalid email format (e.g., missing "@") | Negative | Enter `user.example.com` + any password → submit | Access denied. Whether format is validated on the client before submit **Requires clarification** | REQ-02 | P2 |
| TS-10 | Correct login after a failed attempt | Positive | Do TS-04 → then enter correct credentials → submit | Login succeeds and the dashboard opens. Whether repeated failures cause lockout **Requires clarification** (out of scope) | REQ-01, REQ-04 | P2 |

### 7.3 Empty / Mandatory Fields

| ID | Scenario | Type | Steps (summary) | Expected Result | Req | Priority |
|---|---|---|---|---|---|---|
| TS-11 | Both fields empty | Negative | Leave email and password blank → submit | Login does not proceed; access denied. Feedback type/message **Requires clarification** | REQ-03 | P1 |
| TS-12 | Email empty, password filled | Negative | Leave email blank + enter valid password → submit | Login does not proceed; access denied | REQ-03 | P1 |
| TS-13 | Email filled, password empty | Negative | Enter registered email + leave password blank → submit | Login does not proceed; access denied | REQ-03 | P1 |

### 7.4 Boundary Scenarios (Supported by REQ-02 / REQ-03 only)

| ID | Scenario | Type | Steps (summary) | Expected Result | Req | Priority |
|---|---|---|---|---|---|---|
| TS-14 | Whitespace-only email | Boundary | Enter only spaces in email + valid password → submit | Access denied (must not log in). Whether it is treated as "empty" and which feedback appears **Requires clarification** | REQ-03 | P2 |
| TS-15 | Whitespace-only password | Boundary | Enter registered email + only spaces in password → submit | Access denied (unless spaces are the actual registered password, see Open Questions). Treatment as "empty" **Requires clarification** | REQ-03 | P2 |
| TS-16 | Minimal non-empty input (1 character each) | Boundary | Enter 1 character in email + 1 character in password → submit | Mandatory check is satisfied (field is not empty), but credentials are invalid → access denied | REQ-02, REQ-03 | P3 |
| TS-17 | Valid email with leading/trailing spaces | Boundary | Enter `  registered@email  ` + correct password → submit | Whether spaces are trimmed (login succeeds) or kept (access denied) **Requires clarification**. Record observed behavior | REQ-01, REQ-02 | P3 |
| TS-18 | Valid email in different letter case | Boundary | Enter registered email in UPPERCASE + correct password → submit | Whether email matching is case-insensitive **Requires clarification**. Record observed behavior | REQ-01, REQ-02 | P3 |
| TS-19 | Correct password in different letter case | Boundary | Enter registered email + correct password with case changed → submit | Whether password is case-sensitive **Requires clarification**. Record observed behavior | REQ-02 | P2 |

> No maximum-length or special-character boundary scenarios are included, because field limits and password rules are not specified. These should be added once defined.

### 7.5 Unauthenticated Access to Dashboard

| ID | Scenario | Type | Steps (summary) | Expected Result | Req | Priority |
|---|---|---|---|---|---|---|
| TS-20 | Open dashboard URL directly without logging in | Negative | In a fresh browser session (no login), open the dashboard URL directly | Authenticated dashboard is **not** shown. Exact behavior (redirect to login, error page) **Requires clarification** | REQ-02, REQ-04 | P1 |
| TS-21 | Open dashboard URL after a failed login | Negative | Do TS-04 → open the dashboard URL directly | Authenticated dashboard is **not** shown | REQ-02 | P1 |

### 7.6 Traceability Summary

| Req ID | Covered by |
|---|---|
| REQ-01 | TS-01, TS-03, TS-10, TS-17, TS-18 |
| REQ-02 | TS-04 – TS-10, TS-14 – TS-21 |
| REQ-03 | TS-11 – TS-16 |
| REQ-04 | TS-01, TS-02, TS-10, TS-20 |

---

## 8. Test Environments

| Name | URL | Notes |
|---|---|---|
| Target (given) | https://app.vwo.com/ | The only URL provided. This appears to be the **production** application, see Risks R-01 |
| QA / Staging | _Requires clarification_ | A non-production environment is preferred (Recommendation) |

**Browsers and platforms (Recommendation):** the officially supported browser list **Requires clarification**. Until confirmed, the proposed set is:

| Platform | Browser |
|---|---|
| Windows 10/11 | Latest Chrome, Firefox, Edge |
| macOS | Latest Safari, Chrome |
| Android | Latest Chrome (mobile web) |
| iOS | Latest Safari (mobile web) |

**Other environment needs:**
- Stable internet connection.
- Ability to open a fresh browser session (incognito/private window) for each unauthenticated test.
- Browser developer tools available, to capture network/console logs as defect evidence.

---

## 9. Test Data

Real credentials must **not** be stored in this document. Store them in a secured location (e.g., a password manager or vault) and refer to them by the IDs below.

| Data ID | Description | Used in | Source |
|---|---|---|---|
| TD-01 | Registered user A: valid email + correct password | TS-01, TS-02, TS-03, TS-04, TS-10, TS-13, TS-15, TS-17 – TS-19 | Dedicated test account. _Requires provisioning_ |
| TD-02 | Registered user B: valid email + correct password | TS-06 | Dedicated test account. _Requires provisioning_ |
| TD-03 | Unregistered email (well-formed, e.g., `not.registered.<unique>@example.com`) | TS-05, TS-08 | Generated by tester |
| TD-04 | Incorrect password for user A | TS-04, TS-21 | Generated by tester |
| TD-05 | Malformed email string (e.g., `user.example.com`) | TS-09 | Generated by tester |
| TD-06 | Whitespace-only strings (e.g., 1 space, several spaces) | TS-14, TS-15 | Generated by tester |
| TD-07 | Single-character strings for email and password | TS-16 | Generated by tester |
| TD-08 | Dashboard URL (post-login landing URL) | TS-20, TS-21 | Captured from TS-01 |

**Test data notes (Recommendation):**
- Use dedicated test accounts only. Never use real customer or employee accounts.
- Keep the number of failed attempts on TD-01/TD-02 low, to avoid triggering any unspecified lockout or bot protection.

---

## 10. Defect Reporting Procedure

**What counts as a defect:** any result that contradicts REQ-01 to REQ-04. Behavior that the requirements do not define is logged as a **clarification item**, not as a defect.

**Each defect report must include (Recommendation):**
- Title, Test Scenario ID, Requirement ID
- Environment (URL, OS, browser + version)
- Steps to reproduce, expected result, actual result
- Evidence: screenshot or recording, and console/network logs where relevant
- Severity and priority

**Severity levels (Recommendation):**

| Severity | Definition (for this module) | Example |
|---|---|---|
| Critical | Security-relevant or total failure | Invalid credentials grant access; dashboard reachable without login; valid user can't log in at all |
| High | Core flow broken for some cases | Valid login fails on one supported browser |
| Medium | Requirement met but behavior is incorrect or inconsistent | Empty field is submitted to the server instead of being blocked (if client-side validation is confirmed as expected) |
| Low | Cosmetic / minor | Typo or alignment issue on the login page |

**Defect process contacts:**

| Defect area | POC |
|---|---|
| Frontend | _TBD_ |
| Backend | _TBD_ |
| DevOps / Environment | _TBD_ |

**Communication (Recommendation):** daily end-of-day status email listing new, open, and fixed defects; critical defects are reported immediately.

---

## 11. Test Schedule

| Task | Start Date | End Date | Owner |
|---|---|---|---|
| Test plan creation and review | _TBD_ | _TBD_ | _TBD_ |
| Clarification of open questions | _TBD_ | _TBD_ | _TBD_ |
| Test case creation (from scenarios) | _TBD_ | _TBD_ | _TBD_ |
| Test data / account provisioning | _TBD_ | _TBD_ | _TBD_ |
| Test execution (cycle 1) | _TBD_ | _TBD_ | _TBD_ |
| Retest and regression | _TBD_ | _TBD_ | _TBD_ |
| Test summary report submission | _TBD_ | _TBD_ | _TBD_ |

---

## 12. Test Deliverables

| Deliverable | Description |
|---|---|
| Test Plan | This document |
| Test Scenarios | Section 7 of this plan |
| Test Cases | Detailed step-by-step cases derived from TS-01 to TS-21 |
| Requirements Traceability Matrix | Mapping of REQ-01 to REQ-04 → test cases (seeded in Section 7.6) |
| Clarification Log | All "Requires clarification" items with owner and resolution |
| Defect Reports | Logged in the defect tracking tool |
| Test Execution Report | Pass/fail/blocked status per test case and per browser |
| Test Summary Report | Final summary, open risks, and release recommendation |

---

## 13. Entry and Exit Criteria

> All criteria below are **Recommendations** and should be confirmed by the stakeholders.

### 13.1 Requirement Analysis
**Entry Criteria:**
- Approved requirements (REQ-01 to REQ-04) received.

**Exit Criteria:**
- Requirements reviewed and understood by the test team.
- Open questions (Section 16) logged and sent to the product owner.

### 13.2 Test Execution
**Entry Criteria:**
- Test plan and test scenarios reviewed and approved.
- Test environment URL is reachable and the login page loads.
- Test accounts TD-01 and TD-02 are provisioned and confirmed working.
- Smoke check (TS-01) passes.
- Written permission to test on the target environment is obtained (see R-01).

**Exit Criteria:**
- 100% of planned scenarios executed (or marked Blocked with a reason).
- 100% of P1 scenarios passed.
- No open Critical or High severity defects.
- All Medium/Low open defects reviewed and accepted by stakeholders.
- Every "Requires clarification" item is resolved or formally accepted as a known risk.

### 13.3 Test Closure
**Entry Criteria:**
- Test execution exit criteria are met.
- Test execution report and defect reports are complete.

**Exit Criteria:**
- Test summary report is delivered and signed off.

---

## 14. Tools

| Purpose | Tool (Recommendation. Confirm team standard) |
|---|---|
| Defect tracking | JIRA |
| Test case management | JIRA / Excel. _Requires clarification_ |
| Screenshots / recordings | Snipping Tool or a screen recorder |
| Logs | Browser developer tools (Console, Network) |
| Scenario mapping | Mind map tool |
| Documentation | Word / Excel / Markdown |

---

## 15. Risks and Mitigations

| ID | Risk | Impact | Mitigation (Recommendation) |
|---|---|---|---|
| R-01 | The only given URL appears to be production; testing may affect live systems or break terms of use | High | Get written authorization; use dedicated test accounts; ask for a QA/staging environment |
| R-02 | Repeated failed logins may trigger unspecified lockout, CAPTCHA, or bot protection | High | Keep negative attempts low per account; space out attempts; confirm lockout rules with product owner |
| R-03 | Requirements are minimal; many expected behaviors are undefined | Medium | Record observed behavior; raise clarifications early; don't mark undefined behavior as pass/fail |
| R-04 | Test accounts not available on time | High | Request provisioning at plan approval; block execution until ready |
| R-05 | Error messages may reveal whether an email is registered (account enumeration) | Medium | Log as a clarification/security observation; refer to the security team (out of functional scope) |
| R-06 | Environment or URL unavailable during execution | Medium | Work on test case design and other tasks; reschedule execution |
| R-07 | Supported browser list not defined | Low | Use the recommended browser set (Section 8) until confirmed |
| R-08 | Not enough time for testing | Medium | Run P1 scenarios first; add resources if needed |

---

## 16. Open Questions (Requires Clarification)

| # | Question | Affects |
|---|---|---|
| Q-01 | Is there a non-production (QA/staging) environment, and is testing on https://app.vwo.com/ authorized? | All |
| Q-02 | What exact error/validation messages should appear for invalid credentials and for empty fields, and where? | TS-04 – TS-15 |
| Q-03 | Should invalid credentials show one generic message, or different messages for "wrong password" and "unknown email"? | TS-04, TS-05, R-05 |
| Q-04 | Are empty mandatory fields blocked on the client (before submit), on the server, or both? Is the login button disabled while fields are empty? | TS-11 – TS-13 |
| Q-05 | Are whitespace-only inputs treated as empty? | TS-14, TS-15 |
| Q-06 | Are leading/trailing spaces in the email trimmed? | TS-17 |
| Q-07 | Is email matching case-insensitive? Is the password case-sensitive? | TS-18, TS-19 |
| Q-08 | Is email format validated before submission? | TS-09 |
| Q-09 | What are the password rules and field length limits (min/max)? | Future boundary scenarios |
| Q-10 | What happens when an unauthenticated user opens the dashboard URL (redirect to login, error page)? After login, are they returned to the requested page? | TS-20, TS-21 |
| Q-11 | How is the "authenticated dashboard" identified (URL, page title, user name/avatar)? | TS-01, TS-02 |
| Q-12 | Is there account lockout, CAPTCHA, or rate limiting after failed attempts? How many attempts? | TS-10, R-02 |
| Q-13 | What is the session behavior (timeout, refresh, browser back after login, multiple tabs)? | Out of scope until defined |
| Q-14 | Should the Enter key submit the login form? | TS-03 |
| Q-15 | Which browsers, versions, and devices are officially supported? | Section 8 |
| Q-16 | Are SSO / Google login, 2FA, "Remember me", and Forgot Password part of a later phase? | Section 5 |

---

## 17. Approvals

The following documents will be sent for approval before testing moves to the next phase:

- Test Plan
- Test Scenarios
- Test Cases
- Test Summary Report

Testing continues to the next phase only after these approvals.

| Role | Name | Signature | Date |
|---|---|---|---|
| QA Lead | _TBD_ | | |
| Product Owner | _TBD_ | | |
| Development Lead | _TBD_ | | |
