import "dotenv/config";
import request from "supertest";
import app from "../app";
import { clearDatabase, createTestUser, createTestEvent, generateToken, prisma } from "./helpers";

let adminToken: string;
let organizerToken: string;
let organizerId: string;
let attendeeToken: string;

beforeEach(async () => {
  await clearDatabase();

  const admin = await createTestUser({ email: "admin@evently.com", role: "admin" });
  adminToken = generateToken(admin);

  const organizer = await createTestUser({ email: "organizer@gmail.com", role: "organizer" });
  organizerId = organizer.id;
  organizerToken = generateToken(organizer);

  const attendee = await createTestUser({ email: "attendee@gmail.com", role: "attendee" });
  attendeeToken = generateToken(attendee);
});

afterAll(async () => {
  await clearDatabase();
  await prisma.$disconnect();
});

describe("GET /admin/events", () => {
  it("sukses admin lihat semua event termasuk yang belum dipublish", async () => {
    await createTestEvent(organizerId, { isPublished: true });
    await createTestEvent(organizerId, { isPublished: false });

    const res = await request(app)
      .get("/admin/events")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
  });

  it("gagal kalau bukan admin", async () => {
    const res = await request(app)
      .get("/admin/events")
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(res.status).toBe(403);
  });
});

describe("PUT /admin/events/:id", () => {
  it("sukses admin edit event milik organizer lain", async () => {
    const event = await createTestEvent(organizerId);

    const res = await request(app)
      .put(`/admin/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Diedit Sama Admin Nih" });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe("Diedit Sama Admin Nih");
  });
});

describe("DELETE /admin/events/:id", () => {
  it("sukses admin hapus event milik organizer lain", async () => {
    const event = await createTestEvent(organizerId);

    const res = await request(app)
      .delete(`/admin/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message");
  });

  it("gagal kalau bukan admin yang hapus", async () => {
    const event = await createTestEvent(organizerId);

    const res = await request(app)
      .delete(`/admin/events/${event.id}`)
      .set("Authorization", `Bearer ${attendeeToken}`);

    expect(res.status).toBe(403);
  });
});

describe("GET /admin/users", () => {
  it("sukses admin lihat semua user", async () => {
    const res = await request(app)
      .get("/admin/users")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    res.body.data.forEach((u: Record<string, unknown>) => {
      expect(u).not.toHaveProperty("password");
    });
  });

  it("gagal kalau bukan admin", async () => {
    const res = await request(app)
      .get("/admin/users")
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(res.status).toBe(403);
  });
});

describe("PATCH /admin/users/role", () => {
  it("sukses admin ganti role user jadi organizer", async () => {
    const res = await request(app)
      .patch("/admin/users/role")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ email: "attendee@gmail.com", role: "organizer" });

    expect(res.status).toBe(200);
    expect(res.body.data.role).toBe("organizer");
  });

  it("gagal kalau email user tidak ditemukan", async () => {
    const res = await request(app)
      .patch("/admin/users/role")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ email: "siapanih@gmail.com", role: "organizer" });

    expect(res.status).toBe(404);
  });
});
