import express from "express";
import { Event } from "../models/Event.models.js";
import { Team } from "../models/Team.models.js";
import { Fixture } from "../models/Fixture.models.js";
import { PointsTable } from "../models/PointsTable.models.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();


// ==========================
// 1️⃣ CREATE EVENT (ADMIN)
// ==========================
router.post(
  "/",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const event = await Event.create(req.body);
      res.status(201).json(event);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);


// ==========================
// 2️⃣ GET ALL EVENTS (PUBLIC)
// ==========================
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================
// 3️⃣ GET SINGLE EVENT (PUBLIC)
// ==========================
router.get("/:eventId", async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================
// 4️⃣ GET TEAMS OF AN EVENT
// ==========================
router.get("/:eventId/teams", async (req, res) => {
  try {
    const teams = await Team.find({ event: req.params.eventId })
      .populate("hostel", "hostelName")
      .sort({ teamName: 1 });

    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================
// 5️⃣ GET FIXTURES OF EVENT
// ==========================
router.get("/:eventId/fixtures", async (req, res) => {
  try {
    const fixtures = await Fixture.find({ event: req.params.eventId })
      .populate("teamA", "teamName")
      .populate("teamB", "teamName")
      .sort({ time: 1 });

    res.json(fixtures);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================
// 6️⃣ GET POINTS TABLE
// ==========================
router.get("/:eventId/points-table", async (req, res) => {
  try {
    const table = await PointsTable.find({ event: req.params.eventId })
      .populate("team", "teamName")
      .sort({ points: -1 });

    res.json(table);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================
// 7️⃣ EVENT OVERVIEW (POWER)
// ==========================
router.get("/:eventId/overview", async (req, res) => {
  try {
    const eventId = req.params.eventId;

    const event = await Event.findById(eventId);
    const teams = await Team.find({ event: eventId });
    const fixtures = await Fixture.find({ event: eventId });
    const pointsTable = await PointsTable.find({ event: eventId });

    res.json({
      event,
      teams,
      fixtures,
      pointsTable
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
