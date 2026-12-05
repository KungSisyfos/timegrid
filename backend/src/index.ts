import "dotenv/config";
import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import { router as bookingRouter } from "./routes/bookingRoutes.js";
import { router as slotRouter } from "./routes/slotRoutes.js";

const app: Express = express();

const port = process.env.PORT || 4000;

app.use(express.json());
app.use(cors());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
  });
});

app.use("/api/bookings", bookingRouter);
app.use("/api/slots", slotRouter);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
