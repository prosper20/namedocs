'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { auth } from '@/auth';

export type SaveState = { saved: boolean; error?: string; unauthenticated?: boolean };

export async function toggleSavedName(nameId: string, slug: string): Promise<SaveState> {
  const session = await auth();
  if (!session?.user) return { saved: false, unauthenticated: true };
  const userId = session.user.id;

  const existing = await db.savedName.findUnique({
    where: { userId_nameId: { userId, nameId } },
  });

  if (existing) {
    await db.savedName.delete({ where: { userId_nameId: { userId, nameId } } });
    revalidatePath('/saved');
    revalidatePath(`/names/${slug}`);
    return { saved: false };
  }

  await db.savedName.create({ data: { userId, nameId } });
  revalidatePath('/saved');
  revalidatePath(`/names/${slug}`);
  return { saved: true };
}

export async function isNameSaved(nameId: string): Promise<boolean> {
  const session = await auth();
  if (!session?.user) return false;
  const existing = await db.savedName.findUnique({
    where: { userId_nameId: { userId: session.user.id, nameId } },
  });
  return Boolean(existing);
}
