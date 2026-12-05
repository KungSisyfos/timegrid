import { Router } from "express";
import { createBooking } from "../controllers/bookingController.js";

export const router = Router();

router.post("/", createBooking);
