import Image from 'next/image';
import { db } from '@/lib/db';
import { MediaUploader } from '@/components/admin/media-uploader';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const media = await db.media.findMany({ orderBy: { createdAt: 'desc' }, take: 60 });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Media</h1>
      <MediaUploader />
      <p className="mt-3 text-xs text-fd-muted-foreground">
        Uploads use Vercel Blob - set <code>BLOB_READ_WRITE_TOKEN</code> to enable. Copy a URL to embed in an article.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {media.map((m) => (
          <div key={m.id} className="overflow-hidden rounded-lg border">
            <div className="relative aspect-square bg-fd-muted">
              <Image src={m.url} alt={m.alt ?? ''} fill className="object-cover" sizes="200px" />
            </div>
            <input
              readOnly
              value={m.url}
              onClick={(e) => e.currentTarget.select()}
              className="w-full border-t bg-fd-background px-2 py-1 text-xs"
            />
          </div>
        ))}
      </div>
      {media.length === 0 && <p className="mt-6 text-fd-muted-foreground">No media uploaded yet.</p>}
    </div>
  );
}
