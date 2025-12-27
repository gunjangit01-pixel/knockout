import express from "express";
import mongoose from "mongoose";
import { io } from "../server.js";
import { protect, authorize } from "../middleware/auth.middleware.js";
import { Fixture } from "../models/Fixture.models.js";
import { Player } from "../models/Players.models.js";
import { FootballScorecard } from "../models/scorecardmodels/FootballScorecard.models.js";
import { PlayerPerformance } from "../models/PlayerPerformance.models.js";
import { CricketScorecard } from "../models/scorecardmodels/CricketScorecard.models.js";
import { BasketballScorecard } from "../models/scorecardmodels/BasketballScorecard.models.js";
import { BadmintonScorecard } from "../models/scorecardmodels/BadmintonScorecard.models.js";
import { VolleyballScorecard } from "../models/scorecardmodels/VolleyballScorecard.models.js";
import { ChessScorecard } from "../models/scorecardmodels/ChessScorecard.models.js";
import { TableTennisScorecard } from "../models/scorecardmodels/TableTennisScorecard.models.js";
import { TugOfWarScorecard } from "../models/scorecardmodels/TugOfWarScorecard.models.js";
import { KhoKhoScorecard } from "../models/scorecardmodels/KhoKhoScorecard.models.js";

const router = express.Router();

