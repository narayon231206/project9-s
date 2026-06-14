const Tutor = require('../models/Tutor');
const Booking = require('../models/Booking');

exports.createTutor = async (req, res) => {
    try {
        const { tutorName, tutorPhoto, subject, availableDays, availableTimeSlot, hourlyFee, totalSlot, sessionStartDate, institution, experience, location, teachingMode } = req.body;

        // Validation
        if (!tutorName || !tutorPhoto || !subject || !availableDays?.length || !availableTimeSlot?.length || !hourlyFee || !totalSlot || !sessionStartDate || !institution || !experience || !location || !teachingMode) {
            return res.status(400).json({ message: 'All tutor fields are required' });
        }

        // Ensure user is authenticated
        if (!req.user || !req.user.email) {
            return res.status(401).json({ message: 'User not authenticated. Please login first.' });
        }

        const newTutor = new Tutor({
            tutorName,
            tutorPhoto,
            subject,
            availableDays,
            availableTimeSlot,
            hourlyFee: Number(hourlyFee),
            totalSlot: Number(totalSlot),
            sessionStartDate: new Date(sessionStartDate),
            institution,
            experience,
            location,
            teachingMode,
            creatorEmail: req.user.email,
            creatorName: req.user.name || tutorName  // Use tutorName if user.name is not available
        });

        await newTutor.save();
        res.status(201).json({ success: true, message: 'Tutor created successfully', tutor: newTutor });
    } catch (error) {
        console.error('Error creating tutor:', error);
        res.status(500).json({ message: 'Error creating tutor', error: error.message });
    }
};

exports.updateTutor = async (req, res) => {
    try {
        const tutor = await Tutor.findById(req.params.id);
        if (!tutor) return res.status(404).json({ message: 'Tutor not found' });

        if (tutor.creatorEmail !== req.user.email && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to update this tutor' });
        }

        const updatedTutor = await Tutor.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({ success: true, message: 'Tutor updated successfully', tutor: updatedTutor });
    } catch (error) {
        res.status(500).json({ message: 'Error updating tutor', error: error.message });
    }
};

exports.deleteTutor = async (req, res) => {
    try {
        const tutor = await Tutor.findById(req.params.id);
        if (!tutor) return res.status(404).json({ message: 'Tutor not found' });

        if (tutor.creatorEmail !== req.user.email && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this tutor' });
        }

        await Tutor.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Tutor deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting tutor', error: error.message });
    }
};

exports.getAllTutors = async (req, res) => {
    try {
        const { search, startDate, endDate } = req.query;
        let query = {};

        // Search by tutor name (case-insensitive)
        if (search) {
            query.tutorName = { $regex: search, $options: 'i' };
        }

        // Filter by date range
        if (startDate || endDate) {
            query.sessionStartDate = {};
            if (startDate) {
                query.sessionStartDate.$gte = new Date(startDate);
            }
            if (endDate) {
                query.sessionStartDate.$lte = new Date(endDate);
            }
        }

        // Limit to 6 tutors with $limit
        const tutors = await Tutor.find(query).limit(6);
        res.status(200).json({ success: true, tutors });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tutors', error: error.message });
    }
};

exports.getMyTutors = async (req, res) => {
    try {
        const tutors = await Tutor.find({ creatorEmail: req.user.email });
        res.status(200).json({ success: true, tutors });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching your tutors', error: error.message });
    }
};

exports.getTutorById = async (req, res) => {
    try {
        const tutor = await Tutor.findById(req.params.id);
        if (!tutor) return res.status(404).json({ message: 'Tutor not found' });
        res.status(200).json({ success: true, tutor });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tutor', error: error.message });
    }
};

// Formatting checked