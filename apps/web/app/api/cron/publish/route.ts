import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';

// Flips SCHEDULED articles whose time has come to PUBLISHED. Triggered by Vercel Cron.
export async function GET(request: Request) {
  const auth = request.headers.get('authorization');
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const due = await db.article.findMany({
    where: { status: 'SCHEDULED', scheduledFor: { lte: new Date() } },
    select: { id: true, slug: true },
  });

  for (const a of due) {
    await db.article.update({
      where: { id: a.id },
      data: { status: 'PUBLISHED', publishedAt: new Date(), scheduledFor: null },
    });
    revalidatePath(`/articles/${a.slug}`);
  }
  revalidatePath('/articles');

  return NextResponse.json({ published: due.length });
}
