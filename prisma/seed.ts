import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("Admin123", 10);

  await prisma.user.upsert({
    where: { email: "admin@evently.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@evently.com",
      password,
      role: "admin",
    },
  });

  console.log("admin seeder selesai");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
