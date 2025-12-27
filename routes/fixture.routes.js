import express from "express";
import { Fixture } from "../models/Fixture.models.js";
import { Team } from "../models/Team.models.js";
import { Event } from "../models/Event.models.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();

/* ===============================
   CREATE FIXTURE (ADMIN ONLY)
================================ */
router.post(
  "/",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const {
        event,
        teamA,
        teamB,
        time,
        venue,
        round,
        scorecardType
      } = req.body;

      // 1️⃣ Validate event
      const eventDoc = await Event.findById(event);
      if (!eventDoc) {
        return res.status(404).json({ message: "Event not found" });
      }

      // 2️⃣ Validate teams
      const teamADoc = await Team.findById(teamA);
      const teamBDoc = await Team.findById(teamB);

      if (!teamADoc || !teamBDoc) {
        return res.status(404).json({ message: "Team not found" });
      }

      // 3️⃣ Teams must belong to same event
      if (
        teamADoc.event.toString() !== event ||
        teamBDoc.event.toString() !== event
      ) {
        return res.status(400).json({
          message: "Teams do not belong to this event"
        });
      }

      // 4️⃣ Team A ≠ Team B
      if (teamA === teamB) {
        return res.status(400).json({
          message: "A team cannot play against itself"
        });
      }

      // 5️⃣ Create fixture
      const fixture = await Fixture.create({
        event,
        teamA,
        teamB,
        time,
        venue,
        round,
        scorecardType
      });

      res.status(201).json(fixture);

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

/* ===============================
   GET FIXTURES BY EVENT (PUBLIC)
================================ */
router.get("/event/:eventId", async (req, res) => {
  const fixtures = await Fixture.find({ event: req.params.eventId })
    .populate("teamA", "teamName")
    .populate("teamB", "teamName")
    .sort({ time: 1 });

  res.json(fixtures);
});

export default router;
