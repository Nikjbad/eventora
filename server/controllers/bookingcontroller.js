const mongoose = require('mongoose');
const Booking = require('../models/bookings');
const Otp = require('../models/otpSchema');
const Event = require('../models/eventScema');
const { sendOtpEmail, sendBookingEmail } = require('../utils/email');

const generateOTP = () => {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const sendBookingOtp = async (req, res) => {
    try {
        const code = generateOTP();
        const email = req.user.email;
        await Otp.deleteMany({ email, action: 'eventBooking' });
        await Otp.create({ email, otp: code, action: 'eventBooking' });
        await sendOtpEmail(email, code, 'event booking');
        return res.status(200).json({ message: 'OTP sent successfully' });
    } catch (error) {
        console.error('sendBookingOtp error:', error);
        return res.status(500).json({ message: 'Failed to send booking OTP' });
    }
}

const bookEvent = async (req, res) => {
    try {
        const { eventId, otp: submittedOtp } = req.body;
        if (!eventId || !submittedOtp) {
            return res.status(400).json({ message: 'Event ID and OTP are required' });
        }
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            return res.status(400).json({ message: 'Invalid event ID' });
        }

        const existingOtp = await Otp.findOne({ email: req.user.email, action: 'eventBooking' });
        if (!existingOtp || existingOtp.otp !== String(submittedOtp).trim()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        if (event.availableSeats <= 0) {
            return res.status(400).json({ message: 'No available seats for this event' });
        }
        const existingBooking = await Booking.findOne({
            userId: req.user._id,
            eventId,
            status: { $ne: 'cancelled' },
        });
        if (existingBooking) {
            return res.status(400).json({ message: 'You have already booked this event' });
        }

        const newBooking = await Booking.create({
            userId: req.user._id,
            eventId,
            status: 'pending',
            paymentStatus: 'non-paid',
            amount: event.ticketPrice,
        });
        await Otp.deleteMany({ email: req.user.email, action: 'eventBooking' });

        return res.status(201).json({ message: 'Event booked successfully', booking: newBooking });
    } catch (error) {
        console.error('bookEvent error:', error);
        return res.status(500).json({ message: 'Failed to book event' });
    }
};

const confirmBooking = async (req, res) => {
    try {
        const rawPaymentStatus = req.body.paymentStatus;
        const paymentStatus = rawPaymentStatus === 'not_paid' ? 'non-paid' : rawPaymentStatus;
        if (!['paid', 'non-paid'].includes(paymentStatus)) {
            return res.status(400).json({ message: 'Invalid payment status' });
        }
        const booking = await Booking.findById(req.params.id).populate('eventId userId');
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        if (booking.status === 'confirmed') {
            return res.status(400).json({ message: 'Booking is already confirmed' });
        }
        if (booking.status === 'cancelled') {
            return res.status(400).json({ message: 'Cancelled bookings cannot be confirmed' });
        }
        if (!booking.eventId) {
            return res.status(404).json({ message: 'Event not found' });
        }

        const event = await Event.findOneAndUpdate(
            { _id: booking.eventId._id, availableSeats: { $gt: 0 } },
            { $inc: { availableSeats: -1 } },
            { new: true }
        );
        if (!event) {
            return res.status(400).json({ message: 'No available seats for this event' });
        }

        booking.status = 'confirmed';
        booking.paymentStatus = paymentStatus;
        await booking.save();

        if (booking.userId?.email) {
            try {
                await sendBookingEmail(
                    booking.userId.email,
                    booking.userId.username,
                    event.name
                );
            } catch (emailError) {
                console.error('Booking confirmation email error:', emailError.message);
            }
        }
        return res.status(200).json({ message: 'Booking confirmed successfully', booking });
    } catch (error) {
        console.error('confirmBooking error:', error);
        return res.status(500).json({ message: 'Failed to confirm booking' });
    }
};

const getAllBookings = async (req, res) => {
    try {
        const allBookings = await Booking.find()
            .populate('eventId')
            .populate('userId', 'username email')
            .sort({ createdAt: -1 });
        return res.status(200).json(allBookings);
    } catch (error) {
        console.error('getAllBookings error:', error);
        return res.status(500).json({ message: 'Failed to get bookings' });
    }
};

const getMyBookings = async (req, res) => {
    try {
        if (req.user.role === 'admin') {
            return getAllBookings(req, res);
        }
        const myBookings = await Booking.find({ userId: req.user._id })
            .populate('eventId')
            .sort({ createdAt: -1 });
        return res.status(200).json(myBookings);
    } catch (error) {
        console.error('getMyBookings error:', error);
        return res.status(500).json({ message: 'Failed to get bookings' });
    }
};

const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'You are not authorized to cancel this booking' });
        }
        if (booking.status === 'cancelled') {
            return res.status(400).json({ message: 'Booking is already cancelled' });
        }

        if (booking.status === 'confirmed') {
            await Event.findByIdAndUpdate(booking.eventId, { $inc: { availableSeats: 1 } });
        }
        booking.status = 'cancelled';
        await booking.save();

        return res.status(200).json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        console.error('cancelBooking error:', error);
        return res.status(500).json({ message: 'Failed to cancel booking' });
    }
};


module.exports = { sendBookingOtp, bookEvent, confirmBooking, getAllBookings, getMyBookings, cancelBooking };