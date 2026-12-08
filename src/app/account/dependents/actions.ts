"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function addDependentAction(formData: FormData) {
  const user = await requireUser();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const dateOfBirth = String(formData.get("dateOfBirth") ?? "");
  const relationship = String(formData.get("relationship") ?? "");
  const emergencyContact = String(formData.get("emergencyContact") ?? "");

  if (!fullName || !dateOfBirth) return;

  await prisma.dependent.create({
    data: {
      guardianId: user.id,
      fullName,
      dateOfBirth: new Date(dateOfBirth),
      relationship: relationship || undefined,
      emergencyContact: emergencyContact || undefined,
    },
  });

  if (!user.roles.includes("customer")) return;
  await prisma.user.update({ where: { id: user.id }, data: { isGuardian: true } });

  revalidatePath("/account/dependents");
}

export async function removeDependentAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id"));
  await prisma.dependent.deleteMany({ where: { id, guardianId: user.id } });
  revalidatePath("/account/dependents");
}
