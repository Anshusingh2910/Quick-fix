const express = require("express");
const Validator = require("../middleware/validatorMiddleware");
const { registerSchema, loginSchema, forgotPasswordSchema, verifyOTPSchema, resetPasswordSchema, changePasswordSchema } = require("../validation/validationJoi");
const { auth, roleAuth, adminRegisterGuard } = require("../middleware/authmiddleware");
const { loginLimiter, registerLimiter, forgotPasswordLimiter, resendOTPLimiter, verifyOTPLimiter, resetPasswordLimiter } = require("../middleware/Security")

const app = express.Router();

const {
    register,
    login,
    refreshAccessToken,
    forgotPassword,
    resendOTP,
    resetPassword,
    verifyOTP,
    getDashboard,
    getAllUsers,
    getUserById,
    getAllMechanics,
    getMechanicById,
    approveMechanic,
    updateMechanicKYC,
    toggleUserBlock,
    getAllBookings,
    updateBookingStatus,
    getAllProductsAdmin,
    getAllServicesAdmin,
    getReports,
    getProfile,
    updateProfile,
    changePassword,
    logout,
} = require("../controller/adminController");


app.post("/register", adminRegisterGuard, Validator(registerSchema), registerLimiter, register);
app.post("/login", Validator(loginSchema), loginLimiter, login);
app.post("/forgot-password", Validator(forgotPasswordSchema), forgotPasswordLimiter, forgotPassword);
app.post("/verify-otp", Validator(verifyOTPSchema), verifyOTPLimiter, verifyOTP);
app.put("/reset-password", Validator(resetPasswordSchema), resetPasswordLimiter, resetPassword);
app.post("/resend-otp", resendOTPLimiter, resendOTP);
app.post("/refresh-token", refreshAccessToken);
app.post("/logout", auth, roleAuth("admin"), logout);
app.get("/dashboard", auth, roleAuth("admin"), getDashboard);
app.get("/users", auth, roleAuth("admin"), getAllUsers);
app.get("/users/:userId", auth, roleAuth("admin"), getUserById);
app.patch("/users/:userId/block", auth, roleAuth("admin"), toggleUserBlock);
app.get("/mechanics", auth, roleAuth("admin"), getAllMechanics);
app.get("/mechanics/:mechanicId", auth, roleAuth("admin"), getMechanicById);
app.patch("/mechanics/:mechanicId/approve", auth, roleAuth("admin"), approveMechanic);
app.patch("/mechanics/:mechanicId/kyc", auth, roleAuth("admin"), updateMechanicKYC);
app.get("/bookings", auth, roleAuth("admin"), getAllBookings);
app.patch("/bookings/:bookingId", auth, roleAuth("admin"), updateBookingStatus);
app.get("/products", auth, roleAuth("admin"), getAllProductsAdmin);
app.get("/services", auth, roleAuth("admin"), getAllServicesAdmin);
app.get("/reports", auth, roleAuth("admin"), getReports);
app.get("/profile", auth, roleAuth("admin"), getProfile);
app.patch("/profile", auth, roleAuth("admin"), updateProfile);
app.put("/change-password", auth, roleAuth("admin"), Validator(changePasswordSchema), changePassword);

module.exports = app;