import mongoose from 'mongoose';
const eventSchema = new mongoose.Schema({
    eventName:{
        type: String,
        required: true,
    },
    registerationDate:{
        type: Date,
        required: true,
    },
    sportName:{
        type: String,
        enum: [
    "cricket","football","badminton","volleyball",
    "chess","tabletennis","tugofwar",
    "basketball","esports","khokho","kabaddi"
  ],
        required: true,
    },
    playersPerTeam:{
        type: Number,
        required: true,
    },
    status:{
        type: String,
        enum: ['upcoming', 'ongoing', 'completed'],
        default: 'upcoming',
    }
},
{ timestamps: true });
export const Event = mongoose.model('Event', eventSchema);