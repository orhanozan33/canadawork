import { prisma } from "../core/prisma";
import argon2 from "argon2";

async function main() {
  const email = "orhanozan33@canadawork.com";
  const password = "33333333";
  const passwordHash = await argon2.hash(password);

  // 1) Ensure username column exists (safe if already present)
  await prisma.$executeRawUnsafe(`ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "username" TEXT UNIQUE;`);

  // 2) Upsert user via raw SQL to avoid client schema mismatch
  await prisma.$executeRawUnsafe(
    `INSERT INTO "User" ("id","email","username","passwordHash","role","isActive","isEmployer","serviceAreas","serviceExpertise","createdAt","updatedAt")
     VALUES (gen_random_uuid(), $1, $2, $3, 'SUPER_ADMIN', TRUE, FALSE, ARRAY[]::"CategoryGroup"[], '{}'::jsonb, NOW(), NOW())
     ON CONFLICT ("email") DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash", "role"='SUPER_ADMIN', "updatedAt" = NOW();`,
    email,
    "orhanozan33",
    passwordHash,
  );

  // 3) Ensure profile exists
  await prisma.$executeRawUnsafe(
    `INSERT INTO "Profile" ("id","firstName","lastName","city","province","addressLine","userId","createdAt","updatedAt")
     SELECT gen_random_uuid(), $1, $2, $3, $4, $5, u."id", NOW(), NOW()
     FROM "User" u
     WHERE u."email" = $6
     ON CONFLICT ("userId") DO NOTHING;`.replace(/,"createdAt","updatedAt"/g,"").replace(/, NOW\(\), NOW\(\)/g,""),
    "Orhan",
    "Kullanici",
    "Toronto",
    "Ontario",
    "Test Address",
    email,
  );

  // eslint-disable-next-line no-console
  console.log(`Admin user ready: ${email} / 33333333`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

