import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createCustomer, findUserByEmailWithRoles } from "@/server/repositories/user-repository";
import { siteConfigDefaults } from "@/config/site";

export class EmailAlreadyRegisteredError extends Error {}

export async function registerCustomer(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
}) {
  const existing = await findUserByEmailWithRoles(input.email);
  if (existing) throw new EmailAlreadyRegisteredError("هذا البريد الإلكتروني مسجل مسبقاً");

  const passwordHash = await bcrypt.hash(input.password, 10);

  const user = await createCustomer({
    email: input.email,
    passwordHash,
    firstName: input.firstName,
    lastName: input.lastName,
    phone: input.phone || undefined,
  });

  await prisma.consent.createMany({
    data: [
      { userId: user.id, type: "terms", version: "2026-08" },
      { userId: user.id, type: "privacy", version: "2026-08" },
    ],
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      type: "welcome",
      titleAr: `مرحباً بك في ${siteConfigDefaults.platformNameAr}`,
      titleEn: `Welcome to ${siteConfigDefaults.platformNameEn}`,
      bodyAr: "أنشئ حسابك بنجاح. استكشف الأنشطة الرياضية القريبة منك في قطر وابدأ الحجز الآن.",
      bodyEn: "Your account is ready. Explore sports activities near you in Qatar and start booking.",
      channel: "in_app",
    },
  });

  return user;
}
