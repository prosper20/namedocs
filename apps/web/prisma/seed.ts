import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { seedReference } from './seed-reference.ts';

const db = new PrismaClient();

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL ?? 'admin@namedocs.online';
  const password = process.env.ADMIN_PASSWORD ?? 'changeme123';
  const passwordHash = await bcrypt.hash(password, 12);
  await db.user.upsert({
    where: { email },
    update: { role: 'ADMIN' },
    create: { email, name: 'Admin', role: 'ADMIN', passwordHash },
  });
  console.log(`Seeded admin user: ${email}`);
}

async function seedGraph() {
  // Geography
  const africa = await db.continent.upsert({
    where: { slug: 'africa' },
    update: {},
    create: { slug: 'africa', name: 'Africa', description: 'The African continent.' },
  });
  const westAfrica = await db.region.upsert({
    where: { slug: 'west-africa' },
    update: {},
    create: { slug: 'west-africa', name: 'West Africa', continentId: africa.id },
  });
  const nigeria = await db.country.upsert({
    where: { slug: 'nigeria' },
    update: {},
    create: {
      slug: 'nigeria',
      name: 'Nigeria',
      iso2: 'NG',
      regionId: westAfrica.id,
      continentId: africa.id,
    },
  });

  // Languages
  const nigerCongo = await db.languageFamily.upsert({
    where: { slug: 'niger-congo' },
    update: {},
    create: { slug: 'niger-congo', name: 'Niger-Congo' },
  });
  const yoruba = await db.language.upsert({
    where: { slug: 'yoruba' },
    update: {},
    create: { slug: 'yoruba', name: 'Yoruba', familyId: nigerCongo.id },
  });
  await db.countryLanguage.upsert({
    where: { countryId_languageId: { countryId: nigeria.id, languageId: yoruba.id } },
    update: {},
    create: { countryId: nigeria.id, languageId: yoruba.id },
  });

  // Categories
  const traditional = await db.category.upsert({
    where: { slug: 'traditional-names' },
    update: {},
    create: { slug: 'traditional-names', name: 'Traditional Names' },
  });
  const wealth = await db.meaningCategory.upsert({
    where: { slug: 'names-meaning-wealth' },
    update: {},
    create: { slug: 'names-meaning-wealth', name: 'Names Meaning Wealth' },
  });

  // Names
  const common = <T extends { slug: string; name: string }>(extra: T) => ({
    languageId: yoruba.id,
    countryId: nigeria.id,
    regionId: westAfrica.id,
    continentId: africa.id,
    origin: 'Yoruba',
    ...extra,
  });

  const adeola = await db.name.upsert({
    where: { slug: 'adeola' },
    update: {},
    create: common({
      slug: 'adeola',
      name: 'Adeola',
      meaning: 'crown of wealth / royalty brings honour',
      pronunciation: 'ah-DAY-oh-lah',
      ipa: 'aˈde.o.la',
      genders: ['MALE', 'FEMALE', 'UNISEX'],
      history:
        'Adeola is a classic Yoruba name combining "Ade" (crown/royalty) with "Ola" (wealth, honour). It has been borne across generations in southwestern Nigeria.',
      usage: 'Common as both a first name and surname among the Yoruba people.',
    }),
  });
  const adebayo = await db.name.upsert({
    where: { slug: 'adebayo' },
    update: {},
    create: common({
      slug: 'adebayo',
      name: 'Adebayo',
      meaning: 'the crown meets joy',
      genders: ['MALE'],
    }),
  });
  const ade = await db.name.upsert({
    where: { slug: 'ade' },
    update: {},
    create: common({ slug: 'ade', name: 'Ade', meaning: 'crown, royalty', genders: ['UNISEX'] }),
  });

  // Graph edges for Adeola
  await db.nameMeaningCategory.upsert({
    where: { nameId_categoryId: { nameId: adeola.id, categoryId: wealth.id } },
    update: {},
    create: { nameId: adeola.id, categoryId: wealth.id },
  });
  await db.nameCategory.upsert({
    where: { nameId_categoryId: { nameId: adeola.id, categoryId: traditional.id } },
    update: {},
    create: { nameId: adeola.id, categoryId: traditional.id },
  });

  // Relations: Ade is a nickname/root; Adebayo is related
  for (const [toId, type] of [
    [ade.id, 'NICKNAME'],
    [adebayo.id, 'RELATED'],
  ] as const) {
    await db.nameRelation.upsert({
      where: { fromId_toId_type: { fromId: adeola.id, toId, type } },
      update: {},
      create: { fromId: adeola.id, toId, type },
    });
  }

  // Famous people, references, FAQ
  await db.famousPerson.deleteMany({ where: { nameId: adeola.id } });
  await db.famousPerson.create({
    data: {
      nameId: adeola.id,
      fullName: 'Adeola Fayehun',
      description: 'Nigerian journalist and satirist.',
    },
  });
  await db.reference.deleteMany({ where: { nameId: adeola.id } });
  await db.reference.create({
    data: { nameId: adeola.id, title: 'Yoruba Names and Their Meanings', citation: 'Cultural reference.' },
  });
  await db.faq.deleteMany({ where: { nameId: adeola.id } });
  await db.faq.create({
    data: {
      nameId: adeola.id,
      question: 'Is Adeola a boy or girl name?',
      answer: 'Adeola is a unisex Yoruba name used for both boys and girls.',
    },
  });

  console.log('Seeded sample knowledge graph (Adeola, Adebayo, Ade).');
}

async function main() {
  await seedAdmin();

  // World reference catalog (countries, languages, families) - production-safe
  // and idempotent. Off by default so plain `db:seed` only makes the admin.
  // Run `pnpm db:seed:reference` (sets SEED_REFERENCE=true) in dev and prod.
  if (process.env.SEED_REFERENCE === 'true') {
    await seedReference(db);
  } else {
    console.log('Skipping reference data (run `pnpm db:seed:reference` to include it).');
  }

  // Sample knowledge graph (Adeola/Yoruba/etc.) only when explicitly requested,
  // so production seeding never injects demo names. Run `pnpm db:seed:demo`.
  if (process.env.SEED_DEMO === 'true') {
    await seedGraph();
  } else {
    console.log('Skipping demo data (set SEED_DEMO=true or run `pnpm db:seed:demo`).');
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
