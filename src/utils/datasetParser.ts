import * as XLSX from 'xlsx';
import { DataDictionaryEntry, EmployeeRecord } from '../types/hr';

const REQUIRED_COLUMNS = [
  'Employee_ID',
  'Department',
  'Job_Level',
  'Location',
  'Attrition',
];

function toNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.replace(/[₹,\s]/g, '').trim();
    if (!cleaned) return fallback;
    const parsed = Number(cleaned);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return fallback;
}

function toYesNo(val: unknown): 'Yes' | 'No' {
  const s = String(val ?? '').trim().toLowerCase();
  if (s === 'yes' || s === 'y' || s === 'true' || s === '1' || s === 'left' || s === 'exited') {
    return 'Yes';
  }
  return 'No';
}

function normalizeExitType(val: unknown): string {
  const s = String(val ?? '').trim();
  if (!s) return '';
  const lower = s.toLowerCase();
  if (lower.includes('involuntary')) return 'Involuntary';
  if (lower.includes('voluntary')) return 'Voluntary';
  return s;
}

function parseExcelOrStringDate(val: unknown): string {
  if (val === null || val === undefined || val === '') return '';

  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, '0');
    const day = String(val.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  if (typeof val === 'number' && val > 20000 && val < 80000) {
    const parsed = XLSX.SSF.parse_date_code(val);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
    }
  }

  const str = String(val).trim();
  if (!str) return '';

  // ISO YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }

  // DD-MM-YYYY or MM/DD/YYYY
  const slashMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (slashMatch) {
    const p1 = Number(slashMatch[1]);
    const p2 = Number(slashMatch[2]);
    const year = slashMatch[3];
    // If second segment > 12, it must be MM/DD/YYYY
    if (p2 > 12 && p1 <= 12) {
      return `${year}-${String(p1).padStart(2, '0')}-${String(p2).padStart(2, '0')}`;
    }
    // Otherwise treat as DD-MM-YYYY
    return `${year}-${String(p2).padStart(2, '0')}-${String(p1).padStart(2, '0')}`;
  }

  const d = new Date(str);
  if (!Number.isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  return str;
}

function normalizeRowKeys(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    const cleanKey = k.trim().replace(/\s+/g, '_');
    out[cleanKey] = v;
  }
  return out;
}

export interface ParsedDatasetResult {
  records: EmployeeRecord[];
  dictionary?: DataDictionaryEntry[];
  notes?: string[];
  sheetUsed: string;
}

