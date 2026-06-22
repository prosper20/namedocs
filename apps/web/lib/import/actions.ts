'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/admin/guard';
import { parseSpreadsheet } from '@/lib/import/parse';
import { processNameRows, type ProcessedRow } from '@/lib/import/process';
import { commitNameRows } from '@/lib/import/commit';

export interface AnalyzeResult {
  error?: string;
  filename?: string;
  total?: number;
  counts?: { new: number; update: number; error: number };
  rows?: ProcessedRow[];
}

async function readFile(formData: FormData) {
  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) throw new Error('No file uploaded');
  const buffer = await file.arrayBuffer();
  return { filename: file.name, rows: parseSpreadsheet(buffer) };
}

export async function analyzeImport(_prev: AnalyzeResult, formData: FormData): Promise<AnalyzeResult> {
  await requireAdmin();
  try {
    const { filename, rows } = await readFile(formData);
    if (rows.length === 0) return { error: 'No rows found in file' };
    const processed = await processNameRows(rows);
    const counts = {
      new: processed.filter((r) => r.status === 'new').length,
      update: processed.filter((r) => r.status === 'update').length,
      error: processed.filter((r) => r.status === 'error').length,
    };
    return { filename, total: processed.length, counts, rows: processed.slice(0, 200) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Failed to read file' };
  }
}

export interface CommitState {
  error?: string;
  done?: boolean;
  inserted?: number;
  updated?: number;
  skipped?: number;
}

export async function commitImport(_prev: CommitState, formData: FormData): Promise<CommitState> {
  await requireAdmin();
  try {
    const { filename, rows } = await readFile(formData);
    if (rows.length === 0) return { error: 'No rows found in file' };
    const processed = await processNameRows(rows);
    const result = await commitNameRows(processed);

    await db.import.create({
      data: {
        filename,
        entityType: 'name',
        status: 'COMMITTED',
        totalRows: processed.length,
        inserted: result.inserted,
        updated: result.updated,
        skipped: result.skipped,
        report: result.report,
      },
    });

    revalidatePath('/admin/imports');
    revalidatePath('/names');
    return { done: true, inserted: result.inserted, updated: result.updated, skipped: result.skipped };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Import failed' };
  }
}
