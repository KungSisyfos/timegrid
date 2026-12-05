import type { Request, Response } from "express";
import * as z from "zod";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/index.js";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug is required")
  .max(100, "Slug must be 100 characters of fewer")
  .transform((val) =>
    val
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, ""),
  );
const bookingSchema = z.object({
  slug: slugSchema,
  guestName: z
    .string()
    .min(3, "Name must contain 3 characters or more")
    .max(55, "Name must be 55 characters or fewer"),
  guestEmail: z.email(),
  startTime: z.iso.datetime(),
});

const getSlotSchema = z.object({
  slug: slugSchema,
  date: z.iso.date(),
});

export async function createBooking(req: Request, res: Response) {
  const parsedBooking = bookingSchema.safeParse(req.body);

  if (!parsedBooking.success) {
    const { fieldErrors } = z.flattenError(parsedBooking.error);
    res.status(400).json({ errors: fieldErrors });
    return;
  }

  const { guestName, guestEmail, slug, startTime } = parsedBooking.data;

  try {
    const user = await prisma.user.findUnique({ where: { slug } });
    if (user === null) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const start = new Date(startTime);
    const endTime = new Date(start.getTime() + 30 * 60 * 1000);

    const result = await prisma.booking.create({
      data: {
        userId: user.id,
        guestName,
        guestEmail,
        startTime: start,
        endTime,
      },
    });

    res.status(201).json(result);
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      res.status(409).json({ error: "This time slot is already booked" });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
    console.error(err);
  }
}

export async function getAvailableSlots(req: Request, res: Response) {
  const parsed = getSlotSchema.safeParse({
    slug: req.params.slug,
    date: req.query.date,
  });

  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    res.status(400).json({ errors: fieldErrors });
    return;
  }

  const { slug, date } = parsed.data;

  try {
    const user = await prisma.user.findUnique({ where: { slug } });
    if (user === null) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const dayOfWeek = new Date(date).getUTCDay();

    const availability = await prisma.availability.findUnique({
      where: {
        userId_dayOfWeek: {
          userId: user.id,
          dayOfWeek,
        },
      },
    });

    if (availability === null) {
      res.status(200).json([]);
      return;
    }

    const bookings = await prisma.booking.findMany({
      where: {
        userId: user.id,
        status: "CONFIRMED",
        startTime: {
          gte: new Date(`${date}T00:00:00.000Z`),
          lte: new Date(`${date}T23:59:59.999Z`),
        },
      },
    });

    const bookedTimes = new Set(
      bookings.map((booking) => booking.startTime.toISOString()),
    );

    let current = new Date(`${date}T${availability.startTime}:00.0000Z`);
    const end = new Date(`${date}T${availability.endTime}:00.0000Z`);

    const availableSlots: string[] = [];

    while (current < end) {
      const isoSlot = current.toISOString();
      if (!bookedTimes.has(isoSlot)) {
        availableSlots.push(isoSlot);
      }
      current = new Date(current.getTime() + 30 * 60 * 1000);
    }
    res.status(200).json(availableSlots);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
    console.error(err);
  }
}