function parseWorkbookBuffer(buffer: ArrayBuffer, fileName: string): ParsedDatasetResult {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  if (!['xlsx', 'xls', 'csv'].includes(ext)) {
    throw new Error('Unsupported file format. Please upload an Excel (.xlsx / .xls) or CSV (.csv) file.');
  }

  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });

  if (!workbook.SheetNames.length) {
    throw new Error('The uploaded workbook does not contain any readable sheets.');
  }

  const targetSheetName =
    workbook.SheetNames.find((n) => n.trim().toLowerCase() === 'employee_data') ?? workbook.SheetNames[0];

  const sheet = workbook.Sheets[targetSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });

  if (!rawRows.length) {
    throw new Error(`Sheet "${targetSheetName}" contains zero data rows.`);
  }

  const firstNormalized = normalizeRowKeys(rawRows[0]);
  const presentColumns = Object.keys(firstNormalized);
  const missingCols = REQUIRED_COLUMNS.filter(
    (req) => !presentColumns.some((col) => col.toLowerCase() === req.toLowerCase())
  );

  if (missingCols.length > 0) {
    throw new Error(
      `Missing required column(s): ${missingCols.join(', ')}. Ensure the file contains the Employee_Data schema.`
    );
  }

  const getField = (row: Record<string, unknown>, name: string): unknown => {
    if (name in row) return row[name];
    const match = Object.keys(row).find((k) => k.toLowerCase() === name.toLowerCase());
    return match ? row[match] : '';
  };

  const records: EmployeeRecord[] = [];
  for (const raw of rawRows) {
    const row = normalizeRowKeys(raw);
    const empId = String(getField(row, 'Employee_ID') ?? '').trim();
    const dept = String(getField(row, 'Department') ?? '').trim();

    // Skip blank trailing rows safely without inventing IDs
    if (!empId && !dept) continue;
    if (!empId) continue;

    const attr = toYesNo(getField(row, 'Attrition'));
    const rawExitDate = parseExcelOrStringDate(getField(row, 'Exit_Date'));
    const rawExitType = normalizeExitType(getField(row, 'Exit_Type'));
    const rawExitReason = String(getField(row, 'Exit_Reason') ?? '').trim();

    records.push({
      Employee_ID: empId,
      Department: dept || 'Unassigned',
      Job_Level: String(getField(row, 'Job_Level') || 'Unspecified').trim(),
      Location: String(getField(row, 'Location') || 'Unspecified').trim(),
      Gender: String(getField(row, 'Gender') || 'Unspecified').trim(),
      Age: Math.round(toNumber(getField(row, 'Age'), 0)),
      Tenure_Years: Number(toNumber(getField(row, 'Tenure_Years'), 0).toFixed(2)),
      Annual_CTC_Lakh: Number(toNumber(getField(row, 'Annual_CTC_Lakh'), 0).toFixed(2)),
      Work_Mode: String(getField(row, 'Work_Mode') || 'Unspecified').trim(),
      Commute_Minutes: Math.round(toNumber(getField(row, 'Commute_Minutes'), 0)),
      Overtime: toYesNo(getField(row, 'Overtime')),
      Job_Satisfaction: Math.round(toNumber(getField(row, 'Job_Satisfaction'), 0)),
      Work_Life_Balance: Math.round(toNumber(getField(row, 'Work_Life_Balance'), 0)),
      Manager_Rating: Math.round(toNumber(getField(row, 'Manager_Rating'), 0)),
      Performance_Rating: Math.round(toNumber(getField(row, 'Performance_Rating'), 0)),
      Years_Since_Promotion: Math.round(toNumber(getField(row, 'Years_Since_Promotion'), 0)),
      Training_Hours: Math.round(toNumber(getField(row, 'Training_Hours'), 0)),
      Attrition: attr,
      Exit_Date: attr === 'Yes' ? rawExitDate : '',
      Exit_Type: attr === 'Yes' ? rawExitType : '',
      Exit_Reason: attr === 'Yes' ? rawExitReason : '',
    });
  }

  if (!records.length) {
    throw new Error('No valid employee records could be parsed from the uploaded file.');
  }

  // Parse Data_Dictionary if present
  let dictionary: DataDictionaryEntry[] | undefined;
  const dictSheetName = workbook.SheetNames.find((n) => n.trim().toLowerCase() === 'data_dictionary');
  if (dictSheetName) {
    const dictRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[dictSheetName], { defval: '' });
    if (dictRows.length) {
      dictionary = dictRows
        .map((d) => {
          const vals = Object.values(d).map((x) => String(x ?? '').trim());
          return {
            column: String(d.Column_Name ?? d.Column ?? d.Variable ?? d.Field ?? vals[0] ?? ''),
            type: String(d.Data_Type ?? d.Type ?? vals[1] ?? 'Text'),
            description: String(d.Description ?? d.Meaning ?? vals[2] ?? ''),
            allowedValues: String(d.Allowed_Values ?? d.Values ?? vals[3] ?? '—'),
          };
        })
        .filter((d) => d.column);
    }
  }

  // Parse Notes if present
  let notes: string[] | undefined;
  const notesSheetName = workbook.SheetNames.find((n) => n.trim().toLowerCase() === 'notes');
  if (notesSheetName) {
    const notesRows = XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[notesSheetName], {
      header: 1,
      defval: '',
    });
    const extracted = notesRows
      .map((row) =>
        Array.isArray(row)
          ? row.map((c) => String(c ?? '').trim()).filter(Boolean).join(' — ')
          : ''
      )
      .filter(Boolean);
    if (extracted.length) notes = extracted;
  }

  return {
    records,
    dictionary,
    notes,
    sheetUsed: targetSheetName,
  };
}

export async function parseUploadedFile(file: File): Promise<ParsedDatasetResult> {
  const buffer = await file.arrayBuffer();
  return parseWorkbookBuffer(buffer, file.name);
}

export function parseWorkbookArrayBuffer(buffer: ArrayBuffer, fileName: string): ParsedDatasetResult {
  return parseWorkbookBuffer(buffer, fileName);
}
