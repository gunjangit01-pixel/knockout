import mongoose from "mongoose";

const battingSchema = new mongoose.Schema({
  player: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Player",
    required: true,
  },
  runs: Number,
  balls: Number,
  fours: Number,
  sixes: Number,
});

const bowlingSchema = new mongoose.Schema({
  player: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Player",
    required: true,
  },
  overs: Number,
  runsConceded: Number,
  wickets: Number,
});

const inningsSchema = new mongoose.Schema({
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Team",
    required: true,
  },
  runs: Number,
  wickets: Number,
  overs: Number,
  batting: [battingSchema],
  bowling: [bowlingSchema],
});

const cricketScorecardSchema = new mongoose.Schema(
  {
    fixture: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Fixture",
      required: true,
      unique: true,
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    innings: [inningsSchema],

    status: {
      type: String,
      enum: ["ongoing", "completed"],
      default: "ongoing",
    },

    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
    },

    resultText: String,
  },
  { timestamps: true }
);

export const CricketScorecard = mongoose.model(
  "CricketScorecard",
  cricketScorecardSchema
);
