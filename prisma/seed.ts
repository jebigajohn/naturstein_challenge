import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

function getConnectionString(): string {
  if (process.env.MARIADB_URL) {
    return process.env.MARIADB_URL;
  }
  const host = process.env.DB_HOST || "localhost";
  const port = process.env.DB_PORT || "3306";
  const user = process.env.DB_USER || "naturstein";
  const password = process.env.DB_PASSWORD || "naturstein";
  const database = process.env.DB_NAME || "naturstein";
  return `mariadb://${user}:${password}@${host}:${port}/${database}`;
}

const adapter = new PrismaMariaDb(getConnectionString());
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.appointment.deleteMany();
  await prisma.service.deleteMany();
  await prisma.category.deleteMany();
  await prisma.employee.deleteMany();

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

  await prisma.employee.createMany({
    data: [
      { name: "Klaus Steinmeier", profession: "Steinmetzmeister" },
      { name: "Helga Brunnhofer", profession: "Grabgestalterin" },
      { name: "Friedrich Marbach", profession: "Steinbildhauer" },
      { name: "Renate Waldstein", profession: "Beraterin für Grabmale" },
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
