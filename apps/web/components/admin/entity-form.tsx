'use client';

import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import type { ActionState } from '@/lib/admin/actions';
import type { FieldDef } from '@/lib/admin/registry';
import type { Option } from '@/lib/admin/options';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

export function EntityForm({
  fields,
  options,
  initial,
  action,
  redirectTo,
}: {
  fields: FieldDef[];
  options: Record<string, Option[]>;
  initial?: Record<string, unknown>;
  action: Action;
  redirectTo: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, {});

  useEffect(() => {
    if (state.ok) {
      router.push(redirectTo);
      router.refresh();
    }
  }, [state.ok, redirectTo, router]);

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4">
      {fields.map((f) => {
        const value = initial?.[f.name];
        const defaultValue = value == null ? '' : String(value);
        return (
          <label key={f.name} className="flex flex-col gap-1 text-sm">
            <span className="font-medium">
              {f.label}
              {f.required && <span className="text-fd-destructive"> *</span>}
            </span>
            {f.type === 'textarea' ? (
              <textarea
                name={f.name}
                defaultValue={defaultValue}
                rows={4}
                className="rounded-md border bg-fd-background px-3 py-2"
              />
            ) : f.type === 'select' ? (
              <select
                name={f.name}
                defaultValue={defaultValue}
                className="rounded-md border bg-fd-background px-3 py-2"
              >
                <option value="">- none -</option>
                {(options[f.name] ?? []).map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                name={f.name}
                defaultValue={defaultValue}
                placeholder={f.type === 'slug' ? 'auto-generated from name if blank' : undefined}
                className="rounded-md border bg-fd-background px-3 py-2"
              />
            )}
          </label>
        );
      })}

      {state.error && <p className="text-sm text-fd-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={pending} className={cn(buttonVariants({ variant: 'default' }))}>
          {pending ? 'Saving…' : 'Save'}
        </button>
        <button type="button" onClick={() => router.push(redirectTo)} className={cn(buttonVariants({ variant: 'outline' }))}>
          Cancel
        </button>
      </div>
    </form>
  );
}
