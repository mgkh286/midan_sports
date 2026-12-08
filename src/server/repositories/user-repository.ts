import { prisma } from "@/lib/prisma";

// Repositories are the only layer that talks to Prisma directly —
// see docs/ARCHITECTURE.md §5.

export function findUserByEmailWithRoles(email: string) {
  return prisma.user.findUnique({
    where: { email },
    include: { roles: { include: { role: true } } },
  });
}

export function findUserByIdWithRoles(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: { roles: { include: { role: true } } },
  });
}

export async function createCustomer(input: {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string;
}) {
  const customerRole = await prisma.role.findUniqueOrThrow({ where: { name: "customer" } });

  return prisma.user.create({
    data: {
      email: input.email,
      passwordHash: input.passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      status: "active",
      roles: { create: { roleId: customerRole.id } },
    },
  });
}

export function listDependentsForGuardian(guardianId: string) {
  return prisma.dependent.findMany({ where: { guardianId }, orderBy: { createdAt: "desc" } });
}
