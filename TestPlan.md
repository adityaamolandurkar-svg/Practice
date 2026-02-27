# Test Plan — COBOL-to-Web Banking Migration
**Project:** Account Management System (COBOL → React + Node.js)
**Scope:** Full functional parity verification between legacy COBOL modules and their modern equivalents
**Date:** 2026-02-27

---

## 1. Scope & Objectives

Verify that every business rule extracted from the COBOL codebase is faithfully preserved in the migrated web application. No new behaviour should be introduced. No legacy rule should be lost.

**COBOL Module → Modern Component mapping under test:**

| COBOL Module     | Modern Equivalent              |
|-----------------|-------------------------------|
| `data.cob`      | `backend/src/dataProgram.ts`  |
| `operations.cob`| `backend/src/operations.ts`   |
| `main.cob`      | `backend/src/server.ts` + `frontend/src/App.tsx` |

---

## 2. Test Environment

| Layer     | Stack                              | Port  |
|-----------|------------------------------------|-------|
| Backend   | Node.js + Express + TypeScript     | 3001  |
| Frontend  | React + TypeScript + Vite          | 5173  |
| State     | In-memory (`storageBalance` var)   | N/A   |

**Pre-conditions before each test session:**
- Backend server restarted → `storageBalance` resets to **$1000.00** (mirrors COBOL `VALUE 1000.00`)
- Frontend loaded fresh in browser

---

## 3. Test Scenarios

---

### TS-01 — Initial Balance State
**Maps to:** `data.cob` → `01 STORAGE-BALANCE PIC 9(6)V99 VALUE 1000.00`

| # | Step | Expected Result |
|---|------|----------------|
| 1 | Start backend server | `storageBalance` initialised to `1000.00` |
| 2 | Open frontend in browser | Balance widget shows `$1,000.00` on load |
| 3 | `GET /balance` via API | `{ "balance": 1000.00, "message": "Current balance: 1000.00" }` |

**Pass Criteria:** Initial balance is exactly 1000.00 with 2 decimal precision.

---

### TS-02 — View Balance (Happy Path)
**Maps to:** `operations.cob` OPERATION-TYPE = 'TOTAL' → `GET /balance`

| # | Step | Expected Result |
|---|------|----------------|
| 1 | Click **"1. View Balance"** button | API call to `GET /balance` made |
| 2 | Response received | Balance display updates on screen |
| 3 | Message shown | `"Current balance: 1000.00"` displayed in green feedback box |
| 4 | HTTP status | `200 OK` |

**Pass Criteria:** Balance read from in-memory store without any modification.

---

### TS-03 — Credit Account (Happy Path)
**Maps to:** `operations.cob` OPERATION-TYPE = 'CREDIT' → `POST /credit`

| # | Step | Input | Expected Result |
|---|------|-------|----------------|
| 1 | Enter amount | `250.50` | Input accepted |
| 2 | Click **"2. Credit"** | `POST /credit { amount: 250.50 }` | `200 OK` |
| 3 | Balance updated | — | `$1,250.50` displayed |
| 4 | Message shown | — | `"Amount credited. New balance: 1250.50"` |
| 5 | Amount input | — | Cleared after success |

**Pass Criteria:** New balance = prior balance + credited amount, rounded to 2 decimal places.

---

### TS-04 — Credit: Decimal Precision
**Maps to:** COBOL `PIC 9(6)V99` — fixed 2 decimal place arithmetic

| # | Amount Input | Starting Balance | Expected New Balance |
|---|-------------|-----------------|---------------------|
| 1 | `0.01`      | `1000.00`       | `1000.01`           |
| 2 | `0.005`     | `1000.00`       | `1000.01` (rounds up) |
| 3 | `999.99`    | `1000.00`       | `1999.99`           |

**Pass Criteria:** Balance never has more than 2 decimal places. Rounding matches `parseFloat(n.toFixed(2))` behaviour.

---

