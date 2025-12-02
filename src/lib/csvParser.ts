import Papa from 'papaparse';

export interface BorrowerCSVRow {
  name: string;
  phone: string;
  email: string;
  amountDue: string | number;
  daysOverdue: string | number;
  preferredChannel?: 'WHATSAPP' | 'SMS' | 'EMAIL';
  language?: string;
  riskScore?: string | number;
  lastPaymentDate?: string;
}

export interface ParseResult {
  data: BorrowerCSVRow[];
  errors: string[];
}

export function parseCSV(csvText: string): ParseResult {
  const parseResult = Papa.parse<BorrowerCSVRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  const errors: string[] = [];
  const validData: BorrowerCSVRow[] = [];

  parseResult.data.forEach((row, index) => {
    const rowNum = index + 2; // +2 because index starts at 0 and there's a header row

    // Validate required fields
    if (!row.name || !row.phone || !row.email || !row.amountDue || !row.daysOverdue) {
      errors.push(`Row ${rowNum}: Missing required fields`);
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(row.email)) {
      errors.push(`Row ${rowNum}: Invalid email format`);
      return;
    }

    // Validate numbers
    if (isNaN(Number(row.amountDue)) || Number(row.amountDue) < 0) {
      errors.push(`Row ${rowNum}: Invalid amountDue`);
      return;
    }

    if (isNaN(Number(row.daysOverdue)) || Number(row.daysOverdue) < 0) {
      errors.push(`Row ${rowNum}: Invalid daysOverdue`);
      return;
    }

    validData.push(row);
  });

  return { data: validData, errors };
}

export function transformCSVRowToBorrower(row: BorrowerCSVRow) {
  return {
    name: row.name.trim(),
    phone: row.phone.trim(),
    email: row.email.trim().toLowerCase(),
    amountDue: Number(row.amountDue),
    daysOverdue: Number(row.daysOverdue),
    preferredChannel: row.preferredChannel || 'WHATSAPP',
    language: row.language || 'en',
    riskScore: row.riskScore ? Number(row.riskScore) : 3,
    lastPaymentDate: row.lastPaymentDate ? new Date(row.lastPaymentDate) : undefined,
    status: 'NEW',
  };
}
