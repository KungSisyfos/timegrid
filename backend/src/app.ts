import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import { router as bookingRouter } from "./routes/bookingRoutes.js";
import { router as slotRouter } from "./routes/slotRoutes.js";
import { router as authRouter } from "./routes/authRoutes.js";
import { router as adminRouter } from "./routes/adminRoutes.js";

export const app: Express = express();
app.use(express.json());
app.use(cors());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
  });
});

app.use("/api/admin", adminRouter);
app.use("/api/bookings", bookingRouter);
app.use("/api/auth", authRouter);
app.use("/api/slots", slotRouter);
