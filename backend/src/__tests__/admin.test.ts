import "dotenv/config";
import { describe, it, beforeEach, afterAll, expect } from "vitest";
import request from "supertest";
import { app } from "../app.js";
import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";

async function loginAndGetToken(email: string, password: string) {
  const login = await request(app).post("/api/auth/login").send({
    email,
    password,
  });

  return login.body.token;
}

describe("TimeGrid Admin API", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany({
      where: {
        slug: "admin-test-host",
      },
    });

    await prisma.user.create({
      data: {
        slug: "admin-test-host",
        email: "admin-test@timegrid.se",
        name: "Test Host",
        availability: {
          create: {
            dayOfWeek: 4,
            startTime: "09:00",
            endTime: "12:00",
          },
        },
        passwordHash: await bcrypt.hash("secret123", 10),
      },
    });
  });

  it("should reject wrong password", async () => {
    const badRes = await request(app).post("/api/auth/login").send({
      email: "admin-test@timegrid.se",
      password: "wrong-password",
    });

    expect(badRes.status).toBe(401);
  });

  it("should accept the right password", async () => {
    const okRes = await request(app).post("/api/auth/login").send({
      email: "admin-test@timegrid.se",
      password: "secret123",
    });

    expect(okRes.status).toBe(200);
    expect(typeof okRes.body.token).toBe("string");
  });

  it("should not return availabilities without login", async () => {
    const badRes = await request(app).put("/api/admin/availability");

    expect(badRes.status).toBe(401);
  });

  it("should remove availability on chosen day and return remaining days", async () => {
    const token = await loginAndGetToken("admin-test@timegrid.se", "secret123");

    const okRes = await request(app)
      .put("/api/admin/availability")
      .set("Authorization", `Bearer ${token}`)
      .send({
        availability: [{ dayOfWeek: 1, startTime: "08:00", endTime: "16:00" }],
      });

    expect(okRes.status).toBe(200);
    expect(okRes.body).toHaveLength(1);
    expect(okRes.body[0].dayOfWeek).toBe(1);
  });

  it("should cancel bookings", async () => {
    const token = await loginAndGetToken("admin-test@timegrid.se", "secret123");

    const host = await prisma.user.findUnique({
      where: { slug: "admin-test-host" },
    });

    const booking = await prisma.booking.create({
      data: {
        userId: host!.id,
        guestName: "Guest",
        guestEmail: "guest@example.com",
        startTime: new Date("2026-12-20T09:00:00Z"),
        endTime: new Date("2026-12-20T09:30:00Z"),
      },
    });

    const cancelledRes = await request(app)
      .patch(`/api/admin/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    const cancelledBooking = await prisma.booking.findUnique({
      where: { id: booking.id },
    });

    expect(cancelledRes.status).toBe(200);
    expect(cancelledBooking?.status).toBe("CANCELLED");
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        slug: "admin-test-host",
      },
    });

    await prisma.$disconnect();
  });
});
