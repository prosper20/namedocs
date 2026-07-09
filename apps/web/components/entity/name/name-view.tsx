import Link from 'next/link';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { urlFor } from '@/lib/links';
import { AdSlot } from '@/components/ads/ad-slot';
import type { NameWithGraph } from '@/lib/queries/name';

function Chip({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-full border bg-fd-card px-3 py-1 text-sm no-underline transition-colors hover:bg-fd-accent"
    >
      {children}
    </Link>
  );
}

function Facts({ name }: { name: NameWithGraph }) {
  const rows: { label: string; node: React.ReactNode }[] = [];
  if (name.origin) rows.push({ label: 'Origin', node: name.origin });
  if (name.language)
    rows.push({
      label: 'Language',
      node: <Link href={urlFor('language', name.language.slug)}>{name.language.name}</Link>,
    });
  if (name.language?.family)
    rows.push({
      label: 'Language family',
      node: (
        <Link href={urlFor('language-family', name.language.family.slug)}>
          {name.language.family.name}
        </Link>
      ),
    });
  if (name.country)
    rows.push({
      label: 'Country',
      node: <Link href={urlFor('country', name.country.slug)}>{name.country.name}</Link>,
    });
  if (name.continent)
    rows.push({
      label: 'Continent',
      node: <Link href={urlFor('continent', name.continent.slug)}>{name.continent.name}</Link>,
    });
  if (name.genders.length)
    rows.push({ label: 'Gender', node: name.genders.map(titleCase).join(', ') });
  if (name.religions.length)
    rows.push({
      label: 'Religion',
      node: name.religions.map((r, i) => (
        <span key={r.religionId}>
          {i > 0 && ', '}
          <Link href={urlFor('religion', r.religion.slug)}>{r.religion.name}</Link>
        </span>
      )),
    });

  if (rows.length === 0) return null;

  return (
    <dl className="my-6 grid grid-cols-1 gap-x-6 gap-y-3 rounded-xl border bg-fd-card p-5 sm:grid-cols-2">
      {rows.map((r) => (
        <div key={r.label} className="flex flex-col">
          <dt className="text-xs font-medium uppercase tracking-wide text-fd-muted-foreground">
            {r.label}
          </dt>
          <dd className="m-0 text-sm">{r.node}</dd>
        </div>
      ))}
    </dl>
  );
}

function titleCase(s: string) {
  return s.charAt(0) + s.slice(1).toLowerCase();
}

export function NameView({
  name,
  actions,
  byline,
  children,
}: {
  name: NameWithGraph;
  actions?: React.ReactNode;
  byline?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const byType = (t: string) => name.relationsFrom.filter((r) => r.type === t).map((r) => r.to);
  const variants = byType('VARIANT');
  const nicknames = byType('NICKNAME');
  const related = [...byType('RELATED'), ...byType('SIMILAR')];

  return (
    <article>
      <div className="mb-1 flex items-start justify-between gap-4">
        <h1 className="mb-0">{name.name}</h1>
        {actions}
      </div>
      {(name.pronunciation || name.ipa) && (
        <p className="text-fd-muted-foreground">
          {name.pronunciation}
          {name.ipa && <span className="ml-2 font-mono">/{name.ipa}/</span>}
        </p>
      )}
      {byline}

      <h2 id="overview">Overview</h2>
      {name.meaning && (
        <p>
          <strong>{name.name}</strong> means {name.meaning}.
        </p>
      )}
      <Facts name={name} />

      <AdSlot slot="in-content" className="my-6" />

      {(variants.length > 0 || nicknames.length > 0) && (
        <div className="my-6 flex flex-col gap-4">
          {variants.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">Variants</p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <Chip key={v.id} href={urlFor('name', v.slug)}>
                    {v.name}
                  </Chip>
                ))}
              </div>
            </div>
          )}
          {nicknames.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">Nicknames</p>
              <div className="flex flex-wrap gap-2">
                {nicknames.map((v) => (
                  <Chip key={v.id} href={urlFor('name', v.slug)}>
                    {v.name}
                  </Chip>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {name.history && (
        <>
          <h2 id="history">History</h2>
          <p>{name.history}</p>
        </>
      )}

      {name.usage && (
        <>
          <h2 id="usage">Usage</h2>
          <p>{name.usage}</p>
        </>
      )}

      {related.length > 0 && (
        <>
          <h2 id="related-names">Related names</h2>
          <Cards>
            {related.map((r) => (
              <Card key={r.id} title={r.name} href={urlFor('name', r.slug)} />
            ))}
          </Cards>
        </>
      )}

      {name.famousPeople.length > 0 && (
        <>
          <h2 id="famous-people">Famous people</h2>
          <ul>
            {name.famousPeople.map((p) => (
              <li key={p.id}>
                <strong>{p.fullName}</strong>
                {p.description ? ` - ${p.description}` : ''}
              </li>
            ))}
          </ul>
        </>
      )}

      {(name.meaningCategories.length > 0 || name.categories.length > 0) && (
        <div className="my-6">
          <p className="mb-2 text-sm font-medium">Categories</p>
          <div className="flex flex-wrap gap-2">
            {name.meaningCategories.map((mc) => (
              <Chip key={mc.categoryId} href={urlFor('meaning', mc.category.slug)}>
                {mc.category.name}
              </Chip>
            ))}
            {name.categories.map((c) => (
              <Chip key={c.categoryId} href={urlFor('category', c.category.slug)}>
                {c.category.name}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {name.articles.length > 0 && (
        <>
          <h2 id="related-articles">Related articles</h2>
          <Cards>
            {name.articles.map((a) => (
              <Card key={a.articleId} title={a.article.title} href={urlFor('article', a.article.slug)} />
            ))}
          </Cards>
        </>
      )}

      {name.faqs.length > 0 && (
        <>
          <h2 id="faq">FAQ</h2>
          <Accordions type="single">
            {name.faqs.map((f) => (
              <Accordion key={f.id} title={f.question} id={f.id}>
                {f.answer}
              </Accordion>
            ))}
          </Accordions>
        </>
      )}

      {name.references.length > 0 && (
        <>
          <h2 id="references">References</h2>
          <ul>
            {name.references.map((r) => (
              <li key={r.id}>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noopener noreferrer">
                    {r.title}
                  </a>
                ) : (
                  r.title
                )}
                {r.citation ? ` - ${r.citation}` : ''}
              </li>
            ))}
          </ul>
        </>
      )}

      {children}
    </article>
  );
}
