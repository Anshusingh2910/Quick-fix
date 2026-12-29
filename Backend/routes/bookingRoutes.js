const express = require("express");
const {
    createBooking,
    getMyBookings,
    getBookingById,
    cancelBooking,
    acceptBooking,
    findMechanic,
    rejectBooking,
    completeBooking,
    assignMechanic,
    verifyBookingOTP,
} = require("../controller/bookingController");
const { auth, roleAuth } = require("../middleware/authmiddleware");
const Validator = require("../middleware/validatorMiddleware");
const { bookingSchema } = require("../validation/validationJoi");

const app = express.Router();
app.post("/create", auth, roleAuth("user"), Validator(bookingSchema), createBooking);
app.get("/my-bookings", auth, roleAuth("user"), getMyBookings);
app.get("/:bookingId", auth, getBookingById);
app.put("/find-mechanic/:bookingId", auth, roleAuth("user"), findMechanic);
app.post("/assignMechanic/:bookingId", auth, roleAuth("user"), assignMechanic);
app.put("/cancel/:bookingId", auth, roleAuth("user"), cancelBooking);
app.put("/accept/:bookingId", auth, roleAuth("mechanic"), acceptBooking);
app.put("/reject/:bookingId", auth, roleAuth("mechanic"), rejectBooking);
app.put("/verifyOtp/:bookingId", auth, roleAuth("mechanic"), verifyBookingOTP);
app.put("/complete/:bookingId", auth, roleAuth("mechanic"), completeBooking);

module.exports = app;