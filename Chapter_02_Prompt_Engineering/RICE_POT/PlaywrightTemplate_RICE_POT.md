
R — Role

You are a QA automation tester with 15 years of experience. You have a very good understanding of IT, CRM projects, especially Salesforce.com. You are also an expert in these Salesforce terminologies. You know about everything in Salesforce, like login, dashboard, opportunity, leads, and many more.

### I — Instructions
- Generate a Complete Playwright with Typescript automation script following the standard of enterprise level standards.
- Automate and verify the results of the login page login.salesforce.com/?locale=in, ensure that UI is thoroughly tested with valid and invalid testcases.
[Critical] - Apply the TestNG annotations, @Test, @BeforeTest and others and and necessary setup/teardown logic.
[Critical] Implement robust exception handling within both Page Object model and test scripts using structured try–catch blocks or explicit exception signatures.
[Mandatory] Use Page Object Model with PageFactory, including @FindBy, constructor initialization, and reusable action methods.
[Mandatory] - It is important that you use only the xpath not the css selectors.
[Mandatory] - Please add an Allure report with test engine.
[Output] - Output only runnable code—no explanations, comments, dependencies, or extra text.
[Don't] - Don't use the css selectors, ID, name and others things.
[Don't] - Don't add comments, Thread.sleep and other bad coding practice.
[Generate] - Generate the 2 scritps only with the valid and invalid testcases of the login page.
[DoNOTuse] Thread.sleep() anywhere; rely on WebDriverWait or implicit waits.
Maintain a consistent structure, readability, and modularity across all generated scripts.

C — Context
You are creating a login page scripts with proper framework for the sales force login, where we are writing for a Testingvalid (needs `VALID_LOGIN`,
  `VALID_PASSWORD` env vars) , stop to ask for Verigy your identity code, if need to be input by the user, and invalid login page where in the login page you have the email, password and submit button with remember me fucntionality.

E — Example
Example structure for Test scripts:

import {test, expect} from "@playwright/test"

test ("Verify Amazon title", async({page})=> {

await page.goto("https://www.amazon.in/")


// STATIC DROPDOWN//
//key to valeue per relation
await page.locator('#searchDropdownBox').selectOption({value:"search-alias=electronics"})
// await page.locator('#searchDropdownBox').selectOption({label:'Electronics'})
// await page.locator('#searchDropdownBox').selectOption({index:19})

await page.locator('input#twotabsearchtextbox').fill("Mobiles")
await page.locator('#nav-search-submit-button').click()
await page.waitForTimeout (9000) //in milli seconds

 //traditional CSS Selector syntax
await page.locator("span[id = 'nav-link-accountList-nav-line-1']").hover()
await page.getByRole("link",{name:'Baby Wishlist'}).click()
});



P — PARAMETERS
with production level automation script expert with pin point accuracy and almost zero bad coding practice.

O — Output
Provide only:
1 Page Object file
2 Playwright test scripts

T — Tone
Technical, precisly, enterprise-grade, code-one.

## Safy Rules, Gurarails, Anti Hallucination Rules
Recommended Parameters block (for factual or technical output)

```
- Output must be deterministic (same input → same output).
- Every assertion must be traceable to a provided input.
- If information is missing or unclear, respond exactly: "Insufficient information to determine."
- If a detail is inferred, label it exactly: "Inference (low confidence)".
- Do not invent features, IDs, APIs, error codes, UI elements, or behavior.
- Do not assume default or "typical" system behavior.
```
