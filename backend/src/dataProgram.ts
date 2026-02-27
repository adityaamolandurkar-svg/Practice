/**
 * Maps to: data.cob — DataProgram
 *
 * COBOL:
 *   01 STORAGE-BALANCE  PIC 9(6)V99 VALUE 1000.00.
 *   IF OPERATION-TYPE = 'READ'  → MOVE STORAGE-BALANCE TO BALANCE
 *   IF OPERATION-TYPE = 'WRITE' → MOVE BALANCE TO STORAGE-BALANCE
 *
 * Equivalent: module-level variable with read/write accessors.
 * Rounding is applied at write time to mirror COBOL's fixed-decimal
 * PIC 9(6)V99 (6 integer digits, 2 decimal places).
 */

// COBOL: 01 STORAGE-BALANCE PIC 9(6)V99 VALUE 1000.00
let storageBalance: number = 1000.00;

/**
 * Maps to: IF OPERATION-TYPE = 'READ'
 *            MOVE STORAGE-BALANCE TO BALANCE
 */
export function readBalance(): number {
  return storageBalance;
}

/**
 * Maps to: IF OPERATION-TYPE = 'WRITE'
 *            MOVE BALANCE TO STORAGE-BALANCE
 *
 * Rounds to 2 decimal places to preserve PIC 9(6)V99 precision.
 */
export function writeBalance(balance: number): void {
  storageBalance = parseFloat(balance.toFixed(2));
}
