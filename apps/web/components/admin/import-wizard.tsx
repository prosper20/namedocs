'use client';

import { useActionState, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { analyzeImport, commitImport, type AnalyzeResult, type CommitState } from '@/lib/import/actions';
import { buttonVariants } from '@/components/ui/button';
import { DownloadIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

const statusColor: Record<string, string> = {
  new: 'text-fd-success',
  update: 'text-fd-warning',
  error: 'text-fd-destructive',
};

// Every column the importer understands. Header casing is normalised on parse,
// so these match `lib/import/process.ts` exactly.
const TEMPLATE_COLUMNS = [
  'name',
  'slug',
  'meaning',
  'origin',
  'pronunciation',
  'ipa',
  'gender',
  'language',
  'country',
  'categories',
  'meaningCategories',
] as const;

// Sample rows that import with zero errors on any database: `name` is present,
// genders are valid enums, categories are created on the fly, and language/country
// are left blank (they require slugs that already exist — fill them in yourself).
const TEMPLATE_ROWS: string[][] = [
  ['Amara', '', 'grace and mercy', 'Igbo', 'ah-MAH-rah', 'aˈmara', 'FEMALE', '', '', 'Traditional Names', 'Names Meaning Grace'],
  ['Zaire', '', 'from the great river', 'African', 'zah-EER', '', 'MALE|UNISEX', '', '', 'Modern Names|Place Names', ''],
  ['Sora', '', 'sky', 'Japanese', 'SOH-rah', '', 'UNISEX', '', '', 'Nature Names', 'Names Meaning Sky'],
];

function toCsv(rows: string[][]): string {
  const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return rows.map((r) => r.map(esc).join(',')).join('\r\n') + '\r\n';
}

function downloadSampleCsv() {
  const csv = toCsv([[...TEMPLATE_COLUMNS], ...TEMPLATE_ROWS]);
  // Prepend a BOM so Excel reads UTF-8 (IPA characters) correctly.
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'namedocs-import-template.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ImportWizard() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [analysis, formAction, analyzing] = useActionState<AnalyzeResult, FormData>(analyzeImport, {});
  const [commit, setCommit] = useState<CommitState>({});
  const [committing, setCommitting] = useState(false);

  async function onCommit() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setCommitting(true);
    const fd = new FormData();
    fd.set('file', file);
    const res = await commitImport({}, fd);
    setCommit(res);
    setCommitting(false);
    if (res.done) router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <form action={formAction} className="flex flex-col gap-3 rounded-xl border bg-fd-card p-5">
        <p className="text-sm text-fd-muted-foreground">
          Upload a CSV or XLSX of names. Columns: <code>name</code> (required), <code>slug</code>,{' '}
          <code>meaning</code>, <code>origin</code>, <code>pronunciation</code>, <code>ipa</code>,{' '}
          <code>gender</code>, <code>language</code> (slug), <code>country</code> (slug),{' '}
          <code>categories</code>, <code>meaningCategories</code> (pipe or comma separated).
        </p>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={downloadSampleCsv}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1.5 self-start')}
          >
            <DownloadIcon className="size-4" /> Download sample template
          </button>
          <p className="text-xs text-fd-muted-foreground">
            The template includes every column and imports cleanly as-is. Leave{' '}
            <code>language</code>/<code>country</code> blank or use existing slugs (e.g.{' '}
            <code>yoruba</code>, <code>nigeria</code>).
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          name="file"
          accept=".csv,.xlsx,.xls"
          required
          className="text-sm"
        />
        <button type="submit" disabled={analyzing} className={cn(buttonVariants({ variant: 'default' }), 'self-start')}>
          {analyzing ? 'Analyzing…' : 'Preview import'}
        </button>
      </form>

      {analysis.error && <p className="text-sm text-fd-destructive">{analysis.error}</p>}

      {analysis.rows && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-4 text-sm">
            <span>Total: <strong>{analysis.total}</strong></span>
            <span className="text-fd-success">New: {analysis.counts?.new}</span>
            <span className="text-fd-warning">Update: {analysis.counts?.update}</span>
            <span className="text-fd-destructive">Errors: {analysis.counts?.error}</span>
          </div>

          <div className="max-h-96 overflow-auto rounded-lg border">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 bg-fd-card">
                <tr className="border-b text-left text-fd-muted-foreground">
                  <th className="p-2">#</th>
                  <th className="p-2">Name</th>
                  <th className="p-2">Slug</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Message</th>
                </tr>
              </thead>
              <tbody>
                {analysis.rows.map((r) => (
                  <tr key={r.index} className="border-b">
                    <td className="p-2 text-fd-muted-foreground">{r.index}</td>
                    <td className="p-2">{r.name}</td>
                    <td className="p-2 text-fd-muted-foreground">{r.slug}</td>
                    <td className={cn('p-2 font-medium', statusColor[r.status])}>{r.status}</td>
                    <td className="p-2 text-fd-muted-foreground">{r.message ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(analysis.total ?? 0) > (analysis.rows.length ?? 0) && (
            <p className="text-xs text-fd-muted-foreground">
              Showing first {analysis.rows.length} of {analysis.total} rows.
            </p>
          )}

          {!commit.done ? (
            <button
              onClick={onCommit}
              disabled={committing || (analysis.counts?.new ?? 0) + (analysis.counts?.update ?? 0) === 0}
              className={cn(buttonVariants({ variant: 'default' }), 'self-start')}
            >
              {committing ? 'Importing…' : `Commit ${(analysis.counts?.new ?? 0) + (analysis.counts?.update ?? 0)} rows`}
            </button>
          ) : (
            <p className="text-sm text-fd-success">
              Imported: {commit.inserted} new, {commit.updated} updated, {commit.skipped} skipped.
            </p>
          )}
          {commit.error && <p className="text-sm text-fd-destructive">{commit.error}</p>}
        </div>
      )}
    </div>
  );
}
