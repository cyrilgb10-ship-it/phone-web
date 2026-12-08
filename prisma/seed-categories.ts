
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL est introuvable dans .env");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const categories = [
  { name: "Smartphones", slug: "smartphones" },
  { name: "Téléphones classiques", slug: "telephones-classiques" },
  { name: "Tablettes", slug: "tablettes" },
  { name: "Accessoires téléphone", slug: "accessoires-telephone" },
  { name: "Coques et protections", slug: "coques-protections" },
  { name: "Chargeurs et câbles", slug: "chargeurs-cables" },
  { name: "Écouteurs et audio", slug: "ecouteurs-audio" },
  { name: "Montres connectées", slug: "montres-connectees" },
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    });

    console.log(`Catégorie prête : ${category.name}`);
  }

  console.log("\nToutes les catégories sont initialisées.");
}

main()
  .catch((error) => {
    console.error("Erreur pendant l'initialisation :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
