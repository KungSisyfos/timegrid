import { describe, it, beforeEach, afterAll, expect } from "vitest";
import request from "supertest";
import { app } from "../app.js";
import { prisma } from "../lib/prisma.js";

describe("TimeGrid Booking API", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany({
      where: {
        slug: "test-host",
      },
    });

    await prisma.user.create({
      data: {
        slug: "test-host",
        email: "test@timegrid.se",
        name: "Test Host",
        availability: {
          create: {
            dayOfWeek: 4,
            startTime: "09:00",
            endTime: "12:00",
          },
        },
      },
    });
  });

  it("should book a time for user with the right time", async () => {
    const bookingRes = await request(app).post("/api/bookings").send({
      slug: "test-host",
      guestName: "Kalle Test",
      guestEmail: "kalle@test.se",
      startTime: "2026-12-10T09:00:00.000Z",
    });

    const res = await request(app).get("/api/slots/test-host?date=2026-12-10");

    expect(bookingRes.status).toBe(201);
    expect(res.body).not.toContain("2026-12-10T09:00:00.000Z");
  });

  it("should not be possible to book the same time at the same time", async () => {
    const req1 = request(app).post("/api/bookings").send({
      slug: "test-host",
      guestName: "Kalle Test",
      guestEmail: "kalle@test.se",
      startTime: "2026-12-10T09:00:00.000Z",
    });

    const req2 = request(app).post("/api/bookings").send({
      slug: "test-host",
      guestName: "Kalle Test2",
      guestEmail: "kalle2@test.se",
      startTime: "2026-12-10T09:00:00.000Z",
    });

    const [res1, res2] = await Promise.all([req1, req2]);

    expect([res1.status, res2.status]).toEqual(
      expect.arrayContaining([201, 409]),
    );
  });

  it("should deny invaild address from creating a booking", async () => {
    const res = await request(app).post("/api/bookings").send({
      slug: "test-host",
      guestName: "Kalle Test",
      guestEmail: "not-an-email",
      startTime: "2026-12-10T09:00:00.000Z",
    });

    expect(res.status).toBe(400);
  });

  it("should deny non-existent slug", async () => {
    const res = await request(app).get("/api/slots/no-host?date=2026-12-10");

    expect(res.status).toBe(404);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        slug: "test-host",
      },
    });

    await prisma.$disconnect();
  });
});