// ================================
// FOOTBALL SCORECARD ROUTES
// ================================
router.post(
  "/football/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "football")
      return res.status(400).json({ message: "Invalid football fixture" });

    const existing = await FootballScorecard.findOne({ fixture: fixture._id });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await FootballScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/football/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    try {
      const { fixtureId } = req.params;
      const { teamAScore, teamBScore, goals, status } = req.body;

      // ✅ ObjectId validation
      if (!mongoose.Types.ObjectId.isValid(fixtureId)) {
        return res.status(400).json({ message: "Invalid fixture ID" });
      }

      const scorecard = await FootballScorecard.findOne({
        fixture: fixtureId,
      });

      if (!scorecard) {
        return res.status(404).json({ message: "Scorecard not found" });
      }

      // ✅ Update fields safely
      if (teamAScore !== undefined) scorecard.teamAScore = teamAScore;
      if (teamBScore !== undefined) scorecard.teamBScore = teamBScore;
      if (goals) scorecard.goals = goals;
      if (status) scorecard.status = status;

      // ✅ Match completion logic
      if (status === "completed") {
        const fixture = await Fixture.findById(scorecard.fixture);

        if (
          scorecard.teamAScore !== undefined &&
          scorecard.teamBScore !== undefined
        ) {
          scorecard.winner =
            scorecard.teamAScore > scorecard.teamBScore
              ? fixture.teamA
              : fixture.teamB;
        }

        await Fixture.findByIdAndUpdate(scorecard.fixture, {
          status: "completed",
          winner: scorecard.winner,
        });

        // ✅ PLAYER PERFORMANCE (FOOTBALL)
        for (const g of goals || []) {
          const playerDoc = await Player.findById(g.player);
          if (!playerDoc) continue;

          await PlayerPerformance.findOneAndUpdate(
            { fixture: scorecard.fixture, player: g.player },
            {
              event: scorecard.event,
              fixture: scorecard.fixture,
              team: playerDoc.team,
              player: g.player,
              sport: "football",
              $inc: { goals: 1 },
            },
            { upsert: true }
          );
        }
      }

      await scorecard.save();

      // 🔴 LIVE FOOTBALL SCORE EMIT (CORRECT)
      io.to(scorecard.fixture.toString()).emit("footballScoreUpdate", {
        fixtureId: scorecard.fixture,
        teamAScore: scorecard.teamAScore,
        teamBScore: scorecard.teamBScore,
        goals: scorecard.goals,
        status: scorecard.status,
      });

      res.json(scorecard);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

router.get("/football/:fixtureId", async (req, res) => {
  const scorecard = await FootballScorecard.findOne({
    fixture: req.params.fixtureId,
  })
    .populate("winner", "teamName")
    .populate("goals.player", "playerName");

  res.json(scorecard);
});
// ================================
// CRICKET SCORECARD ROUTES
// ================================
router.post(
  "/cricket/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "cricket")
      return res.status(400).json({ message: "Invalid cricket fixture" });

    const existing = await CricketScorecard.findOne({ fixture: fixture._id });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await CricketScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
      innings: [],
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/cricket/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const { innings, status } = req.body;

    const scorecard = await CricketScorecard.findOne({
      fixture: req.params.fixtureId,
    });
    if (!scorecard)
      return res.status(404).json({ message: "Scorecard not found" });

    if (innings) scorecard.innings = innings;
    if (status) scorecard.status = status;

    if (status === "completed" && innings.length >= 2) {
      const first = innings[0];
      const second = innings[1];

      if (first.runs > second.runs) {
        scorecard.winner = first.team;
        scorecard.resultText = `Won by ${first.runs - second.runs} runs`;
      } else {
        scorecard.winner = second.team;
        scorecard.resultText = `Won by ${10 - second.wickets} wickets`;
      }

      await Fixture.findByIdAndUpdate(scorecard.fixture, {
        status: "completed",
        winner: scorecard.winner,
      });

      // PLAYER PERFORMANCE (CRICKET)
      for (const inn of innings) {
        for (const bat of inn.batting || []) {
          await PlayerPerformance.findOneAndUpdate(
            { fixture: scorecard.fixture, player: bat.player },
            {
              event: scorecard.event,
              fixture: scorecard.fixture,
              team: inn.team,
              player: bat.player,
              sport: "cricket",
              runs: bat.runs,
              balls: bat.balls,
              fours: bat.fours,
              sixes: bat.sixes,
            },
            { upsert: true }
          );
        }

        for (const bowl of inn.bowling || []) {
          await PlayerPerformance.findOneAndUpdate(
            { fixture: scorecard.fixture, player: bowl.player },
            {
              event: scorecard.event,
              fixture: scorecard.fixture,
              team: inn.team,
              player: bowl.player,
              sport: "cricket",
              overs: bowl.overs,
              wickets: bowl.wickets,
              runsConceded: bowl.runsConceded,
            },
            { upsert: true }
          );
        }
      }
    }

    await scorecard.save();
    res.json(scorecard);
  }
);

router.get("/cricket/:fixtureId", async (req, res) => {
  const scorecard = await CricketScorecard.findOne({
    fixture: req.params.fixtureId,
  })
    .populate("innings.team", "teamName")
    .populate("innings.batting.player", "playerName")
    .populate("innings.bowling.player", "playerName")
    .populate("winner", "teamName");

  res.json(scorecard);
});
// ================================
// BASKETBALL SCORECARD ROUTES
// ================================
router.post(
  "/basketball/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "basketball")
      return res.status(400).json({ message: "Invalid basketball fixture" });

    const existing = await BasketballScorecard.findOne({
      fixture: fixture._id,
    });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await BasketballScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/basketball/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const { teamAScore, teamBScore, quarters, playerStats, status } = req.body;

    const scorecard = await BasketballScorecard.findOne({
      fixture: req.params.fixtureId,
    });
    if (!scorecard)
      return res.status(404).json({ message: "Scorecard not found" });

    if (teamAScore !== undefined) scorecard.teamAScore = teamAScore;
    if (teamBScore !== undefined) scorecard.teamBScore = teamBScore;
    if (quarters) scorecard.quarters = quarters;
    if (status) scorecard.status = status;

    if (status === "completed") {
      const fixture = await Fixture.findById(scorecard.fixture);

      scorecard.winner =
        teamAScore > teamBScore ? fixture.teamA : fixture.teamB;

      await Fixture.findByIdAndUpdate(scorecard.fixture, {
        status: "completed",
        winner: scorecard.winner,
      });

      // PLAYER PERFORMANCE (BASKETBALL)
      for (const ps of playerStats || []) {
        const playerDoc = await Player.findById(ps.player);
        if (!playerDoc) continue;

        await PlayerPerformance.findOneAndUpdate(
          { fixture: scorecard.fixture, player: ps.player },
          {
            event: scorecard.event,
            fixture: scorecard.fixture,
            team: playerDoc.team,
            player: ps.player,
            sport: "basketball",
            points: ps.points || 0,
            fouls: ps.fouls || 0,
          },
          { upsert: true }
        );
      }
    }

    await scorecard.save();
    res.json(scorecard);
  }
);

