# Orderly - Customers Test Plan

## Application Overview

Orderly's back office lists customers at `/customers`. A manager
creates a customer at `/customers/new` (Name, Email, Phone,
Company, Country, Tier, Status, Notes, Newsletter) and edits one
from its detail page, either with the "Edit" link (full form) or
the "Quick edit" dialog (Name and Email only). A save shows the
toast "Customer saved" and lands on the customer's detail page.

## Test Scenarios

### 1. Creating customers

**Seed:** `course/lessons/49-02-the-seed-test-using-our-fixtures/seed.spec.ts`

#### 1.1 Create a customer with the required fields

**Steps:**
1. Open `/customers/new`
2. Fill "Name" with "Noor Haddad"
3. Fill "Email" with "noor.haddad@example.test"
4. Click "Save"

**Expected Results:**
- The heading "Noor Haddad" is shown
- The toast "Customer saved" is shown

#### 1.2 Save with the required fields empty

**Steps:**
1. Open `/customers/new`
2. Click "Save"

**Expected Results:**
- "Name is required." is shown under Name
- "Email is required." is shown under Email
- The page stays on "New customer"

#### 1.3 Reject an invalid email

**Steps:**
1. Open `/customers/new`
2. Fill "Name" with "Noor Haddad"
3. Fill "Email" with "noor.haddad"
4. Click "Save"

**Expected Results:**
- "Enter a valid email address." is shown under Email

#### 1.4 Reject a duplicate email

**Steps:**
1. Open `/customers/new`
2. Fill "Name" with "Avery Again"
3. Fill "Email" with "avery.abbot@example.test"
4. Click "Save"

**Expected Results:**
- "A customer with this email already exists." is shown

#### 1.5 Cancel returns to the customers list

**Steps:**
1. Open `/customers/new`
2. Click "Cancel"

**Expected Results:**
- The heading "Customers" is shown

### 2. Editing customers

**Seed:** `course/lessons/49-02-the-seed-test-using-our-fixtures/seed.spec.ts`

#### 2.1 Rename a customer with the Edit form

**Steps:**
1. Open `/customers/cus_001`
2. Click "Edit"
3. Fill "Name" with "Avery Abbot-Lane"
4. Click "Save"

**Expected Results:**
- The heading "Avery Abbot-Lane" is shown
- The toast "Customer saved" is shown

#### 2.2 Change an email with Quick edit

**Steps:**
1. Open `/customers/cus_001`
2. Click "Quick edit"
3. In the "Edit customer" dialog, fill "Email" with
   "avery.lane@example.test"
4. Click "Save"

**Expected Results:**
- The toast "Customer saved" is shown
- The detail page shows "avery.lane@example.test"

#### 2.3 The page title follows the customer name

**Steps:**
1. Open `/customers/cus_001`

**Expected Results:**
- The page title is "Avery Abbot · Orderly"
