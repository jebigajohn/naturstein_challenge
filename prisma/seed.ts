import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

const adapter = new PrismaMariaDb("mariadb://naturstein:naturstein@localhost:3306/naturstein");
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.appointment.deleteMany();
  await prisma.service.deleteMany();
  await prisma.category.deleteMany();

  const beratung = await prisma.category.create({
    data: {
      name: "Beratung",
      description: "Persönliche Beratungsgespräche rund um Grabsteine und Grabgestaltung",
      sortOrder: 1,
    },
  });

  const gestaltung = await prisma.category.create({
    data: {
      name: "Gestaltung",
      description: "Individuelle Gestaltung von Grabsteinen, Inschriften und Ornamenten",
      sortOrder: 2,
    },
  });

  const service = await prisma.category.create({
    data: {
      name: "Service",
      description: "Reklamationen, Pflege und Reinigung",
      sortOrder: 3,
    },
  });

  await prisma.service.createMany({
    data: [
      {
        categoryId: beratung.id,
        name: "Erstberatung",
        description: "Umfassende Erstberatung zu Grabstein-Optionen, Materialien und Gestaltungsmöglichkeiten",
        durationMinutes: 60,
        price: 0,
      },
      {
        categoryId: beratung.id,
        name: "Grabgestaltung Beratung",
        description: "Beratung zur Gestaltung und Bepflanzung der Grabstätte",
        durationMinutes: 45,
        price: 0,
      },
      {
        categoryId: gestaltung.id,
        name: "Grabstein gestalten",
        description: "Gemeinsame Gestaltung Ihres individuellen Grabsteins — Form, Material und Design",
        durationMinutes: 90,
        price: 0,
      },
      {
        categoryId: gestaltung.id,
        name: "Inschrift & Ornamente",
        description: "Auswahl und Gestaltung von Inschriften, Symbolen und Ornamenten",
        durationMinutes: 60,
        price: 0,
      },
      {
        categoryId: service.id,
        name: "Reklamation",
        description: "Besprechung und Bearbeitung von Reklamationen",
        durationMinutes: 30,
        price: 0,
      },
      {
        categoryId: service.id,
        name: "Pflege & Reinigung Beratung",
        description: "Beratung zur Pflege und Reinigung von Grabsteinen und Grabanlagen",
        durationMinutes: 30,
        price: 0,
      },
    ],
  });

  console.log("Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
