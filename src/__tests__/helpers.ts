import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const prisma = new PrismaClient();

export async function clearDatabase() {
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export async function createTestUser(data: {
  name?: string;
  email?: string;
  password?: string;
  role?: "attendee" | "organizer" | "admin";
} = {}) {
  const hashed = await bcrypt.hash(data.password || "Password1", 10);
  return prisma.user.create({
    data: {
      name: data.name || "Test User",
      email: data.email || `user${Date.now()}@test.com`,
      password: hashed,
      role: data.role || "attendee",
    },
  });
}

export function generateToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || "secretkey123",
    { expiresIn: "1d" }
  );
}

export async function createTestEvent(organizerId: string, overrides: Record<string, unknown> = {}) {
  const besok = new Date();
  besok.setDate(besok.getDate() + 1);
  const tanggal = besok.toISOString().split("T")[0];

  return prisma.event.create({
    data: {
      title: "Workshop Node.js Pemula",
      description: "belajar node js dari dasar sampai bisa bikin api sendiri",
      location: "Bandung",
      date: tanggal,
      price: 50000,
      maxAttendees: 30,
      category: "workshop",
      isPublished: false,
      organizerId,
      ...overrides,
    },
  });
}
