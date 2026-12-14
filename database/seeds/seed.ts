import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: adminEmail.toLowerCase() },
      update: {},
      create: {
        name: "Administrador AS Studio",
        email: adminEmail.toLowerCase(),
        passwordHash,
      },
    });
    console.log(`[seed] Administrador local disponível: ${adminEmail}`);
  } else {
    console.log("[seed] ADMIN_EMAIL/ADMIN_PASSWORD não definidos; administrador não criado.");
  }

  const hours = [
    { weekday: 0, isOpen: false, opensAt: "09:00", closesAt: "13:00", breakStart: null, breakEnd: null },
    { weekday: 1, isOpen: true, opensAt: "09:00", closesAt: "19:00", breakStart: "12:00", breakEnd: "13:00" },
    { weekday: 2, isOpen: true, opensAt: "09:00", closesAt: "19:00", breakStart: "12:00", breakEnd: "13:00" },
    { weekday: 3, isOpen: true, opensAt: "09:00", closesAt: "19:00", breakStart: "12:00", breakEnd: "13:00" },
    { weekday: 4, isOpen: true, opensAt: "09:00", closesAt: "19:00", breakStart: "12:00", breakEnd: "13:00" },
    { weekday: 5, isOpen: true, opensAt: "09:00", closesAt: "19:00", breakStart: "12:00", breakEnd: "13:00" },
    { weekday: 6, isOpen: true, opensAt: "09:00", closesAt: "17:00", breakStart: "12:00", breakEnd: "13:00" },
  ];

  for (const hour of hours) {
    await prisma.businessHour.upsert({
      where: { weekday: hour.weekday },
      // Não sobrescreve horários já ajustados no painel em novos deploys.
      update: {},
      create: hour,
    });
  }

  const settings: Record<string, string> = {
    business_name: "AS Studio",
    business_tagline: "Barbearia",
    whatsapp_number: "",
    instagram_url: "",
    phone: "",
    address: "",
    timezone: "America/Belem",
    slot_interval_minutes: "30",
    min_advance_minutes: "60",
    max_advance_days: "30",
    booking_confirmation_mode: "manual",
    booking_instructions:
      "Chegue com alguns minutos de antecedência. O pagamento é realizado presencialmente, após o atendimento.",
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.businessSetting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  const services = [
    {
      name: "Corte",
      slug: "corte",
      description: "Leitura do seu estilo, caimento e rotina. Do clássico ao contemporâneo, com acabamento preciso.",
      priceCents: 5000,
      durationMinutes: 45,
      sortOrder: 1,
      imageUrl: "/images/servico-corte.jpg",
    },
    {
      name: "Barba",
      slug: "barba",
      description: "Desenho alinhado ao seu rosto, toalha quente e navalha. Cuidado completo para uma barba com presença.",
      priceCents: 3500,
      durationMinutes: 30,
      sortOrder: 2,
      imageUrl: "/images/servico-barba.jpg",
    },
    {
      name: "Corte + Barba",
      slug: "corte-barba",
      description: "O cuidado completo em um único atendimento: corte, barba e acabamento final.",
      priceCents: 8000,
      durationMinutes: 75,
      sortOrder: 3,
      imageUrl: "/images/servico-acabamento.jpg",
    },
    {
      name: "Acabamento",
      slug: "acabamento",
      description: "Contornos, nuca e detalhes finais para manter o visual em dia entre uma visita e outra.",
      priceCents: 2500,
      durationMinutes: 20,
      sortOrder: 4,
      imageUrl: "/images/servico-acabamento.jpg",
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      // Não sobrescreve preços/durações já editados no painel.
      update: {},
      create: service,
    });
  }

  await prisma.schedulingLock.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, name: "appointment-booking" },
  });

  const cuidados = await prisma.blogCategory.upsert({
    where: { slug: "cuidados" },
    update: {},
    create: { name: "Cuidados", slug: "cuidados" },
  });
  await prisma.blogCategory.upsert({
    where: { slug: "estilo" },
    update: {},
    create: { name: "Estilo", slug: "estilo" },
  });

  await prisma.blogPost.upsert({
    where: { slug: "como-manter-o-corte-em-dia" },
    update: {},
    create: {
      title: "Como manter o corte em dia entre uma visita e outra",
      slug: "como-manter-o-corte-em-dia",
      excerpt: "Pequenos cuidados que ajudam a preservar o caimento, a textura e o acabamento do seu corte.",
      content:
        "Um bom corte começa na cadeira, mas continua na sua rotina.\n\nFinalize com a quantidade mínima de produto, respeite a direção natural do cabelo e evite exagerar no secador. Para manter o contorno e a nuca alinhados, programe um acabamento periódico.\n\nNa dúvida, converse com seu barbeiro sobre o que funciona melhor para o seu tipo de cabelo e para o tempo que você tem disponível pela manhã.",
      status: "PUBLISHED",
      publishedAt: new Date(),
      categoryId: cuidados.id,
      seoTitle: "Como manter o corte em dia | AS Studio",
      seoDescription: "Orientações simples para preservar o corte, a textura e o acabamento entre visitas à barbearia.",
    },
  });

  console.log("[seed] Configurações, horários, serviços e conteúdo inicial aplicados.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
