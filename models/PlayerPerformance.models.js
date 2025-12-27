import mongoose from "mongoose";

const playerPerformanceSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    fixture: { type: mongoose.Schema.Types.ObjectId, ref: "Fixture", required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    player: { type: mongoose.Schema.Types.ObjectId, ref: "Player", required: true },
    sport: { type: String, required: true },

    // football
    goals: { type: Number, default: 0 },

    // basketball / volleyball / kho-kho
    points: { type: Number, default: 0 },

    // basketball
    fouls: { type: Number, default: 0 },

    // cricket
    runs: Number,
    balls: Number,
    fours: Number,
    sixes: Number,
    wickets: Number,
    overs: Number,
    runsConceded: Number,
  },
  { timestamps: true }
);

playerPerformanceSchema.index(
  { fixture: 1, player: 1 },
  { unique: true }
);

export const PlayerPerformance = mongoose.model(
  "PlayerPerformance",
  playerPerformanceSchema
);
