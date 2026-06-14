const mongoose = require('mongoose');

const tutorSchema = new mongoose.Schema({
    tutorName: {
        type: String,
        required: true,
        trim: true
    },
    tutorPhoto: {
        type: String,
        required: true,
        match: [/^https?:\/\//i, 'Photo URL must start with http:// or https://']
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    availableDays: {
        type: [String],
        required: true
    },
    availableTimeSlot: {
        type: [String],
        required: true
    },
    hourlyFee: {
        type: Number,
        required: true,
        min: 0
    },
    totalSlot: {
        type: Number,
        required: true,
        min: 0
    },
    sessionStartDate: {
        type: Date,
        required: true
    },
    institution: {
        type: String,
        required: true,
        trim: true
    },
    experience: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    teachingMode: {
        type: String,
        enum: ['Online', 'Offline', 'Hybrid'],
        required: true
    },
    creatorEmail: {
        type: String,
        required: true
    },
    creatorName: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Tutor', tutorSchema);
