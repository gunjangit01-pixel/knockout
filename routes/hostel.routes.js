import express from "express";
import { Hostel } from "../models/Hostel.models.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

/* =========================
   CREATE HOSTEL (ADMIN)
========================= */
router.post(
  "/",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const hostel = await Hostel.create(req.body);
      res.status(201).json(hostel);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

/* =========================
   GET ALL HOSTELS (PUBLIC)
========================= */
router.get("/", async (req, res) => {
  try {
    const hostels = await Hostel.find();
    res.json(hostels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
