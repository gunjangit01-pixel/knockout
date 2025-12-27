import mongoose from "mongoose";

const khoKhoScorecardSchema = new mongoose.Schema(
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

    teamAScore: { type: Number, default: 0 }, // points
    teamBScore: { type: Number, default: 0 }, // points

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

export const KhoKhoScorecard = mongoose.model(
  "KhoKhoScorecard",
  khoKhoScorecardSchema
);
