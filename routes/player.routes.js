import express from "express";
import { Player } from "../models/Players.models.js";
import { Team } from "../models/Team.models.js";
import { Event } from "../models/Event.models.js";
import { protect, authorize } from "../middleware/auth.middleware.js";

const router = express.Router();


// =================================
// 1️⃣ ADD PLAYER TO TEAM
// =================================
router.post(
  "/",
  protect,
  authorize("official", "admin"),
  async (req, res) => {
    try {
      const { playerName, phoneNumber, studentId, position, team } = req.body;

      // 1️⃣ Check team exists
      const teamDoc = await Team.findById(team);
      if (!teamDoc) {
        return res.status(404).json({ message: "Team not found" });
      }

      // 2️⃣ Find event to get playersPerTeam
      const event = await Event.findById(teamDoc.event);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      // 3️⃣ Count existing players in team
      const playerCount = await Player.countDocuments({ team });

      if (playerCount >= event.playersPerTeam) {
        return res.status(400).json({
          message: `Maximum ${event.playersPerTeam} players allowed for this team`
        });
      }

      // 4️⃣ Prevent duplicate student ID in same team
      const duplicate = await Player.findOne({ team, studentId });
      if (duplicate) {
        return res.status(400).json({
          message: "Player with this student ID already exists in the team"
        });
      }

      // 5️⃣ Create player
      const player = await Player.create({
        playerName,
        phoneNumber,
        studentId,
        position,
        team
      });

      res.status(201).json(player);

    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);


// =================================
// 2️⃣ GET PLAYERS OF A TEAM (PUBLIC)
// =================================
router.get("/team/:teamId", async (req, res) => {
  try {
    const players = await Player.find({ team: req.params.teamId })
      .sort({ playerName: 1 });

    res.json(players);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
