import "dotenv/config";
import request from "supertest";
import app from "../app";
import { clearDatabase, createTestUser, createTestEvent, generateToken, prisma } from "./helpers";

let organizerToken: string;
let organizerId: string;
let attendeeToken: string;

const getBesok = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
};

const eventPayload = () => ({
  title: "Seminar UI/UX Design 2026",
  description: "seminar tentang desain ui ux yang baik dan benar untuk pemula.",
  location: "Yogyakarta",
  date: getBesok(),
  price: 75000,
  maxAttendees: 100,
  category: "seminar",
});

beforeEach(async () => {
  await clearDatabase();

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

describe("GET /events", () => {
  it("sukses ambil semua event yang published", async () => {
    await createTestEvent(organizerId, { isPublished: true });
    await createTestEvent(organizerId, { isPublished: false });

    const res = await request(app).get("/events");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(1);
  });
});

describe("GET /events/:id", () => {
  it("sukses dapat detail event berdasarkan id", async () => {
    const event = await createTestEvent(organizerId, { isPublished: true });

    const res = await request(app).get(`/events/${event.id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(event.id);
  });

  it("gagal kalau event tidak ditemukan", async () => {
    const res = await request(app).get("/events/id-asal-asalan");

    expect(res.status).toBe(404);
  });
});

describe("POST /events", () => {
  it("sukses organizer buat event baru", async () => {
    const res = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send(eventPayload());

    expect(res.status).toBe(201);
    expect(res.body.data).toHaveProperty("id");
    expect(res.body.data.isPublished).toBe(false);
  });

  it("gagal kalau tidak kirim token", async () => {
    const res = await request(app).post("/events").send(eventPayload());

    expect(res.status).toBe(401);
  });

  it("gagal kalau role bukan organizer", async () => {
    const res = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${attendeeToken}`)
      .send(eventPayload());

    expect(res.status).toBe(403);
  });

  it("gagal kalau tanggal sudah lewat", async () => {
    const res = await request(app)
      .post("/events")
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({ ...eventPayload(), date: "2020-05-10" });

    expect(res.status).toBe(400);
  });
});

describe("PUT /events/:id", () => {
  it("sukses organizer edit event miliknya", async () => {
    const event = await createTestEvent(organizerId);

    const res = await request(app)
      .put(`/events/${event.id}`)
      .set("Authorization", `Bearer ${organizerToken}`)
      .send({ title: "Judul Yang Sudah Diupdate" });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe("Judul Yang Sudah Diupdate");
  });

  it("gagal kalau edit event punya organizer lain", async () => {
    const organizer2 = await createTestUser({ email: "organizer2@gmail.com", role: "organizer" });
    const token2 = generateToken(organizer2);
    const event = await createTestEvent(organizerId);

    const res = await request(app)
      .put(`/events/${event.id}`)
      .set("Authorization", `Bearer ${token2}`)
      .send({ title: "Mau Ngambil Event Orang" });

    expect(res.status).toBe(403);
  });
});

describe("DELETE /events/:id", () => {
  it("sukses organizer hapus event miliknya", async () => {
    const event = await createTestEvent(organizerId);

    const res = await request(app)
      .delete(`/events/${event.id}`)
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message");
  });

  it("gagal hapus event yang tidak ada", async () => {
    const res = await request(app)
      .delete("/events/id-yang-ga-ada")
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(res.status).toBe(404);
  });
});

describe("PATCH /events/:id/publish", () => {
  it("sukses organizer publish event miliknya", async () => {
    const event = await createTestEvent(organizerId);

    const res = await request(app)
      .patch(`/events/${event.id}/publish`)
      .set("Authorization", `Bearer ${organizerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.isPublished).toBe(true);
  });

  it("gagal publish kalau tidak ada token", async () => {
    const event = await createTestEvent(organizerId);

    const res = await request(app).patch(`/events/${event.id}/publish`);

    expect(res.status).toBe(401);
  });
});
