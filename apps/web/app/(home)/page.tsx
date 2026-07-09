import Link from 'next/link';
import { ArrowRightIcon } from 'lucide-react';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { HeroSearch } from '@/components/home/hero-search';
import { browseTiles, homeFaqs, popularLanguages, site } from '@/lib/site';
import { cn } from '@/lib/cn';
import { buttonVariants } from '@/components/ui/button';
import { JsonLd } from '@/components/seo/json-ld';
import { faqPage, organizationSchema, websiteSchema } from '@/lib/jsonld';

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <JsonLd data={[websiteSchema(), organizationSchema(), faqPage(homeFaqs)]} />
      {/* Hero */}
      <section className="flex flex-col items-center gap-6 px-4 py-24 text-center">
        <p className="text-sm font-medium text-fd-muted-foreground">{site.tagline}</p>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
          Discover names, meanings, origins and cultures from around the world
        </h1>
        <p className="max-w-xl text-fd-muted-foreground">{site.description}</p>
        <HeroSearch />
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/names" className={cn(buttonVariants({ variant: 'default' }))}>
            Browse names
          </Link>
          <Link href="/languages" className={cn(buttonVariants({ variant: 'outline' }))}>
            Explore languages
          </Link>
        </div>
      </section>

      {/* Popular languages */}
      <section className="mx-auto w-full max-w-5xl px-4 py-10">
        <h2 className="mb-4 text-sm font-medium text-fd-muted-foreground">Popular languages</h2>
        <div className="flex flex-wrap gap-2">
          {popularLanguages.map((lang) => (
            <Link
              key={lang}
              href={`/languages/${lang.toLowerCase()}`}
              className="rounded-full border bg-fd-card px-3 py-1.5 text-sm transition-colors hover:bg-fd-accent"
            >
              {lang}
            </Link>
          ))}
        </div>
      </section>

      {/* Browse by */}
      <section className="mx-auto w-full max-w-5xl px-4 py-10">
        <h2 className="mb-4 text-2xl font-semibold">Browse the encyclopedia</h2>
        <Cards>
          {browseTiles.map((tile) => (
            <Card key={tile.href} title={tile.title} href={tile.href} description={tile.description} />
          ))}
        </Cards>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-3xl px-4 py-10">
        <h2 className="mb-4 text-2xl font-semibold">Frequently asked</h2>
        <Accordions type="single">
          {homeFaqs.map((faq) => (
            <Accordion key={faq.question} title={faq.question} id={faq.question}>
              {faq.answer}
            </Accordion>
          ))}
        </Accordions>
      </section>

      {/* CTA */}
      <section className="mx-auto mb-16 w-full max-w-5xl px-4 py-10">
        <div className="flex flex-col items-center gap-4 rounded-2xl border bg-fd-card p-10 text-center">
          <h2 className="text-2xl font-semibold">Start your name collection</h2>
          <p className="max-w-md text-fd-muted-foreground">
            Create a free account to save names, build lists and explore naming cultures.
          </p>
          <Link
            href="/register"
            className={cn(buttonVariants({ variant: 'default' }), 'gap-2')}
          >
            Get started <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