### TS-05 — Debit Account (Happy Path — Sufficient Funds)
**Maps to:** `operations.cob` → `IF FINAL-BALANCE >= AMOUNT` branch

| # | Step | Input | Expected Result |
|---|------|-------|----------------|
| 1 | Enter amount | `200.00` | Input accepted |
| 2 | Click **"3. Debit"** | `POST /debit { amount: 200.00 }` | `200 OK` |
| 3 | Balance updated | — | `$800.00` displayed |
| 4 | Message shown | — | `"Amount debited. New balance: 800.00"` |
| 5 | Amount input | — | Cleared after success |

**Pass Criteria:** Debit proceeds when `balance >= amount`. New balance = prior balance - amount.

---

### TS-06 — Debit Account (Exact Balance — Boundary)
**Maps to:** `IF FINAL-BALANCE >= AMOUNT` — COBOL uses `>=` not `>`

| # | Starting Balance | Debit Amount | Expected Outcome |
|---|-----------------|-------------|-----------------|
| 1 | `1000.00`       | `1000.00`   | Success, new balance `$0.00` |
| 2 | `0.01`          | `0.01`      | Success, new balance `$0.00` |

**Pass Criteria:** Debit of exact balance amount is ALLOWED (>= not strictly >). Balance can reach zero.

---

### TS-07 — Debit Account (Insufficient Funds)
**Maps to:** `operations.cob` → `ELSE DISPLAY "Insufficient funds for this debit."` → HTTP 422

| # | Step | Input | Expected Result |
|---|------|-------|----------------|
| 1 | Enter amount | `1500.00` | Input accepted |
| 2 | Click **"3. Debit"** | `POST /debit { amount: 1500.00 }` | `422 Unprocessable Entity` |
| 3 | Error shown | — | `"Insufficient funds for this debit."` in red feedback box |
| 4 | Balance display | — | Unchanged — still shows original balance |
| 5 | storageBalance | — | NOT modified (mirrors COBOL ELSE branch exactly) |

**Pass Criteria:** Balance is never written when funds are insufficient. Error message text matches COBOL exactly.

---

### TS-08 — Debit: One Cent Over Balance (Edge Case)
**Maps to:** Boundary of `IF FINAL-BALANCE >= AMOUNT`

| Starting Balance | Debit Attempt | Expected |
|-----------------|--------------|---------|
| `1000.00`       | `1000.01`    | 422 — Insufficient funds |
| `500.00`        | `500.01`     | 422 — Insufficient funds |

**Pass Criteria:** Debit of balance + $0.01 is always rejected.

---

### TS-09 — Invalid Amount Inputs
**Maps to:** `server.ts` → `parseAmount()` — validation layer (no direct COBOL equivalent; guarding the ACCEPT)

| # | Input | HTTP Status | Expected Error |
|---|-------|------------|---------------|
| 1 | `0`   | `400`      | `"Invalid amount. Must be a positive number."` |
| 2 | `-50` | `400`      | `"Invalid amount. Must be a positive number."` |
| 3 | `"abc"` | `400`   | `"Invalid amount. Must be a positive number."` |
| 4 | `null` | `400`    | `"Invalid amount. Must be a positive number."` |
| 5 | `""` (empty) | Frontend blocks | `"Enter a valid positive amount."` |

**Pass Criteria:** No invalid amount ever reaches the business logic layer.

---

### TS-10 — Sequential Operations (State Persistence)
**Maps to:** COBOL `PERFORM UNTIL CONTINUE-FLAG = 'NO'` — balance persists across loop iterations

| # | Operation       | Amount  | Expected Balance |
|---|----------------|---------|----------------|
| 1 | Start           | —       | `$1,000.00`    |
| 2 | Credit          | `500`   | `$1,500.00`    |
| 3 | Debit           | `200`   | `$1,300.00`    |
| 4 | Credit          | `50.25` | `$1,350.25`    |
| 5 | View Balance    | —       | `$1,350.25`    |
| 6 | Debit           | `2000`  | Rejected — `$1,350.25` unchanged |
| 7 | Debit           | `350.25`| `$1,000.00`    |