router.get("/basketball/:fixtureId", async (req, res) => {
  const scorecard = await BasketballScorecard.findOne({
    fixture: req.params.fixtureId,
  }).populate("winner", "teamName");

  res.json(scorecard);
});
// ================================
// VOLLEYBALL SCORECARD ROUTES
// ================================
router.post(
  "/volleyball/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "volleyball")
      return res.status(400).json({ message: "Invalid volleyball fixture" });

    const existing = await VolleyballScorecard.findOne({
      fixture: fixture._id,
    });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await VolleyballScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/volleyball/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const { teamAScore, teamBScore, playerStats, status } = req.body;

    const scorecard = await VolleyballScorecard.findOne({
      fixture: req.params.fixtureId,
    });
    if (!scorecard)
      return res.status(404).json({ message: "Scorecard not found" });

    if (teamAScore !== undefined) scorecard.teamAScore = teamAScore;
    if (teamBScore !== undefined) scorecard.teamBScore = teamBScore;
    if (status) scorecard.status = status;

    if (status === "completed") {
      const fixture = await Fixture.findById(scorecard.fixture);

      scorecard.winner =
        teamAScore > teamBScore ? fixture.teamA : fixture.teamB;

      await Fixture.findByIdAndUpdate(scorecard.fixture, {
        status: "completed",
        winner: scorecard.winner,
      });

      // PLAYER PERFORMANCE (VOLLEYBALL)
      for (const ps of playerStats || []) {
        const playerDoc = await Player.findById(ps.player);
        if (!playerDoc) continue;

        await PlayerPerformance.findOneAndUpdate(
          { fixture: scorecard.fixture, player: ps.player },
          {
            event: scorecard.event,
            fixture: scorecard.fixture,
            team: playerDoc.team,
            player: ps.player,
            sport: "volleyball",
            points: ps.points || 0,
          },
          { upsert: true }
        );
      }
    }

    await scorecard.save();
    res.json(scorecard);
  }
);

router.get("/volleyball/:fixtureId", async (req, res) => {
  const scorecard = await VolleyballScorecard.findOne({
    fixture: req.params.fixtureId,
  }).populate("winner", "teamName");

  res.json(scorecard);
});
// ================================
// BADMINTON SCORECARD ROUTES
// ================================
router.post(
  "/badminton/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "badminton")
      return res.status(400).json({ message: "Invalid badminton fixture" });

    const existing = await BadmintonScorecard.findOne({
      fixture: fixture._id,
    });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await BadmintonScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/badminton/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const { teamAScore, teamBScore, status } = req.body;

    const scorecard = await BadmintonScorecard.findOne({
      fixture: req.params.fixtureId,
    });
    if (!scorecard)
      return res.status(404).json({ message: "Scorecard not found" });

    if (teamAScore !== undefined) scorecard.teamAScore = teamAScore;
    if (teamBScore !== undefined) scorecard.teamBScore = teamBScore;
    if (status) scorecard.status = status;

    if (status === "completed") {
      const fixture = await Fixture.findById(scorecard.fixture);

      scorecard.winner =
        teamAScore > teamBScore ? fixture.teamA : fixture.teamB;

      await Fixture.findByIdAndUpdate(scorecard.fixture, {
        status: "completed",
        winner: scorecard.winner,
      });
    }

    await scorecard.save();
    res.json(scorecard);
  }
);

router.get("/badminton/:fixtureId", async (req, res) => {
  const scorecard = await BadmintonScorecard.findOne({
    fixture: req.params.fixtureId,
  }).populate("winner", "teamName");

  res.json(scorecard);
});
// ================================
// TABLE TENNIS SCORECARD ROUTES
// ================================
router.post(
  "/tabletennis/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "tabletennis")
      return res.status(400).json({ message: "Invalid table tennis fixture" });

    const existing = await TableTennisScorecard.findOne({
      fixture: fixture._id,
    });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await TableTennisScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/tabletennis/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const { teamAScore, teamBScore, status } = req.body;

    const scorecard = await TableTennisScorecard.findOne({
      fixture: req.params.fixtureId,
    });
    if (!scorecard)
      return res.status(404).json({ message: "Scorecard not found" });

    if (teamAScore !== undefined) scorecard.teamAScore = teamAScore;
    if (teamBScore !== undefined) scorecard.teamBScore = teamBScore;
    if (status) scorecard.status = status;

    if (status === "completed") {
      const fixture = await Fixture.findById(scorecard.fixture);

      scorecard.winner =
        teamAScore > teamBScore ? fixture.teamA : fixture.teamB;

      await Fixture.findByIdAndUpdate(scorecard.fixture, {
        status: "completed",
        winner: scorecard.winner,
      });
    }

    await scorecard.save();
    res.json(scorecard);
  }
);

