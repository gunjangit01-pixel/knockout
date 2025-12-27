import mongoose from "mongoose";

const chessScorecardSchema = new mongoose.Schema(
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

    result: {
      type: String,
      enum: ["teamA", "teamB", "draw"],
    },

    status: {
      type: String,
      enum: ["completed"],
      default: "completed",
    },

    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
    },
  },
  { timestamps: true }
);

export const ChessScorecard = mongoose.model(
  "ChessScorecard",
  chessScorecardSchema
);
