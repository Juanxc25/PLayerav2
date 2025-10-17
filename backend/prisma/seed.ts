import { PrismaClient, JerseyStyle, Audience, Sleeve } from '@prisma/client';
const prisma = new PrismaClient();

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

const SIZES = ['S', 'M', 'L', 'XL'];

async function main() {
  // 1) Liga y clubes
  const ligaMX = await prisma.league.upsert({
    where: { slug: 'liga-mx' },
    update: {},
    create: { name: 'Liga MX', country: 'México', slug: 'liga-mx' },
  });

  const clubsData = [
    { name: 'Club América' },
    { name: 'Chivas' },
    { name: 'Tigres' },
    { name: 'Monterrey' },
  ];

  const clubs = [];
  for (const c of clubsData) {
    const club = await prisma.club.upsert({
      where: { slug: slugify(c.name) },
      update: {},
      create: { name: c.name, slug: slugify(c.name), leagueId: ligaMX.id },
    });
    clubs.push(club);
  }

  // 2) Temporada 24/25
  const season = await prisma.season.upsert({
    where: { code: '24/25' },
    update: {},
    create: { code: '24/25', startYear: 2024, endYear: 2025 },
  });

  // 3) Productos por club (HOME y AWAY)
  const productDefs = [
    { style: JerseyStyle.HOME, nameSuffix: 'HOME 24/25' },
    { style: JerseyStyle.AWAY, nameSuffix: 'AWAY 24/25' },
  ];

  for (const club of clubs) {
    for (const def of productDefs) {
      const baseName = `${club.name} ${def.nameSuffix}`;
      const slug = slugify(baseName);

      const product = await prisma.product.upsert({
        where: { slug },
        update: {},
        create: {
          name: baseName,
          slug,
          description: 'Jersey importado de alta calidad, tela transpirable.',
          brand: 'Nike',                 // ajusta por club si gustas
          jerseyStyle: def.style,        // HOME/AWAY
          authentic: false,              // réplica por defecto
          clubId: club.id,
          seasonId: season.id,
          images: {
            create: [
              {
                url: `https://picsum.photos/seed/${slug}/900/1200`,
                width: 900,
                height: 1200,
                sortOrder: 0,
              },
            ],
          },
        },
        include: { images: true },
      });

      // 4) Variantes: talla (S..XL), público (HOMBRE), manga corta
      for (const size of SIZES) {
        const sku = `FB-${slug}-${size}-${Math.floor(Math.random() * 10000)}`;
        await prisma.productVariant.upsert({
          where: { sku },
          update: {},
          create: {
            productId: product.id,
            sku,
            size,                               // "S" | "M" | "L" | "XL"
            audience: Audience.HOMBRE,          // HOMBRE (luego puedes meter MUJER/NINO)
            sleeve: Sleeve.SHORT,               // manga corta
            hasLeaguePatch: true,
            hasChampionsPatch: false,
            allowsNameNumber: true,
            priceCents: 189900,                 // $1,899.00 MXN
            compareAtPriceCents: 219900,        // precio tachado (oferta)
            costCents: 120000,                  // costo (ejemplo)
            currency: 'MXN',
            stock: 10 + Math.floor(Math.random() * 10),
            weightGrams: 350,
          },
        });
      }
    }
  }

  // 5) Tags útiles para filtrar
  const tags = ['importada', 'edicion-limitada', 'retro'];
  for (const t of tags) {
    await prisma.tag.upsert({
      where: { slug: t },
      update: {},
      create: { name: t.replace(/-/g, ' '), slug: t },
    });
  }

  console.log(' Seed fútbol completado.');
}

main()
  .catch((e) => {
    console.error(' Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
