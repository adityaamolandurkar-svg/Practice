/**
 * Maps to: operations.cob — Operations
 *
 * COBOL flow per operation:
 *   TOTAL  → CALL DataProgram READ → DISPLAY balance
 *   CREDIT → ACCEPT amount → CALL DataProgram READ → ADD → CALL DataProgram WRITE
 *   DEBIT  → ACCEPT amount → CALL DataProgram READ → IF balance >= amount:
 *              SUBTRACT → CALL DataProgram WRITE
 *            ELSE: DISPLAY "Insufficient funds"
 */

import { readBalance, writeBalance } from './dataProgram';

export interface OperationResult {
  success: boolean;
  balance: number;
  message: string;
}

/**
 * Maps to: OPERATION-TYPE = 'TOTAL'
 * COBOL: CALL 'DataProgram' USING 'READ' FINAL-BALANCE
 *        DISPLAY "Current balance: " FINAL-BALANCE
 */
export function getBalance(): OperationResult {
  const balance = readBalance();
  return {
    success: true,
    balance,
    message: `Current balance: ${balance.toFixed(2)}`,
  };
}

/**
 * Maps to: OPERATION-TYPE = 'CREDIT'
 * COBOL:
 *   CALL 'DataProgram' USING 'READ' FINAL-BALANCE
 *   ADD AMOUNT TO FINAL-BALANCE
 *   CALL 'DataProgram' USING 'WRITE' FINAL-BALANCE
 *   DISPLAY "Amount credited. New balance: " FINAL-BALANCE
 */
export function credit(amount: number): OperationResult {
  // CALL 'DataProgram' USING 'READ' FINAL-BALANCE
  const balance = readBalance();

  // ADD AMOUNT TO FINAL-BALANCE
  const newBalance = parseFloat((balance + amount).toFixed(2));

  // CALL 'DataProgram' USING 'WRITE' FINAL-BALANCE
  writeBalance(newBalance);

  return {
    success: true,
    balance: newBalance,
    message: `Amount credited. New balance: ${newBalance.toFixed(2)}`,
  };
}

/**
 * Maps to: OPERATION-TYPE = 'DEBIT'
 * COBOL:
 *   CALL 'DataProgram' USING 'READ' FINAL-BALANCE
 *   IF FINAL-BALANCE >= AMOUNT
 *     SUBTRACT AMOUNT FROM FINAL-BALANCE
 *     CALL 'DataProgram' USING 'WRITE' FINAL-BALANCE
 *     DISPLAY "Amount debited. New balance: " FINAL-BALANCE
 *   ELSE
 *     DISPLAY "Insufficient funds for this debit."
 *   END-IF
 */
export function debit(amount: number): OperationResult {
  // CALL 'DataProgram' USING 'READ' FINAL-BALANCE
  const balance = readBalance();

  // IF FINAL-BALANCE >= AMOUNT
  if (balance >= amount) {
    // SUBTRACT AMOUNT FROM FINAL-BALANCE
    const newBalance = parseFloat((balance - amount).toFixed(2));

    // CALL 'DataProgram' USING 'WRITE' FINAL-BALANCE
    writeBalance(newBalance);

    return {
      success: true,
      balance: newBalance,
      message: `Amount debited. New balance: ${newBalance.toFixed(2)}`,
    };
  } else {
    // DISPLAY "Insufficient funds for this debit."
    // Balance is NOT modified — mirrors the COBOL ELSE branch exactly
    return {
      success: false,
      balance,
      message: 'Insufficient funds for this debit.',
    };
  }
}
