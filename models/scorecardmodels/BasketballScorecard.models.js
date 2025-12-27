import mongoose from "mongoose";

const quarterSchema = new mongoose.Schema({
  quarter: Number,
  teamAScore: Number,
  teamBScore: Number,
});

const basketballScorecardSchema = new mongoose.Schema(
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

    quarters: [quarterSchema],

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

export const BasketballScorecard = mongoose.model(
  "BasketballScorecard",
  basketballScorecardSchema
);
