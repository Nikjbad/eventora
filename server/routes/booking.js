const express = require("express");

const router = express.Router();

const {protect, admin} = require("../middleware/authmiddleware");
const {
  bookEvent,
  sendBookingOtp,
  getAllBookings,
  getMyBookings,
  confirmBooking,
  cancelBooking,
} = require("../controllers/bookingcontroller");


router.get("/", protect, admin, getAllBookings);
router.post("/", protect, bookEvent);
router.get("/send-otp", protect, sendBookingOtp);
router.post("/send-otp", protect, sendBookingOtp);
router.get("/my", protect, getMyBookings);
router.put("/:id/confirm", protect, admin, confirmBooking);
router.delete("/:id", protect, cancelBooking);

module.exports = router;