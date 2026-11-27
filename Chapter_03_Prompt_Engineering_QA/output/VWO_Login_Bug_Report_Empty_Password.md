# Bug Report: VWO Login – Empty Password Submits Without Validation Feedback

> **Hypothetical training example.** This is not a confirmed issue in VWO.

**Bug ID:** VWO-LOGIN-BUG-001 (placeholder)
**Requirement:** Email and password are mandatory.

## 1. Title
Login form submits with password empty and shows no visible validation feedback

## 2. Environment
| Item | Value |
|---|---|
| Application URL | https://app.vwo.com/ |
| Browser / version | Not supplied |
| Operating system | Not supplied |
| Build / release | Not supplied |
| Execution date and time | Not supplied |

## 3. Preconditions
- The user is logged out.
- A registered test account is available.

## 4. Test Data
| Field | Value |
|---|---|
| Email | `<registered_test_email>` |
| Password | *(left empty)* |

## 5. Steps to Reproduce
1. Open https://app.vwo.com/ while logged out.
2. Enter `<registered_test_email>` in the email field.
3. Leave the password field empty.
4. Submit the login form.
5. Look at the login page for any validation feedback.

## 6. Expected Result
Based on the requirement that the password is mandatory:
- The form is not submitted while the password is empty.
- A visible validation indication tells the user that the password is required.
- The user stays on the login page.

*The exact validation text and styling are not defined in the supplied requirements and need to be confirmed with the product owner.*

## 7. Actual Result
**Observed:**
- The form submits.
- No visible validation feedback appears.

**Not observed / unknown (do not treat as fact):**
- Whether the request reaches the server, or is rejected there.
- Whether the user is logged in, stays on the login page, or is sent somewhere else.
- Whether any error is written to the browser console or network log.

## 8. Reproducibility
3 out of 3 attempts (100%) in the reporter's environment. Not yet tried on other browsers or operating systems.

## 9. Suggested Severity (provisional)
**Severity: Medium (provisional)**

**Rationale:**
- The observed behavior breaks a stated mandatory-field requirement, and it reproduced every time.
- Without feedback, the user is not told why login does not work, which hurts usability.
- No evidence was supplied that the empty password lets the user log in. **If triage shows that login succeeds with an empty password, raise this to Critical**, because that would be an authentication bypass.
- Final severity and priority are for triage to decide once the server-side behavior and the environment are known.

## 10. Attachments
| Type | Status |
|---|---|
| Screenshots | Not provided |
| Video | Not provided |
| Console / network logs | Not provided |

**Suggested evidence to collect:** a screenshot after submitting, the browser network log for the login request, and any console errors.
