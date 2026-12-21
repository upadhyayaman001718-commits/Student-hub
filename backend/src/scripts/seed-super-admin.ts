import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL || "admin@studenthub.edu";
  const password = process.env.SUPER_ADMIN_PASSWORD || "SuperAdminSecure2026!";
  const name = process.env.SUPER_ADMIN_NAME || "System Super Admin";

  console.log(`Checking for Super Admin account (${email})...`);

  const existing = await prisma.user.findUnique({
    where: { email },
  });

  if (existing) {
    if (existing.role !== "SUPER_ADMIN") {
      await prisma.user.update({
        where: { email },
        data: { role: "SUPER_ADMIN" },
      });
      console.log(`User ${email} promoted to SUPER_ADMIN successfully.`);
    } else {
      console.log(`User ${email} is already SUPER_ADMIN.`);
    }
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const superAdmin = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });

  console.log(`Super Admin created successfully with ID ${superAdmin.id} (${superAdmin.email})`);
}

main()
  .catch((e) => {
    console.error("Failed to seed Super Admin:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
