import * as XLSX from 'xlsx';

export type RawRow = Record<string, string>;

/** Parse a CSV/XLSX buffer into row objects keyed by normalized (lowercased) headers. */
export function parseSpreadsheet(buffer: ArrayBuffer): RawRow[] {
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  if (!sheet) return [];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  return rows.map((r) => {
    const out: RawRow = {};
    for (const [k, v] of Object.entries(r)) {
      out[k.trim().toLowerCase()] = String(v ?? '').trim();
    }
    return out;
  });
}
