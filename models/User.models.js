import mongoose from 'mongoose';
const UserSchema = new mongoose.Schema({
    username:{
        type: String,
        required: true,
        unique: true,
    },
    email:{
        type: String,
        required: true,
        unique: true,
    },
    password:{
        type: String,
        required: true,
        
    },
    role:{
        type: String,
        enum: ['user', 'official', 'admin'],
        default: 'user',
    } ,
    phone:{
        type: String,
        required: false,
    },
}, { timestamps: true });
export const User = mongoose.model('User', UserSchema);