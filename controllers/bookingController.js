const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Tutor = require('../models/Tutor');

exports.createBooking = async (req, res) => {
    try {
        const { tutorId, studentName, phone, bookingDate } = req.body;

        // Validation
        if (!tutorId || !studentName || !phone || !bookingDate) {
            return res.status(400).json({ message: 'All booking fields are required' });
        }

        if (!mongoose.Types.ObjectId.isValid(tutorId)) {
            return res.status(400).json({ message: 'Invalid tutor ID' });
        }

        const tutor = await Tutor.findById(tutorId);
        if (!tutor) {
            return res.status(404).json({ message: 'Tutor not found' });
        }

        const dateObj = new Date(bookingDate);
        if (isNaN(dateObj.getTime())) {
            return res.status(400).json({ message: 'Invalid booking date' });
        }

        // BUSINESS RULE 1: Check if totalSlot = 0
        if (tutor.totalSlot === 0) {
            return res.status(400).json({ message: 'No available slots left.' });
        }

        // BUSINESS RULE 2: Check if current date is earlier than session start date
        if (new Date() < new Date(tutor.sessionStartDate)) {
            return res.status(400).json({ message: 'Booking is not available yet for this tutor.' });
        }

        // BUSINESS RULE 5: Prevent duplicate booking for the same tutor by the same student
        const existingBooking = await Booking.findOne({
            tutorId,
            studentEmail: req.user.email,
            status: { $ne: 'cancelled' }
        });

        if (existingBooking) {
            return res.status(400).json({ message: 'You have already booked this tutor.' });
        }

        const newBooking = new Booking({
            tutorId,
            tutorName: tutor.tutorName,
            studentName,
            studentEmail: req.user.email,
            phone,
            bookingDate: dateObj,
            status: 'pending'
        });

        await newBooking.save();

        // BUSINESS RULE 3: Automatically reduce totalSlot by 1
        tutor.totalSlot -= 1;
        await tutor.save();

        res.status(201).json({ success: true, message: 'Session booked successfully', booking: newBooking });
    } catch (error) {
        res.status(500).json({ message: 'Error creating booking', error: error.message });
    }
};

exports.cancelBooking = async (req, res) => {
    try {
        const bookingId = req.params.id;
        
        if (!bookingId) {
            return res.status(400).json({ message: 'Booking ID is required' });
        }

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.studentEmail !== req.user.email && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to cancel this booking' });
        }

        // Prevent cancelling already cancelled bookings
        if (booking.status === 'cancelled') {
            return res.status(400).json({ message: 'Booking is already cancelled' });
        }

        // Update status to cancelled
        booking.status = 'cancelled';
        await booking.save();

        // BUSINESS RULE: Restore totalSlot back to the tutor when booking is cancelled
        const tutor = await Tutor.findById(booking.tutorId);
        if (tutor) {
            tutor.totalSlot += 1;
            await tutor.save();
            console.log(`✓ Restored slot for tutor ${tutor._id}. New totalSlot: ${tutor.totalSlot}`);
        } else {
            console.warn(`⚠ Tutor not found for booking ${bookingId}`);
        }

        console.log(`✓ Booking ${bookingId} cancelled by ${req.user.email}`);
        res.status(200).json({ 
            success: true, 
            message: 'Booking cancelled successfully. The slot has been made available for other students.',
            booking 
        });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({ 
            message: 'Error cancelling booking', 
            error: error.message 
        });
    }
};

exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ studentEmail: req.user.email }).populate('tutorId');
        res.status(200).json({ success: true, bookings });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching bookings', error: error.message });
    }
};

exports.getBookingStatus = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        res.status(200).json({ success: true, status: booking.status });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching booking status', error: error.message });
    }
};

// Formatting checked