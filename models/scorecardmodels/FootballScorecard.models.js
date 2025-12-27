import mongoose from "mongoose";

const goalSchema = new mongoose.Schema({
  player: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Player",
    required: true,
  },
  minute: Number,
});

const footballScorecardSchema = new mongoose.Schema(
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

    teamAScore: { type: Number, default: 0 },
    teamBScore: { type: Number, default: 0 },

    goals: [goalSchema],

    status: {
      type: String,
      enum: ["ongoing", "completed"],
      default: "ongoing",
    },

    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
    },
  },
  { timestamps: true }
);

export const FootballScorecard = mongoose.model(
  "FootballScorecard",
  footballScorecardSchema
);
