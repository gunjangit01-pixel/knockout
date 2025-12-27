import mongoose from 'mongoose';
const PlayerSchema = new mongoose.Schema({
    playerName:{
        type: String,
        required: true,
    },
    phoneNumber:{
        type: String,
        required: true,
    },
    studentId:{
        type: String,
        required: true,
    },
    team:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true,
    },
    position:{
        type: String,
        required: true,
    },   

}, { timestamps: true });
export const Player = mongoose.model('Player', PlayerSchema);
