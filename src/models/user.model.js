import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 100,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
        unique: true,
    },
    password: {
        type: String,
        required: true,
        select: false,
    },
    tokenVersion: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
});

export default mongoose.models.User ?? mongoose.model('User', userSchema);
