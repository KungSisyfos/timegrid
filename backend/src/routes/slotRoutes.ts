import { Router } from "express";
import { getAvailableSlots } from "../controllers/bookingController.js";

export const router = Router();

router.get("/:slug", getAvailableSlots);
