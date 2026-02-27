---
description: Banking migration skills — start servers, test API, check state, and debug the COBOL-to-web migration project.
---

You are working inside the COBOL-to-Web banking migration project at the `Practice/` folder.

**Tech stack:** TypeScript · React · Express
- Backend: Node.js + TypeScript via `ts-node`, Express framework
- Frontend: React 18 + TypeScript, bundled with Vite

**Project layout:**
- `backend/src/server.ts`      → Express API (maps to main.cob)
- `backend/src/operations.ts`  → Business logic (maps to operations.cob)
- `backend/src/dataProgram.ts` → In-memory state (maps to data.cob)
- `frontend/src/App.tsx`        → React UI (maps to main.cob menu)

**Ports:** Backend = 3001 | Frontend = 5173

---

## Available Skills

### /start-backend
Start the Express + TypeScript backend API server using `ts-node`.

```bash
cd backend && npm run dev
```

Runs `ts-node src/server.ts` — no compile step needed, TypeScript executes directly.
Confirm server is running by checking: `http://localhost:3001/balance`

---

### /start-frontend
Start the React + TypeScript frontend dev server using Vite.

```bash
cd frontend && npm run dev
```

Runs Vite which handles TypeScript natively.
Frontend will be available at: `http://localhost:5173`

---

### /check-balance
Read the current in-memory balance via the API.

```bash
curl -s http://localhost:3001/balance | python -m json.tool
```

Expected shape:
```json
{ "balance": 1000.00, "message": "Current balance: 1000.00" }
```

---

### /credit
Credit the account with an amount. Usage: `/credit <amount>`

Replace `<amount>` with a positive number (e.g. `250.50`):

```bash
curl -s -X POST http://localhost:3001/credit \
  -H "Content-Type: application/json" \
  -d '{"amount": <amount>}' | python -m json.tool
```

Maps to COBOL: `CALL 'Operations' USING 'CREDIT'`

---

### /debit
Debit the account with an amount. Usage: `/debit <amount>`

Replace `<amount>` with a positive number:

```bash
curl -s -X POST http://localhost:3001/debit \
  -H "Content-Type: application/json" \
  -d '{"amount": <amount>}' | python -m json.tool
```

Maps to COBOL: `CALL 'Operations' USING 'DEBIT'`

Expected error when funds insufficient:
```json
{ "error": "Insufficient funds for this debit.", "balance": 1000.00 }
```

---

### /run-test-scenario
Run the full sequential test scenario from TestPlan.md TS-10.

```bash
echo "=== Step 1: Initial Balance ===" && \
curl -s http://localhost:3001/balance && echo && \
echo "=== Step 2: Credit $500 ===" && \
curl -s -X POST http://localhost:3001/credit -H "Content-Type: application/json" -d '{"amount":500}' && echo && \
echo "=== Step 3: Debit $200 ===" && \
curl -s -X POST http://localhost:3001/debit -H "Content-Type: application/json" -d '{"amount":200}' && echo && \
echo "=== Step 4: Attempt over-debit ===" && \
curl -s -X POST http://localhost:3001/debit -H "Content-Type: application/json" -d '{"amount":2000}' && echo && \
echo "=== Step 5: Final Balance ===" && \
curl -s http://localhost:3001/balance && echo
```

---

### /verify-cobol-parity
Check that all three COBOL business rules are intact in the backend source.

Look for:
1. `storageBalance` initialised to `1000.00` in `dataProgram.ts`
2. `balance >= amount` guard in `debit()` in `operations.ts`
3. `parseFloat(...toFixed(2))` rounding applied in `credit()` and `debit()`
4. HTTP 422 returned on insufficient funds in `server.ts`
5. Balance is read before every write (READ → modify → WRITE pattern)

---

### /show-module-map
Display how each COBOL module maps to modern code.

| COBOL File       | COBOL Program  | COBOL Role               | Modern File            | Modern Role               |
|-----------------|----------------|--------------------------|------------------------|---------------------------|
| `data.cob`      | DataProgram    | Persistent storage layer | `dataProgram.ts`       | In-memory state module    |
| `operations.cob`| Operations     | Business logic           | `operations.ts`        | Business logic module     |
| `main.cob`      | MainProgram    | Menu + dispatch loop     | `server.ts` + `App.tsx`| HTTP routing + React UI   |

---

### /install-deps
Install all Node.js dependencies for both backend (Express + ts-node) and frontend (React + Vite).

```bash
cd backend && npm install && cd ../frontend && npm install
```

---

### /check-types
Run TypeScript type-checking on both backend and frontend without emitting output.

```bash
cd backend && npx tsc --noEmit && echo "Backend TypeScript: OK" && \
cd ../frontend && npx tsc --noEmit && echo "Frontend TypeScript: OK"
```
