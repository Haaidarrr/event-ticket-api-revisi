import "dotenv/config";
import request from "supertest";
import app from "../app";
import { clearDatabase, createTestUser, prisma } from "./helpers";

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await clearDatabase();
  await prisma.$disconnect();
});

describe("POST /auth/register", () => {
  it("sukses register user baru", async () => {
    const res = await request(app).post("/auth/register").send({
      name: "Budi Santoso",
      email: "budi@gmail.com",
      password: "Password1",
    });

    expect(res.status).toBe(201);
    expect(res.body.data).toHaveProperty("id");
    expect(res.body.data.email).toBe("budi@gmail.com");
    expect(res.body.data).not.toHaveProperty("password");
    expect(res.body.data.role).toBe("attendee");
  });

  it("gagal kalau email sudah dipakai", async () => {
    await createTestUser({ email: "budi@gmail.com" });

    const res = await request(app).post("/auth/register").send({
      name: "Budi Lain",
      email: "budi@gmail.com",
      password: "Password1",
    });

    expect(res.status).toBe(409);
  });

  it("gagal kalau password lemah", async () => {
    const res = await request(app).post("/auth/register").send({
      name: "Budi Santoso",
      email: "budi2@gmail.com",
      password: "lemah",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Validation error");
  });
});

describe("POST /auth/login", () => {
  it("sukses login dan dapat token", async () => {
    await createTestUser({ email: "budi@gmail.com", password: "Password1" });

    const res = await request(app).post("/auth/login").send({
      email: "budi@gmail.com",
      password: "Password1",
    });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty("token");
    expect(res.body.data).toHaveProperty("user");
  });

  it("gagal kalau password salah", async () => {
    await createTestUser({ email: "budi@gmail.com", password: "Password1" });

    const res = await request(app).post("/auth/login").send({
      email: "budi@gmail.com",
      password: "SalahNih9",
    });

    expect(res.status).toBe(401);
  });

  it("gagal kalau email belum terdaftar", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "tidakada@gmail.com",
      password: "Password1",
    });

    expect(res.status).toBe(401);
  });
});
