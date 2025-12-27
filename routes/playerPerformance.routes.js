import express from "express";
import { Event } from "../models/Event.models.js";
import { Fixture } from "../models/Fixture.models.js";
import { PlayerPerformance } from "../models/PlayerPerformance.models.js";

// Scorecards
import { CricketScorecard } from "../models/scorecardmodels/CricketScorecard.models.js";
import { FootballScorecard } from "../models/scorecardmodels/FootballScorecard.models.js";
import { BasketballScorecard } from "../models/scorecardmodels/BasketballScorecard.models.js";
import { VolleyballScorecard } from "../models/scorecardmodels/VolleyballScorecard.models.js";
import { BadmintonScorecard } from "../models/scorecardmodels/BadmintonScorecard.models.js";
import { TableTennisScorecard } from "../models/scorecardmodels/TableTennisScorecard.models.js";
import { ChessScorecard } from "../models/scorecardmodels/ChessScorecard.models.js";
import { KhoKhoScorecard } from "../models/scorecardmodels/KhoKhoScorecard.models.js";
import { TugOfWarScorecard } from "../models/scorecardmodels/TugOfWarScorecard.models.js";

const router = express.Router();

/* =====================================================
   GENERIC EVENT OVERVIEW (ALL SPORTS)
===================================================== */
router.get("/:sport/:eventId", async (req, res) => {
  try {
    const { sport, eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // All fixtures of this event
    const fixtures = await Fixture.find({ event: eventId })
      .populate("teamA", "teamName")
      .populate("teamB", "teamName")
      .populate("winner", "teamName")
      .sort({ time: 1 });

    // Select correct scorecard model
    const scorecardMap = {
      cricket: CricketScorecard,
      football: FootballScorecard,
      basketball: BasketballScorecard,
      volleyball: VolleyballScorecard,
      badminton: BadmintonScorecard,
      tabletennis: TableTennisScorecard,
      chess: ChessScorecard,
      khokho: KhoKhoScorecard,
      tugofwar: TugOfWarScorecard,
    };

    const ScorecardModel = scorecardMap[sport];
    if (!ScorecardModel) {
      return res.status(400).json({ message: "Unsupported sport" });
    }

    // Completed matches
    const completedMatches = await ScorecardModel.find({
      event: eventId,
      status: "completed",
    }).populate("winner", "teamName");

    // Top players (generic)
    const topPlayers = await PlayerPerformance.find({
      event: eventId,
      sport: sport,
    })
      .sort({
        runs: -1,
        goals: -1,
        points: -1,
      })
      .limit(10)
      .populate("player", "playerName")
      .populate("team", "teamName");

    res.json({
      event,
      fixtures,
      completedMatches,
      topPlayers,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
