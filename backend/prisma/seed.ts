import { prisma } from "../src/lib/prisma.js";
import bcrypt from "bcrypt";

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  await prisma.user.upsert({
    where: { slug: "anna-andersson" },
    update: { passwordHash },
    create: {
      name: "Anna Andersson",
      email: "anna@timegrid.se",
      slug: "anna-andersson",
      passwordHash,
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
