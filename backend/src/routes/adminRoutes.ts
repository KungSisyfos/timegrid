import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  cancelBooking,
  getAvailability,
  getBookings,
  updateAvailability,
} from "../controllers/adminController.js";

export const router = Router();

router.use(authMiddleware);

router.get("/availability", getAvailability);
router.put("/availability", updateAvailability);
router.get("/bookings", getBookings);
router.patch("/bookings/:id/cancel", cancelBooking);
