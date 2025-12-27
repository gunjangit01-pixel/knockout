import mongoose from 'mongoose';
const teamSchema = new mongoose.Schema({
    teamName:{
        type: String,
        required: true,
    },
    hostel:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hostel',
        required: true,
    },
     category:{
        type: String,
        enum: ["boys","girls","mixed"],
        required: true,
    },
    event: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Event",
  required: true,
},

}, { timestamps: true });
export const Team = mongoose.model('Team', teamSchema);