router.get("/tabletennis/:fixtureId", async (req, res) => {
  const scorecard = await TableTennisScorecard.findOne({
    fixture: req.params.fixtureId,
  }).populate("winner", "teamName");

  res.json(scorecard);
});
// ================================
// CHESS SCORECARD ROUTES
// ================================
router.post(
  "/chess/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "chess")
      return res.status(400).json({ message: "Invalid chess fixture" });

    const existing = await ChessScorecard.findOne({
      fixture: fixture._id,
    });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await ChessScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/chess/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const { result } = req.body;

    const scorecard = await ChessScorecard.findOne({
      fixture: req.params.fixtureId,
    });
    if (!scorecard)
      return res.status(404).json({ message: "Scorecard not found" });

    const fixture = await Fixture.findById(scorecard.fixture);

    scorecard.result = result;

    if (result === "teamA") scorecard.winner = fixture.teamA;
    else if (result === "teamB") scorecard.winner = fixture.teamB;
    else scorecard.winner = null; // draw

    await Fixture.findByIdAndUpdate(scorecard.fixture, {
      status: "completed",
      winner: scorecard.winner,
    });

    await scorecard.save();
    res.json(scorecard);
  }
);

router.get("/chess/:fixtureId", async (req, res) => {
  const scorecard = await ChessScorecard.findOne({
    fixture: req.params.fixtureId,
  }).populate("winner", "teamName");

  res.json(scorecard);
});
// ================================
// TUG OF WAR SCORECARD ROUTES
// ================================
router.post(
  "/tugofwar/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "tugofwar")
      return res.status(400).json({ message: "Invalid tug of war fixture" });

    const existing = await TugOfWarScorecard.findOne({
      fixture: fixture._id,
    });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await TugOfWarScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/tugofwar/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const { teamAScore, teamBScore, status } = req.body;

    const scorecard = await TugOfWarScorecard.findOne({
      fixture: req.params.fixtureId,
    });
    if (!scorecard)
      return res.status(404).json({ message: "Scorecard not found" });

    if (teamAScore !== undefined) scorecard.teamAScore = teamAScore;
    if (teamBScore !== undefined) scorecard.teamBScore = teamBScore;
    if (status) scorecard.status = status;

    if (status === "completed") {
      const fixture = await Fixture.findById(scorecard.fixture);

      scorecard.winner =
        teamAScore > teamBScore ? fixture.teamA : fixture.teamB;

      await Fixture.findByIdAndUpdate(scorecard.fixture, {
        status: "completed",
        winner: scorecard.winner,
      });
    }

    await scorecard.save();
    res.json(scorecard);
  }
);

router.get("/tugofwar/:fixtureId", async (req, res) => {
  const scorecard = await TugOfWarScorecard.findOne({
    fixture: req.params.fixtureId,
  }).populate("winner", "teamName");

  res.json(scorecard);
});
// ================================
// KHO-KHO SCORECARD ROUTES
// ================================
router.post(
  "/khokho/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const fixture = await Fixture.findById(req.params.fixtureId);
    if (!fixture || fixture.scorecardType !== "khokho")
      return res.status(400).json({ message: "Invalid kho-kho fixture" });

    const existing = await KhoKhoScorecard.findOne({
      fixture: fixture._id,
    });
    if (existing)
      return res.status(400).json({ message: "Scorecard already exists" });

    const scorecard = await KhoKhoScorecard.create({
      fixture: fixture._id,
      event: fixture.event,
    });

    res.status(201).json(scorecard);
  }
);

router.put(
  "/khokho/:fixtureId",
  protect,
  authorize("admin", "official"),
  async (req, res) => {
    const { teamAScore, teamBScore, status } = req.body;

    const scorecard = await KhoKhoScorecard.findOne({
      fixture: req.params.fixtureId,
    });
    if (!scorecard)
      return res.status(404).json({ message: "Scorecard not found" });

    if (teamAScore !== undefined) scorecard.teamAScore = teamAScore;
    if (teamBScore !== undefined) scorecard.teamBScore = teamBScore;
    if (status) scorecard.status = status;

    if (status === "completed") {
      const fixture = await Fixture.findById(scorecard.fixture);

      scorecard.winner =
        teamAScore > teamBScore ? fixture.teamA : fixture.teamB;

      await Fixture.findByIdAndUpdate(scorecard.fixture, {
        status: "completed",
        winner: scorecard.winner,
      });
    }

    await scorecard.save();
    res.json(scorecard);
  }
);

router.get("/khokho/:fixtureId", async (req, res) => {
  const scorecard = await KhoKhoScorecard.findOne({
    fixture: req.params.fixtureId,
  }).populate("winner", "teamName");

  res.json(scorecard);
});
export default router;
