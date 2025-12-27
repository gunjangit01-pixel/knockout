import mongoose from "mongoose";
const FixtureSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    scorecardType: {
      type: String,
      enum: [
        "cricket",
        "football",
        "basketball",
        "badminton",
        "volleyball",
        "chess",
        "tabletennis",
        "tugofwar",
        "esports",
        "khoKho",
        "kabaddi",
      ],
      required: true,
    },
    time: {
      type: Date,
      required: true,
    },
    teamA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    teamB: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },
    winner:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },
    venue: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["scheduled", "in-progress", "completed"],
      default: "scheduled",
    },
    round: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);



export const Fixture = mongoose.model("Fixture", FixtureSchema);
