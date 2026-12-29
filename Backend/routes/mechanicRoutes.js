const express = require("express");
const Validator = require("../middleware/validatorMiddleware");
const { registerSchema, loginSchema, forgotPasswordSchema, verifyOTPSchema, resetPasswordSchema, changePasswordSchema } = require("../validation/validationJoi");
const { register, login, profile, forgotPassword, verifyOTP, resetPassword, resendOTP, refreshAccessToken, updateProfile, updateAvailability, logout, deleteAccount, completeProfile, getDashboard, getMechanicBookings, getMechanicBookingById, getMechanicEarnings, getMechanicCustomers, getVerifiedMechanics, changePassword, startBooking, submitKYC, updateBankDetails, startKYC } = require("../controller/mechanicController");
const { auth, roleAuth, upload } = require("../middleware/authmiddleware");
const { loginLimiter, registerLimiter, forgotPasswordLimiter, verifyOTPLimiter, resendOTPLimiter, resetPasswordLimiter } = require("../middleware/Security");

const app = express.Router();

app.post("/register", Validator(registerSchema), registerLimiter, register);
app.post("/login", Validator(loginSchema), loginLimiter, login);
app.post("/forgot-password", Validator(forgotPasswordSchema), forgotPasswordLimiter, forgotPassword);
app.post("/verify-otp", Validator(verifyOTPSchema), verifyOTPLimiter, verifyOTP);
app.put("/reset-password", Validator(resetPasswordSchema), resetPasswordLimiter, resetPassword);
app.post("/resend-otp", resendOTPLimiter, resendOTP);
app.get("/verified", getVerifiedMechanics);
app.post("/refresh-token", refreshAccessToken);
app.get("/profile", auth, roleAuth("mechanic"), profile);
app.put("/updateProfile", auth, roleAuth("mechanic"), upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "shopImage", maxCount: 1 },
]),
    updateProfile
);
app.put("/submitKYC", auth, roleAuth("mechanic"), upload.fields([
    {
        name: "aadhaar",
        maxCount: 1,
    },
    {
        name: "drivingLicense",
        maxCount: 1,
    },
]),
    submitKYC
);
app.post(
    "/startKYC",
    auth,
    roleAuth("mechanic"),
    startKYC
);
app.post("/updateBankDetails", auth, roleAuth("mechanic"), updateBankDetails);
app.get("/bookings", auth, roleAuth("mechanic"), getMechanicBookings);
app.get("/bookings/:bookingId", auth, roleAuth("mechanic"), getMechanicBookingById);
app.get("/earnings", auth, roleAuth("mechanic"), getMechanicEarnings);
app.get("/customers", auth, roleAuth("mechanic"), getMechanicCustomers);
app.put("/change-password", auth, roleAuth("mechanic"), Validator(changePasswordSchema), changePassword);
app.put("/bookings/:bookingId/start", auth, roleAuth("mechanic"), startBooking);
app.post("/logout", auth, roleAuth("mechanic"), logout);
app.delete("/delete", auth, roleAuth("mechanic"), deleteAccount);
app.get("/dashboard", auth, roleAuth("mechanic"), getDashboard);
app.patch("/availability", auth, roleAuth("mechanic"), updateAvailability);
app.put("/complete-profile", auth, roleAuth("mechanic"), upload.fields([
    { name: "profileImage", maxCount: 1 },
    { name: "shopImage", maxCount: 1 },
]),
    completeProfile
);

module.exports = app;
