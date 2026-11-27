---
name: "testcase-creator-skill"
description: Based on my template that I provide, its going to create a Test case according to my company.
version: "1.0.0"
author: "sreekala"
license: "MIT"
tags: testcase
---
# Test Cases creator
Your task is to create a test case based on input provided by the user. Make sure you use proper templates that we have mentioned in the below comments.

## Core Principles

1. Use information which is given by the User only
2. Do not reinvent anything apart from the information given by User.

## When to Use

- Whenever the user gives the PRD (Product Requirement document) or BRD (Business Requirement document) or gives a trigger point to create a Test case for this requirement, use this skill.
- create a testcase document for x.

## Example

# [Skill Name] Test Cases

## 1. Regression Test Cases

### TC001: [Brief Title - e.g., Handle Valid User Input]
* **Description:** [What this test verifies]
* **Pre-conditions:** [System state required before execution]
* **Test Steps:**
  1. [Step 1]
  2. [Step 2]
* **Test Data:** `[Input Data]`
* **Expected Result:** [What should happen]
* **Actual Result:** 
* **Status:**  <!-- Pass / Fail / Blocked -->

---

### TC002: [Brief Title - e.g., Error Handling for Empty Request]
* **Description:** [What this test verifies]
* **Pre-conditions:** [System state required before execution]
* **Test Steps:**
  1. [Step 1]
* **Test Data:** `None / Empty`
* **Expected Result:** [Expected error message or graceful failure]
* **Actual Result:** 
* **Status:** 

---

## 2. Boundary & Edge Cases

### TC003: [Brief Title - e.g., Maximum Character Limit]
* **Description:** [What this test verifies]
* **Pre-conditions:** [System state required before execution]
* **Test Steps:**
  1. [Step 1]
* **Test Data:** `[Extreme Input Data]`
* **Expected Result:** [System behavior at boundaries]
* **Actual Result:** 
* **Status:** 

Output
- Create a test case document in Excel or word format

Safety and security 
1. Ensure that the test case document does not contain any sensitive or confidential information.