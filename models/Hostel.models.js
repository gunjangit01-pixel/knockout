import mongoose from 'mongoose';
const HostelSchema = new mongoose.Schema({
    hostelName:{
        type: String,
        required: true,
    },
    jmcrName:{
        type: String,
        required: true,
    },
    contact:{
        type: String,
        required: true,
    },
}, { timestamps: true });
export const Hostel = mongoose.model('Hostel', HostelSchema);
