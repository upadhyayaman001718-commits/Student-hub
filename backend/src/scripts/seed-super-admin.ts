
import "dotenv/config";
import * as bcrypt from "bcrypt";
import prisma from "../lib/prisma";

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL;
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const name = process.env.SUPER_ADMIN_NAME || "System Super Admin";

  if (!email || !password) {
    throw new Error(
      "SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be configured."
    );
  }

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

      console.log(`User ${email} promoted to SUPER_ADMIN.`);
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

  console.log(
    `Super Admin created successfully: ID ${superAdmin.id}, Email ${superAdmin.email}`
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed Super Admin:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
