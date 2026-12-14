import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { Request, Response } from "express";
import z from "zod";
import { prisma } from "../lib/prisma.js";

const validateAuth = z.object({
  email: z.email(),
  password: z.string().min(3),
});

export async function login(req: Request, res: Response) {
  const parsedResult = validateAuth.safeParse(req.body);

  if (!parsedResult.success) {
    const { fieldErrors } = z.flattenError(parsedResult.error);
    return res.status(400).json({ errors: fieldErrors });
  }

  const { email, password } = parsedResult.data;

  try {
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const result = await bcrypt.compare(password, user.passwordHash);

    if (!result) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET as string,
      { expiresIn: "1d" },
    );

    return res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
}
