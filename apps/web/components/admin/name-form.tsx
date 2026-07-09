'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { NameActionState } from '@/lib/admin/name-actions';
import type { Option } from '@/lib/admin/options';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type Action = (prev: NameActionState, formData: FormData) => Promise<NameActionState>;

export interface NameInitial {
  name?: string;
  slug?: string;
  meaning?: string | null;
  origin?: string | null;
  pronunciation?: string | null;
  ipa?: string | null;
  history?: string | null;
  usage?: string | null;
  seoTitle?: string | null;
  metaDescription?: string | null;
  genders?: string[];
  languageId?: string | null;
  countryId?: string | null;
  meaningCategoryIds?: string[];
  categoryIds?: string[];
  religionIds?: string[];
}

const inputCls = 'rounded-md border bg-fd-background px-3 py-2 text-sm';

export function NameForm({
  action,
  options,
  initial,
  isEdit,
}: {
  action: Action;
  options: {
    languages: Option[];
    countries: Option[];
    meaningCategories: Option[];
    categories: Option[];
    religions: Option[];
  };
  initial?: NameInitial;
  isEdit?: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, {});
  const [addAnother, setAddAnother] = useState(false);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (!state.ok) return;
    if (addAnother) {
      setFormKey((k) => k + 1); // remount blank form
    } else {
      router.push('/admin/names');
      router.refresh();
    }
  }, [state.ok, state.createdSlug, addAnother, router]);

  return (
    <form key={formKey} action={formAction} className="flex max-w-3xl flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" required>
          <input name="name" required defaultValue={initial?.name ?? ''} className={inputCls} autoFocus />
        </Field>
        <Field label="Slug">
          <input name="slug" defaultValue={initial?.slug ?? ''} placeholder="auto from name" className={inputCls} />
        </Field>
      </div>

      <Field label="Meaning">
        <textarea name="meaning" rows={2} defaultValue={initial?.meaning ?? ''} className={inputCls} />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Origin">
          <input name="origin" defaultValue={initial?.origin ?? ''} className={inputCls} />
        </Field>
        <Field label="Pronunciation">
          <input name="pronunciation" defaultValue={initial?.pronunciation ?? ''} className={inputCls} />
        </Field>
        <Field label="IPA">
          <input name="ipa" defaultValue={initial?.ipa ?? ''} className={inputCls} />
        </Field>
      </div>

      <Field label="Gender">
        <div className="flex gap-4 text-sm">
          {['MALE', 'FEMALE', 'UNISEX'].map((g) => (
            <label key={g} className="flex items-center gap-1.5">
              <input type="checkbox" name="genders" value={g} defaultChecked={initial?.genders?.includes(g)} />
              {g.charAt(0) + g.slice(1).toLowerCase()}
            </label>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Language">
          <Select name="languageId" options={options.languages} initial={initial?.languageId} />
        </Field>
        <Field label="Country">
          <Select name="countryId" options={options.countries} initial={initial?.countryId} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CheckboxGroup label="Meaning categories" name="meaningCategoryIds" options={options.meaningCategories} initial={initial?.meaningCategoryIds} />
        <CheckboxGroup label="Categories" name="categoryIds" options={options.categories} initial={initial?.categoryIds} />
        <CheckboxGroup label="Religions" name="religionIds" options={options.religions} initial={initial?.religionIds} />
      </div>

      <Field label="New categories (comma separated - created on save)">
        <input name="newCategories" placeholder="e.g. Royal Names, Short Names" className={inputCls} />
      </Field>

      <details className="rounded-md border p-3">
        <summary className="cursor-pointer text-sm font-medium">History, usage & SEO</summary>
        <div className="mt-3 flex flex-col gap-4">
          <Field label="History">
            <textarea name="history" rows={3} defaultValue={initial?.history ?? ''} className={inputCls} />
          </Field>
          <Field label="Usage">
            <textarea name="usage" rows={2} defaultValue={initial?.usage ?? ''} className={inputCls} />
          </Field>
          <Field label="SEO title">
            <input name="seoTitle" defaultValue={initial?.seoTitle ?? ''} className={inputCls} />
          </Field>
          <Field label="Meta description">
            <textarea name="metaDescription" rows={2} defaultValue={initial?.metaDescription ?? ''} className={inputCls} />
          </Field>
        </div>
      </details>

      {state.error && <p className="text-sm text-fd-destructive">{state.error}</p>}
      {state.ok && addAnother && <p className="text-sm text-fd-primary">Saved. Add another…</p>}

      <div className="flex flex-wrap gap-2">
        <button type="submit" onClick={() => setAddAnother(false)} disabled={pending} className={cn(buttonVariants({ variant: 'default' }))}>
          {pending ? 'Saving…' : 'Save'}
        </button>
        {!isEdit && (
          <button type="submit" onClick={() => setAddAnother(true)} disabled={pending} className={cn(buttonVariants({ variant: 'secondary' }))}>
            Save & add another
          </button>
        )}
        <button type="button" onClick={() => router.push('/admin/names')} className={cn(buttonVariants({ variant: 'outline' }))}>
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

function Select({ name, options, initial }: { name: string; options: Option[]; initial?: string | null }) {
  return (
    <select name={name} defaultValue={initial ?? ''} className={inputCls}>
      <option value="">- none -</option>
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
}

function CheckboxGroup({
  label,
  name,
  options,
  initial,
}: {
  label: string;
  name: string;
  options: Option[];
  initial?: string[];
}) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      <div className="flex max-h-40 flex-col gap-1 overflow-y-auto rounded-md border p-2">
        {options.length === 0 && <span className="text-xs text-fd-muted-foreground">None yet</span>}
        {options.map((o) => (
          <label key={o.id} className="flex items-center gap-1.5">
            <input type="checkbox" name={name} value={o.id} defaultChecked={initial?.includes(o.id)} />
            {o.name}
          </label>
        ))}
      </div>
    </div>
  );
}
