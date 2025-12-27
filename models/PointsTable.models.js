import mongoose from 'mongoose';
const PointsTableSchema = new mongoose.Schema({
    event:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
        required: true, 
    },
    team:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
        required: true,
    },
    matchesPlayed:{
        type: Number,
        required: true,
        default: 0,
    },
    wins:{
        type: Number,
        required: true,
        default: 0,
    },
    losses:{
        type: Number,
        required: true,
        default: 0,
    },
    draws:{
        type: Number,
        required: true,
        default: 0,
    },
    points:{
        type: Number,
        required: true,
        default: 0,
    },
    
}, { timestamps: true });

PointsTableSchema.index({ event: 1, team: 1 }, { unique: true });

export const PointsTable = mongoose.model('PointsTable', PointsTableSchema);