**Pass Criteria:** Each operation reads the latest balance before modifying it. State is consistent across all operations without a database.

---

### TS-11 — Multiple View Balance Calls (Read-Only)
**Maps to:** `data.cob` → `IF OPERATION-TYPE = 'READ'` — no side effects

| # | Action | Expected |
|---|--------|---------|
| 1 | Click "View Balance" 5× in a row | Balance unchanged, same value returned each time |
| 2 | Verify no write occurs | `storageBalance` never mutated by a GET request |

**Pass Criteria:** `GET /balance` is strictly read-only.

---

### TS-12 — API Response Shape
**Maps to:** REST API contract defined in `server.ts`

| Endpoint      | Method | Success Response                                  | Error Response |
|--------------|--------|--------------------------------------------------|---------------|
| `/balance`   | GET    | `{ balance: number, message: string }`           | N/A |
| `/credit`    | POST   | `{ balance: number, message: string }` (200)     | `{ error: string }` (400) |
| `/debit`     | POST   | `{ balance: number, message: string }` (200)     | `{ error: string, balance: number }` (422 or 400) |

**Pass Criteria:** Response shapes are consistent. Balance is always a number (not a string).

---

### TS-13 — Frontend Loading State
**Maps to:** `App.tsx` → `loading` state — UX equivalent of COBOL waiting for ACCEPT

| # | Scenario | Expected |
|---|---------|---------|
| 1 | Button clicked | Shows `"Loading…"` text, button disabled |
| 2 | Request resolves | Button re-enabled, feedback shown |
| 3 | All 3 buttons | Disabled during any in-flight request |

**Pass Criteria:** No double-submissions possible. UI reflects server state accurately.

---

### TS-14 — CORS & Connectivity
**Maps to:** Backend `app.use(cors())` — enables frontend-to-backend communication

| # | Scenario | Expected |
|---|---------|---------|
| 1 | Frontend on port 5173 calls backend on 3001 | No CORS error in browser console |
| 2 | Backend server stopped, frontend action triggered | Red feedback: `"Unable to reach the banking server."` |

**Pass Criteria:** CORS is open (no-auth system). Network errors surface gracefully in the UI.

---

### TS-15 — Server Restart Resets Balance
**Maps to:** `data.cob` → `01 STORAGE-BALANCE PIC 9(6)V99 VALUE 1000.00` — module-level init, no persistence

| # | Step | Expected |
|---|------|---------|
| 1 | Credit $500 → balance is $1,500 | Confirmed |
| 2 | Restart backend server | `storageBalance` re-initialised to `1000.00` |
| 3 | `GET /balance` | Returns `1000.00` |

**Pass Criteria:** In-memory behaviour matches COBOL in-memory session exactly. No persistence across restarts (no database, by design).

---

## 4. Regression Checklist

After any code change, verify:

- [ ] Initial balance is `$1,000.00` on server start
- [ ] `GET /balance` returns balance without modifying it
- [ ] `POST /credit` correctly adds amount and writes new balance
- [ ] `POST /debit` correctly subtracts when `balance >= amount`
- [ ] `POST /debit` rejects and leaves balance unchanged when `balance < amount`
- [ ] Error message text matches COBOL exactly: `"Insufficient funds for this debit."`
- [ ] All amounts are rounded to 2 decimal places
- [ ] Invalid/zero/negative amounts return `400` before reaching business logic
- [ ] Frontend clears amount input after successful credit or debit
- [ ] Frontend shows green message on success, red on error
- [ ] Balance display updates after every successful operation

---

## 5. Out of Scope

The following are intentionally **not tested** (not part of original COBOL system):

- Authentication / authorisation
- Multi-user / concurrent session isolation
- Database persistence across server restarts
- Audit trails or transaction history
- Input amount maximum cap (COBOL `PIC 9(6)V99` allows up to 999999.99)
