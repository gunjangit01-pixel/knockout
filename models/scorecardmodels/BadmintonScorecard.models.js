import mongoose from 'mongoose';
const BadmintonScorecardSchema = new mongoose.Schema({
  fixtureId: mongoose.Schema.Types.ObjectId,

  teamA: {
    playerNames: [String],
    setScores: [Number],
    pointsWon: Number
  },

  teamB: {
    playerNames: [String],
    setScores: [Number],
    pointsWon: Number
  },

  winnerTeamName: String,
  status: String
});
export const BadmintonScorecard = mongoose.model('BadmintonScorecard', BadmintonScorecardSchema);