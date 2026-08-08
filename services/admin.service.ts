import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { CreateAdminInput, UpdateAdminInput } from "@/lib/validations/admin";

export class ServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServiceError";
  }
}

const AVATAR_COLORS = [
  "#0f766e",
  "#0369a1",
  "#b45309",
  "#7c3aed",
  "#be123c",
  "#15803d",
];

function avatarColor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export type ManagedUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "STAFF";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  avatarColor: string;
};

function toManagedUser(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): ManagedUser {
  if (user.role !== "ADMIN" && user.role !== "STAFF") {
    throw new ServiceError("Invalid managed user role");
  }
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    avatarColor: avatarColor(user.email),
  };
}

export const adminService = {
  async listManagedUsers(): Promise<ManagedUser[]> {
    const users = await prisma.user.findMany({
      where: { role: { in: ["ADMIN", "STAFF"] } },
      orderBy: [{ role: "asc" }, { name: "asc" }],
    });
    return users.map(toManagedUser);
  },

  async listAdmins(): Promise<ManagedUser[]> {
    const users = await prisma.user.findMany({
      where: { role: "ADMIN" },
      orderBy: { name: "asc" },
    });
    return users.map(toManagedUser);
  },

  async getStats() {
    const [admins, staff, active, inactive, total] = await Promise.all([
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.user.count({ where: { role: "STAFF" } }),
      prisma.user.count({
        where: { role: { in: ["ADMIN", "STAFF"] }, isActive: true },
      }),
      prisma.user.count({
        where: { role: { in: ["ADMIN", "STAFF"] }, isActive: false },
      }),
      prisma.user.count({ where: { role: { in: ["ADMIN", "STAFF"] } } }),
    ]);
    return { admins, staff, active, inactive, total };
  },

  /** Stats scoped to ADMIN accounts only (Manage Admins page). */
  async getAdminOnlyStats() {
    const [admins, active, inactive] = await Promise.all([
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.user.count({ where: { role: "ADMIN", isActive: true } }),
      prisma.user.count({ where: { role: "ADMIN", isActive: false } }),
    ]);
    return {
      admins,
      staff: 0,
      active,
      inactive,
      total: admins,
    };
  },

  async create(input: CreateAdminInput): Promise<ManagedUser> {
    const email = input.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ServiceError("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email,
        passwordHash,
        role: input.role,
        isActive: true,
      },
    });
    return toManagedUser(user);
  },

  async update(id: string, input: UpdateAdminInput): Promise<ManagedUser> {
    const current = await prisma.user.findUnique({ where: { id } });
    if (!current || (current.role !== "ADMIN" && current.role !== "STAFF")) {
      throw new ServiceError("User not found");
    }

    const email = input.email.toLowerCase();
    if (email !== current.email) {
      const taken = await prisma.user.findUnique({ where: { email } });
      if (taken) {
        throw new ServiceError("An account with this email already exists");
      }
    }

    const data: {
      name: string;
      email: string;
      role: "ADMIN" | "STAFF";
      passwordHash?: string;
    } = {
      name: input.name,
      email,
      role: input.role,
    };

    if (input.password && input.password.length >= 6) {
      data.passwordHash = await bcrypt.hash(input.password, 10);
    }

    const user = await prisma.user.update({ where: { id }, data });
    return toManagedUser(user);
  },

  async setActive(id: string, isActive: boolean): Promise<ManagedUser> {
    const current = await prisma.user.findUnique({ where: { id } });
    if (!current || (current.role !== "ADMIN" && current.role !== "STAFF")) {
      throw new ServiceError("User not found");
    }

    const user = await prisma.user.update({
      where: { id },
      data: { isActive },
    });
    return toManagedUser(user);
  },

  async resetPassword(id: string, password: string): Promise<void> {
    const current = await prisma.user.findUnique({ where: { id } });
    if (!current || (current.role !== "ADMIN" && current.role !== "STAFF")) {
      throw new ServiceError("User not found");
    }
    if (password.length < 6) {
      throw new ServiceError("Password must be at least 6 characters");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  },
};
