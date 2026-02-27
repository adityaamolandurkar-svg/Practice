/**
 * Maps to: main.cob — MainProgram
 *
 * COBOL menu dispatch:
 *   WHEN 1 → CALL 'Operations' USING 'TOTAL'   →  GET  /balance
 *   WHEN 2 → CALL 'Operations' USING 'CREDIT'  →  POST /credit
 *   WHEN 3 → CALL 'Operations' USING 'DEBIT'   →  POST /debit
 *   WHEN 4 → EXIT (handled by the client; server keeps running)
 *
 * The PERFORM UNTIL loop is replaced by the always-running HTTP server.
 * Each HTTP request is one "iteration" of the COBOL loop.
 */

import express, { Request, Response } from 'express';
import cors from 'cors';
import { getBalance, credit, debit } from './operations';

const app = express();
app.use(cors());
app.use(express.json());

// ─── Validation helper ────────────────────────────────────────────────────────
// COBOL: ACCEPT AMOUNT — the terminal had no type coercion, so we
// validate here before passing into the business logic layer.
function parseAmount(value: unknown): number | null {
  const num = Number(value);
  if (!isFinite(num) || num <= 0) return null;
  return parseFloat(num.toFixed(2));
}

// ─── GET /balance ─────────────────────────────────────────────────────────────
// Maps to: WHEN 1 → CALL 'Operations' USING 'TOTAL'
app.get('/balance', (_req: Request, res: Response) => {
  const result = getBalance();
  res.json({ balance: result.balance, message: result.message });
});

// ─── POST /credit ─────────────────────────────────────────────────────────────
// Maps to: WHEN 2 → CALL 'Operations' USING 'CREDIT'
app.post('/credit', (req: Request, res: Response) => {
  const amount = parseAmount(req.body?.amount);
  if (amount === null) {
    return res.status(400).json({ error: 'Invalid amount. Must be a positive number.' });
  }
  const result = credit(amount);
  res.json({ balance: result.balance, message: result.message });
});

// ─── POST /debit ──────────────────────────────────────────────────────────────
// Maps to: WHEN 3 → CALL 'Operations' USING 'DEBIT'
app.post('/debit', (req: Request, res: Response) => {
  const amount = parseAmount(req.body?.amount);
  if (amount === null) {
    return res.status(400).json({ error: 'Invalid amount. Must be a positive number.' });
  }
  const result = debit(amount);
  if (!result.success) {
    // COBOL: DISPLAY "Insufficient funds for this debit."
    // HTTP 422 Unprocessable Entity: request is valid but violates a business rule
    return res.status(422).json({ error: result.message, balance: result.balance });
  }
  res.json({ balance: result.balance, message: result.message });
});

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => {
  console.log(`Banking API server running on http://localhost:${PORT}`);
});
