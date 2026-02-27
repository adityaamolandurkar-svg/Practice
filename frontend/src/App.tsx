/**
 * Maps to: main.cob — MainProgram (UI layer)
 *
 * COBOL menu:
 *   1. View Balance   →  GET  /balance
 *   2. Credit Account →  POST /credit
 *   3. Debit Account  →  POST /debit
 *   4. Exit           →  (browser tab close — not a button)
 *
 * The PERFORM UNTIL loop maps to React's event-driven render cycle.
 * Each button click = one "loop iteration" in the original COBOL program.
 */

import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:3001';

// ─── Types ────────────────────────────────────────────────────────────────────
interface ApiResponse {
  balance?: number;
  message?: string;
  error?: string;
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    padding: '1rem',
    boxSizing: 'border-box',
    margin: 0,
  },
  card: {
    background: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 25px 60px rgba(0, 0, 0, 0.4)',
    width: '100%',
    maxWidth: '420px',
    overflow: 'hidden',
  },
  header: {
    background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
    padding: '2rem',
    color: '#ffffff',
    textAlign: 'center' as const,
  },
  headerTitle: {
    margin: '0 0 0.25rem 0',
    fontSize: '1.1rem',
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
  },
  headerSubtitle: {
    margin: 0,
    fontSize: '0.75rem',
    opacity: 0.65,
    letterSpacing: '0.03em',
  },
  balanceBox: {
    background: 'rgba(255, 255, 255, 0.12)',
    borderRadius: '12px',
    padding: '1.1rem 1.25rem',
    marginTop: '1.5rem',
    border: '1px solid rgba(255, 255, 255, 0.18)',
  },
  balanceLabel: {
    margin: '0 0 0.3rem 0',
    fontSize: '0.7rem',
    letterSpacing: '0.12em',
    textTransform: 'uppercase' as const,
    opacity: 0.75,
    fontWeight: 600,
  },
  balanceAmount: {
    margin: 0,
    fontSize: '2.4rem',
    fontWeight: 800,
    letterSpacing: '-0.03em',
    lineHeight: 1,
  },
  body: {
    padding: '1.75rem',
  },
  inputGroup: {
    marginBottom: '1.4rem',
  },
  label: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#64748b',
    marginBottom: '0.45rem',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.07em',
  },
  input: {
    width: '100%',
    padding: '0.75rem 1rem',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '1rem',
    color: '#1e293b',
    outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.15s',
    background: '#f8fafc',
  },
  buttonStack: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.65rem',
  },
  btnBase: {
    padding: '0.8rem 1rem',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: '0.85rem',
    letterSpacing: '0.05em',
    textTransform: 'uppercase' as const,
    transition: 'filter 0.15s, transform 0.1s',
    lineHeight: 1,
  },
  btnRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.65rem',
  },
  feedbackBox: {
    marginTop: '1.1rem',
    padding: '0.85rem 1rem',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: 500,
    lineHeight: 1.5,
  },
  divider: {
    height: '1px',
    background: '#f1f5f9',
    margin: '0 0 1.4rem 0',
  },
};

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [balance, setBalance] = useState<number | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const clearFeedback = () => {
    setMessage('');
    setError('');
  };

  // ── View Balance ──────────────────────────────────────────────────────────
  // Maps to: WHEN 1 → CALL 'Operations' USING 'TOTAL'
  const viewBalance = async () => {
    setLoading(true);
    clearFeedback();
    try {
      const res = await fetch(`${API_BASE}/balance`);
      const data: ApiResponse = await res.json();
      if (data.balance !== undefined) setBalance(data.balance);
      if (data.message) setMessage(data.message);
    } catch {
      setError('Unable to reach the banking server.');
    } finally {
      setLoading(false);
    }
  };

  // ── Credit Account ────────────────────────────────────────────────────────
  // Maps to: WHEN 2 → CALL 'Operations' USING 'CREDIT'
  const creditAccount = async () => {
    // Maps to: ACCEPT AMOUNT (with validation)
    const amt = parseFloat(parseFloat(amount).toFixed(2));
    if (isNaN(amt) || amt <= 0) {
      setError('Enter a valid positive amount.');
      return;
    }
    setLoading(true);
    clearFeedback();
    try {
      const res = await fetch(`${API_BASE}/credit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amt }),
      });
      const data: ApiResponse = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Credit failed.');
        return;
      }
      if (data.balance !== undefined) setBalance(data.balance);
      if (data.message) setMessage(data.message);
      setAmount('');
    } catch {
      setError('Unable to reach the banking server.');
    } finally {
      setLoading(false);
    }
  };

  // ── Debit Account ─────────────────────────────────────────────────────────
  // Maps to: WHEN 3 → CALL 'Operations' USING 'DEBIT'
  const debitAccount = async () => {
    // Maps to: ACCEPT AMOUNT (with validation)
    const amt = parseFloat(parseFloat(amount).toFixed(2));
    if (isNaN(amt) || amt <= 0) {
      setError('Enter a valid positive amount.');
      return;
    }
    setLoading(true);
    clearFeedback();
    try {
      const res = await fetch(`${API_BASE}/debit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amt }),
      });
      const data: ApiResponse = await res.json();
      if (data.balance !== undefined) setBalance(data.balance);
      if (!res.ok) {
        // Maps to: DISPLAY "Insufficient funds for this debit."
        setError(data.error ?? 'Debit failed.');
        return;
      }
      if (data.message) setMessage(data.message);
      setAmount('');
    } catch {
      setError('Unable to reach the banking server.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch balance on mount — mirrors COBOL initial STORAGE-BALANCE state
  useEffect(() => {
    viewBalance();
  }, []);

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        {/* ── Header: balance display ── */}
        <div style={styles.header}>
          <p style={styles.headerTitle}>Account Management System</p>
          <p style={styles.headerSubtitle}>Migrated from COBOL &nbsp;·&nbsp; In-Memory Session</p>
          <div style={styles.balanceBox}>
            <p style={styles.balanceLabel}>Current Balance</p>
            {/* Maps to: DISPLAY "Current balance: " FINAL-BALANCE */}
            <p style={styles.balanceAmount}>
              {balance === null
                ? loading ? '…' : '—'
                : `$${balance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </p>
          </div>
        </div>

        {/* ── Body: controls ── */}
        <div style={styles.body}>

          {/* Amount input — maps to: ACCEPT AMOUNT */}
          <div style={styles.inputGroup}>
            <label style={styles.label} htmlFor="amount-input">Amount</label>
            <input
              id="amount-input"
              style={styles.input}
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={loading}
              aria-label="Transaction amount"
            />
          </div>

          <div style={styles.divider} />

          {/* Buttons — map to COBOL menu EVALUATE choices */}
          <div style={styles.buttonStack}>

            {/* WHEN 1 → CALL 'Operations' USING 'TOTAL' */}
            <button
              style={{ ...styles.btnBase, background: '#2563eb', color: '#fff' }}
              onClick={viewBalance}
              disabled={loading}
              aria-label="View current balance"
            >
              {loading ? 'Loading…' : '1. View Balance'}
            </button>

            <div style={styles.btnRow}>
              {/* WHEN 2 → CALL 'Operations' USING 'CREDIT' */}
              <button
                style={{ ...styles.btnBase, background: '#16a34a', color: '#fff' }}
                onClick={creditAccount}
                disabled={loading}
                aria-label="Credit account"
              >
                2. Credit
              </button>

              {/* WHEN 3 → CALL 'Operations' USING 'DEBIT' */}
              <button
                style={{ ...styles.btnBase, background: '#dc2626', color: '#fff' }}
                onClick={debitAccount}
                disabled={loading}
                aria-label="Debit account"
              >
                3. Debit
              </button>
            </div>
          </div>

          {/* Feedback — maps to COBOL: DISPLAY "..." */}
          {message && (
            <div
              style={{
                ...styles.feedbackBox,
                background: '#f0fdf4',
                color: '#166534',
                border: '1px solid #bbf7d0',
              }}
              role="status"
            >
              {message}
            </div>
          )}
          {error && (
            <div
              style={{
                ...styles.feedbackBox,
                background: '#fef2f2',
                color: '#991b1b',
                border: '1px solid #fecaca',
              }}
              role="alert"
            >
              {error}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
