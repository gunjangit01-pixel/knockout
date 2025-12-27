import express from "express";
import { Team } from "../models/Team.models.js";
import { Event } from "../models/Event.models.js";
import { Hostel } from "../models/Hostel.models.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();


// ===============================
// 1️⃣ REGISTER TEAM (OFFICIAL)
// ===============================
router.post(
  "/",
  protect,
  authorize("official", "admin"),
  async (req, res) => {
    try {
      const { teamName, hostel, category, event } = req.body;

      // 1️⃣ Check event exists
      const eventExists = await Event.findById(event);
      if (!eventExists) {
        return res.status(404).json({ message: "Event not found" });
      }

      // 2️⃣ Check hostel exists
      const hostelExists = await Hostel.findById(hostel);
      if (!hostelExists) {
        return res.status(404).json({ message: "Hostel not found" });
      }

      // 3️⃣ Prevent duplicate team in same event
      const alreadyRegistered = await Team.findOne({
        event,
        hostel,
        category,
      });

      if (alreadyRegistered) {
        return res.status(400).json({
          message: "Team already registered for this event"
        });
      }

      // 4️⃣ Create team
      const team = await Team.create({
        teamName,
        hostel,
        category,
        event,
      });

      res.status(201).json(team);

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);


// ===============================
// 2️⃣ GET ALL TEAMS (ADMIN)
// ===============================
router.get(
  "/",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const teams = await Team.find()
        .populate("hostel", "hostelName")
        .populate("event", "eventName");

      res.json(teams);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);


// ===============================
// 3️⃣ GET TEAMS BY EVENT (PUBLIC)
// ===============================
router.get("/event/:eventId", async (req, res) => {
  try {
    const teams = await Team.find({ event: req.params.eventId })
      .populate("hostel", "hostelName")
      .sort({ teamName: 1 });

    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
