import type { Response } from "express";
import z from "zod";
import type { AuthRequest } from "../middleware/authMiddleware.js";
import { prisma } from "../lib/prisma.js";

const availabilityValidation = z.object({
  availability: z.array(
    z
      .object({
        dayOfWeek: z.number().int().min(0).max(6),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().regex(/^\d{2}:\d{2}$/),
      })
      .refine((val) => val.startTime < val.endTime, {
        message: "startTime must be before endTime",
        path: ["endTime"],
      }),
  ),
});

export async function getAvailability(req: AuthRequest, res: Response) {
  if (!req.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const availability = await prisma.availability.findMany({
      where: {
        userId: req.userId,
      },
      orderBy: { dayOfWeek: "asc" },
    });

    return res.json(availability);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function updateAvailability(req: AuthRequest, res: Response) {
  const parsedAvailability = availabilityValidation.safeParse(req.body);

  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (!parsedAvailability.success) {
    const { fieldErrors } = z.flattenError(parsedAvailability.error);
    return res.status(400).json({ errors: fieldErrors });
  }

  const { availability } = parsedAvailability.data;
  try {
    const activeDays = availability.map((item) => item.dayOfWeek);

    await prisma.$transaction([
      prisma.availability.deleteMany({
        where: {
          userId,
          dayOfWeek: { notIn: activeDays },
        },
      }),
      ...availability.map((item) =>
        prisma.availability.upsert({
          where: {
            userId_dayOfWeek: {
              userId,
              dayOfWeek: item.dayOfWeek,
            },
          },
          update: {
            startTime: item.startTime,
            endTime: item.endTime,
          },
          create: {
            userId,
            dayOfWeek: item.dayOfWeek,
            startTime: item.startTime,
            endTime: item.endTime,
          },
        }),
      ),
    ]);

    const updatedAvailability = await prisma.availability.findMany({
      where: { userId },
      orderBy: { dayOfWeek: "asc" },
    });

    return res.json(updatedAvailability);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function getBookings(req: AuthRequest, res: Response) {
  const userId = req.userId;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const bookings = await prisma.booking.findMany({
      where: {
        userId,
      },
      orderBy: {
        startTime: "asc",
      },
    });

    return res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function cancelBooking(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const userId = req.userId;

  if (typeof id !== "string" || !id) {
    return res.status(400).json({ message: "Bad Request" });
  }
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const cancelledBooking = await prisma.booking.updateMany({
      where: { id, userId },
      data: { status: "CANCELLED" },
    });

    if (cancelledBooking.count === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    return res.json({ message: "Booking cancelled" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
