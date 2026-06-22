import { db } from '@/lib/db';
import { ImportWizard } from '@/components/admin/import-wizard';

export const dynamic = 'force-dynamic';

export default async function AdminImportsPage() {
  const history = await db.import.findMany({ orderBy: { createdAt: 'desc' }, take: 20 });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Import names</h1>
      <ImportWizard />

      <h2 className="mt-10 mb-3 text-lg font-semibold">Recent imports</h2>
      {history.length === 0 ? (
        <p className="text-fd-muted-foreground">No imports yet.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b text-left text-fd-muted-foreground">
              <th className="py-2">File</th>
              <th className="py-2">Total</th>
              <th className="py-2">New</th>
              <th className="py-2">Updated</th>
              <th className="py-2">Skipped</th>
              <th className="py-2">When</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.id} className="border-b">
                <td className="py-2 font-medium">{h.filename}</td>
                <td className="py-2">{h.totalRows}</td>
                <td className="py-2 text-fd-success">{h.inserted}</td>
                <td className="py-2 text-fd-warning">{h.updated}</td>
                <td className="py-2 text-fd-destructive">{h.skipped}</td>
                <td className="py-2 text-fd-muted-foreground">{h.createdAt.toISOString().slice(0, 16).replace('T', ' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
