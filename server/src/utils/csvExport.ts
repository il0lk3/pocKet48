import { formatSatangToTHB } from './summaryCalculation';

export interface CsvTransactionRow {
  transactionDate: string;
  type: string;
  categoryName: string;
  amountSatang: bigint;
  note: string | null;
}

const FORMULA_TRIGGER_RE = /^[=+\-@\t\r]/;

/**
 * Neutralizes spreadsheet formula injection and applies RFC-4180 CSV quoting.
 */
export function escapeCsvField(value: string | null | undefined): string {
  const raw = value ?? '';
  const neutralized = FORMULA_TRIGGER_RE.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

/**
 * Serializes transaction rows into an RFC-4180, formula-injection-safe CSV string.
 */
export function formatTransactionsCsv(rows: CsvTransactionRow[]): string {
  const header = 'date,type,category,amount_thb,note';
  const lines = rows.map((row) =>
    [
      escapeCsvField(row.transactionDate),
      escapeCsvField(row.type),
      escapeCsvField(row.categoryName),
      formatSatangToTHB(row.amountSatang),
      escapeCsvField(row.note),
    ].join(',')
  );
  return `${[header, ...lines].join('\n')}\n`;
}
