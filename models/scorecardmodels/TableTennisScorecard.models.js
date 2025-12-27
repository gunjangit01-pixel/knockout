import mongoose from "mongoose";

const tableTennisScorecardSchema = new mongoose.Schema(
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

    teamAScore: { type: Number, default: 0 }, // sets won
    teamBScore: { type: Number, default: 0 }, // sets won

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

export const TableTennisScorecard = mongoose.model(
  "TableTennisScorecard",
  tableTennisScorecardSchema
);
