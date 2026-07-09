'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { PlusIcon, XIcon } from 'lucide-react';
import { toast } from 'sonner';
import { submitLanguage, type SubmitLanguageState } from '@/lib/actions/submit-language';
import type { Option } from '@/lib/admin/options';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const inputCls = 'rounded-md border bg-fd-background px-3 py-2 text-sm';

type Created = { id: string; name: string };

/** Shared language form used by the inline dialog and the standalone page. */
export function LanguageForm({
  families,
  countries,
  onCreated,
  onCancel,
}: {
  families: Option[];
  countries: Option[];
  onCreated?: (lang: Created) => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<SubmitLanguageState, FormData>(submitLanguage, {});
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (state.unauthenticated) {
      toast.error('Please log in to add a language');
      router.push('/login?next=/names/new');
      return;
    }
    if (state.error) {
      toast.error(state.error);
      return;
    }
    if (state.ok && state.languageId && state.languageName) {
      toast.success(state.existed ? 'Language already existed - selected it' : 'Language added');
      if (onCreated) onCreated({ id: state.languageId, name: state.languageName });
      else router.push('/languages');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const shown = filter
    ? countries.filter((c) => c.name.toLowerCase().includes(filter.toLowerCase()))
    : countries;

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Language name *</span>
        <input name="name" required autoFocus placeholder="e.g. Efik" className={inputCls} />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Description *</span>
        <textarea name="description" required rows={2} placeholder="A short description of the language" className={inputCls} />
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Language family</span>
          <select name="familyId" defaultValue="" className={inputCls}>
            <option value="">- select -</option>
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">…or add a new family</span>
          <input name="newFamilyName" placeholder="e.g. Cross River" className={inputCls} />
        </label>
      </div>

      <div className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Countries where it’s spoken *</span>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter countries…"
          className={inputCls}
        />
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-md border p-2">
          {shown.length === 0 && <span className="text-xs text-fd-muted-foreground">No matches</span>}
          {shown.map((c) => (
            <label key={c.id} className="flex items-center gap-1.5">
              <input type="checkbox" name="countryIds" value={c.id} />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs text-fd-muted-foreground">
        <input type="checkbox" name="anonymous" /> Add anonymously
      </label>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}>
            Cancel
          </button>
        )}
        <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}>
          {pending ? 'Adding…' : 'Add language'}
        </button>
      </div>
    </form>
  );
}

/**
 * "+ Add a language" affordance for the add-name form. Renders in a portal
 * (Radix Dialog) so its inner <form> is not nested inside the parent name
 * form. On success it hands the new language back so the caller can select it.
 */
export function AddLanguageInline({
  families,
  countries,
  onCreated,
}: {
  families: Option[];
  countries: Option[];
  onCreated: (lang: Created) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="mt-1 inline-flex items-center gap-1 text-xs text-fd-primary hover:underline">
        <PlusIcon className="size-3.5" /> Can’t find the language? Add it
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-fd-popover p-5 shadow-lg">
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="text-base font-semibold">Add a language</Dialog.Title>
            <Dialog.Close className="text-fd-muted-foreground hover:text-fd-foreground" aria-label="Close">
              <XIcon className="size-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mb-3 text-xs text-fd-muted-foreground">
            It becomes available immediately once added.
          </Dialog.Description>
          <LanguageForm
            families={families}
            countries={countries}
            onCancel={() => setOpen(false)}
            onCreated={(lang) => {
              onCreated(lang);
              setOpen(false);
            }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
