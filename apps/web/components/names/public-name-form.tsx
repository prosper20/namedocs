'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { submitName, type SubmitNameState } from '@/lib/actions/submit-name';
import { urlFor } from '@/lib/links';
import type { Option } from '@/lib/admin/options';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { AddLanguageInline } from './add-language-inline';

const inputCls = 'rounded-md border bg-fd-background px-3 py-2 text-sm';

export function PublicNameForm({
  languages: initialLanguages,
  countries,
  families,
}: {
  languages: Option[];
  countries: Option[];
  families: Option[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<SubmitNameState, FormData>(submitName, {});
  const [languages, setLanguages] = useState(initialLanguages);
  const [languageId, setLanguageId] = useState('');

  useEffect(() => {
    if (state.unauthenticated) {
      toast.error('Please log in to add a name');
      router.push('/login?next=/names/new');
      return;
    }
    if (state.duplicateSlug) {
      toast.error('Name already exists - taking you there');
      router.push(urlFor('name', state.duplicateSlug));
      return;
    }
    if (state.error) {
      toast.error(state.error);
      return;
    }
    if (state.ok && state.createdSlug) {
      toast.success('Name added - thank you for contributing!');
      router.push(urlFor('name', state.createdSlug));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-4">
      <Field label="Name" required>
        <input name="name" required autoFocus placeholder="e.g. Chidinma" className={inputCls} />
      </Field>

      <Field label="Meaning">
        <textarea name="meaning" rows={2} placeholder="What does it mean?" className={inputCls} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1 text-sm">
          <span className="font-medium">Language</span>
          <select
            name="languageId"
            value={languageId}
            onChange={(e) => setLanguageId(e.target.value)}
            className={inputCls}
          >
            <option value="">- select -</option>
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <AddLanguageInline
            countries={countries}
            families={families}
            onCreated={(lang) => {
              setLanguages((prev) =>
                prev.some((p) => p.id === lang.id)
                  ? prev
                  : [...prev, lang].sort((a, b) => a.name.localeCompare(b.name)),
              );
              setLanguageId(lang.id);
            }}
          />
        </div>

        <Field label="Country">
          <select name="countryId" defaultValue="" className={inputCls}>
            <option value="">- select -</option>
            {countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Origin">
          <input name="origin" placeholder="e.g. Igbo" className={inputCls} />
        </Field>
        <Field label="Pronunciation">
          <input name="pronunciation" placeholder="e.g. chee-DEEN-mah" className={inputCls} />
        </Field>
      </div>

      <Field label="Gender">
        <div className="flex gap-4 text-sm">
          {['MALE', 'FEMALE', 'UNISEX'].map((g) => (
            <label key={g} className="flex items-center gap-1.5">
              <input type="checkbox" name="genders" value={g} />
              {g.charAt(0) + g.slice(1).toLowerCase()}
            </label>
          ))}
        </div>
      </Field>

      <label className="flex items-center gap-2 text-sm text-fd-muted-foreground">
        <input type="checkbox" name="anonymous" />
        Add anonymously (hide my name as the contributor)
      </label>

      {state.error && <p className="text-sm text-fd-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: 'default' }))}>
          {pending ? 'Adding…' : 'Add name'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/names')}
          className={cn(buttonVariants({ variant: 'outline' }))}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">
        {label}
        {required && <span className="text-fd-destructive"> *</span>}
      </span>
      {children}
    </label>
  );
}
