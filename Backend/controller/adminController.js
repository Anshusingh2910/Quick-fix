const bcrypt = require("bcrypt");
const User = require("../model/userModel");
const admin = require("../model/adminModel");
const Mechanic = require("../model/mechanicModel")
const Booking = require("../model/bookingModel");
const Vehicle = require("../model/vehicleModel");
const Product = require("../model/productModel");
const Service = require("../model/serviceModel");
const ApiError = require("../utilities/ApiError");
const emailTemplate = require("../templates/emailTemplates");
const { AccessToken, RefreshToken, verificationToken } = require("../config/token");
const { forgotPasswordService, refreshTokenService, verifyOTPService, resendOTPService, resetPasswordService, sendEmail, createNotification } = require("../middleware/authmiddleware");

const register = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        const cleanName = typeof name === "string" ? name.trim() : "";
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        const normalizedPhone = typeof phone === "string" ? phone.trim() : "";

        if (!cleanName || !normalizedEmail || !password || !normalizedPhone) {
            throw new ApiError(400, "All fields are required.");
        }

        if (cleanName.length < 3 || cleanName.length > 50) {
            throw new ApiError(400, "Name must be between 3 and 50 characters.");
        }

        const emailRegex =
            /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

        if (!emailRegex.test(normalizedEmail)) {
            throw new ApiError(400, "Invalid email address.");
        }
        const phoneRegex = /^[6-9]\d{9}$/;

        if (!phoneRegex.test(normalizedPhone)) {
            throw new ApiError(400, "Invalid phone number.");
        }

        if (password.length < 6) {
            throw new ApiError(400, "Password must be at least 6 characters.");
        }
        const existingEmail = await User.findOne({
            email: normalizedEmail,
        });

        if (existingEmail) {
            throw new ApiError(400, "Email already registered.");
        }

        const existingPhone = await User.findOne({
            phone: normalizedPhone,
        });

        if (existingPhone) {
            throw new ApiError(400, "Phone number already registered.");
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOTP = await bcrypt.hash(otp, 10);

        const user = await User.create({
            name: cleanName,
            email: normalizedEmail,
            password: hashedPassword,
            phone: normalizedPhone,
            role: "admin",
            otp: hashedOTP,
            otpExpire: new Date(
                Date.now() + 5 * 60 * 1000
            ),
            isVerified: false,
        });

        const createdAdmin = await admin.create({
            user: user._id,
        });
        const token = verificationToken(user, "verify-email");
        try {
            await sendEmail({
                to: user.email,
                subject: "Verify Your Admin Account - QuickFix",
                html: emailTemplate({
                    heading: `Hello ${user.name}`,
                    message: `
          Welcome to <b>QuickFix 🚗🔧</b>.
          <br><br>
          Thank you for registering as an <b>Admin</b>.
          <br><br>
          Your Verification OTP is
          <h2 style="letter-spacing:5px;">
            ${otp}
          </h2>
          This OTP will expire in
          <b>5 minutes</b>.
          <br><br>
          Please do not share this OTP with anyone.
          <br><br>
          Regards,
          <br>
          <b>QuickFix Team ❤️</b>
        `,
                }),
            });
        } catch {
            await admin.findByIdAndDelete(createdAdmin._id);
            await User.findByIdAndDelete(user._id);
            throw new ApiError(503, "Unable to send OTP. Please try again.");
        }

        res.status(201).json({
            status: true,
            message:
                "OTP sent successfully. Please verify your email.",
            verificationToken: token,
        });

    } catch (err) {
        next(err);
    }
};
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email: email.toLowerCase(),
        });

        if (!user) {
            throw new ApiError(404, "User not found.");
        }

        if (user.role !== "admin") {
            throw new ApiError(403, "This account is not an admin account.");
        }

        if (!user.isVerified) {
            throw new ApiError(403, "Please verify your email before logging in.");
        }

        if (user.isBlocked) {
            throw new ApiError(403, "Your account has been blocked. Please contact support.")
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            throw new ApiError(401, "Invalid email or password.");
        }
        const accessToken = AccessToken(user);
        const refreshToken = RefreshToken(user);
        user.refreshToken = refreshToken;
        await user.save();

        try {
            await sendEmail({
                to: user.email,
                subject: "New Login Alert - QuickFix",
                html: emailTemplate({
                    heading: `Hello ${user.name}`,
                    message: `
      We noticed a successful login to your <b>QuickFix 🚗🔧</b> account.
      <br><br>
      If this was you, no further action is required.
      <br><br>
      <b>Account Details:</b>
      <br>
      📧 Email: ${user.email}
      <br>
      🕒 Login Time: ${new Date().toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                    })}
      <br><br>
      If you did <b>NOT</b> log in to your account, please reset your password immediately and contact the QuickFix Support Team.
      <br><br>
      Your account security is our top priority.
      <br><br>
      Regards,<br>
      <b>QuickFix Team ❤️</b>
    `,
                }),
            });
        } catch (emailError) {
            console.error("ADMIN LOGIN EMAIL FAILED:", emailError?.message || emailError);
        }

        res.status(200).json({
            status: true,
            message: "Login successful.",
            accessToken,
            refreshToken,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (err) {
        next(err);
    }
};
const refreshAccessToken = async (req, res, next) => {
    try {
        const token = req.header("Authorization");
        if (!token) {
            throw new ApiError(401, "Refresh token is required.");
        }
        const accessToken = await refreshTokenService(token, "admin");
        return res.status(200).json({
            status: true,
            message: "Admin access token refreshed successfully.",
            accessToken,
        });

    } catch (err) {
        next(err);
    }
};
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            throw new ApiError(400, "Email is required.");
        }

        const token = await forgotPasswordService(
            email,
            "admin"
        );

        return res.status(200).json({
            status: true,
            message: "OTP sent successfully.",
            token,
        });
    } catch (err) {
        next(err);
    }
};
const verifyOTP = async (req, res, next) => {
    try {
        const token = req.header("Authorization");

        if (!token) {
            throw new ApiError(401, "Verification token is required.");
        }

        const { otp } = req.body;
        const user = await verifyOTPService(token, otp, "admin");
        res.status(200).json({
            status: true,
            message: user.resetVerified
                ? "Password reset OTP verified successfully."
                : "Admin account verified successfully.",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isVerified: user.isVerified,
            },
        });
    } catch (err) {
        next(err);
    }
};
const resendOTP = async (req, res, next) => {
    try {
        const token = req.header("Authorization");

        if (!token) {
            throw new ApiError(401, "Verification token is required.");
        }

        await resendOTPService(token, "admin");

        res.status(200).json({
            status: true,
            message: "New OTP sent successfully.",
        });
    } catch (err) {
        next(err);
    }
};
const resetPassword = async (req, res, next) => {
    try {
        const token = req.header("Authorization");
        if (!token) {
            throw new ApiError(401, "Reset password token is required.");
        }
        const { password } = req.body;
        await resetPasswordService(token, password, "admin");
        res.status(200).json({
            status: true,
            message: "Password reset successfully.",
        });
    } catch (err) {
        next(err);
    }
};
const getDashboard = async (req, res, next) => {
    try {
        const [
            totalUsers,
            totalMechanics,
            totalVehicles,
            totalBookings,
            pendingBookings,
            acceptedBookings,
            completedBookings,
            cancelledBookings,
            pendingMechanics,
            approvedMechanics,
        ] = await Promise.all([
            User.countDocuments({
                role: "user",
            }),
            Mechanic.countDocuments(),
            Vehicle.countDocuments(),
            Booking.countDocuments(),
            Booking.countDocuments({
                status: "pending",
            }),
            Booking.countDocuments({
                status: "accepted",
            }),
            Booking.countDocuments({
                status: "completed",
            }),
            Booking.countDocuments({
                status: "cancelled",
            }),
            Mechanic.countDocuments({
                isApproved: false,
            }),
            Mechanic.countDocuments({
                isApproved: true,
            }),
        ]);
        return res.status(200).json({
            status: true,
            message: "Dashboard fetched successfully.",
            data: {
                users: totalUsers,
                mechanics: {
                    total: totalMechanics,
                    approved: approvedMechanics,
                    pending: pendingMechanics,
                },
                vehicles: totalVehicles,
                bookings: {
                    total: totalBookings,
                    pending: pendingBookings,
                    accepted: acceptedBookings,
                    completed: completedBookings,
                    cancelled: cancelledBookings,
                },
            },
        });
    } catch (err) {
        next(err);
    }
};
const getAllUsers = async (req, res, next) => {
    try {

        const users = await User.find({
            role: "user",
        })
            .select("-password -refreshToken -otp -otpExpire -__v")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            status: true,
            totalUsers: users.length,
            message: users.length === 0 ? "No users found." : "Users fetched successfully.",
            data: users,
        });

    } catch (err) {
        next(err);
    }
};
const getUserById = async (req, res, next) => {
    try {

        const { userId } = req.params;

        const user = await User.findOne({
            _id: userId,
            role: "user",
        }).select(
            "-password -refreshToken -otp -otpExpire -__v"
        );

        if (!user) {
            throw new ApiError(404, "User not found."
            );
        }

        return res.status(200).json({
            status: true,
            message: "User fetched successfully.",
            data: user,
        });

    } catch (err) {
        next(err);
    }
};
const getAllMechanics = async (req, res, next) => {
    try {

        const mechanics = await Mechanic.find()
            .populate(
                "user",
                "name email phone address isVerified isBlocked"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            status: true,
            totalMechanics: mechanics.length,
            message: mechanics.length === 0 ? "No mechanics found." : "Mechanics fetched successfully.",
            data: mechanics,
        });

    } catch (err) {
        next(err);
    }
};
const getMechanicById = async (req, res, next) => {
    try {

        const { mechanicId } = req.params;

        const mechanic = await Mechanic.findById(mechanicId)
            .populate(
                "user",
                "name email phone address isVerified isBlocked"
            );

        if (!mechanic) {
            throw new ApiError(404, "Mechanic not found."
            );
        }
        return res.status(200).json({
            status: true,
            message: "Mechanic fetched successfully.",
            data: mechanic,
        });

    } catch (err) {
        next(err);
    }
};

const approveMechanic = async (req, res, next) => {
    try {
        const { mechanicId } = req.params;
        const { isApproved } = req.body || {};
        const mechanic = await Mechanic.findById(mechanicId);
        if (!mechanic) {
            throw new ApiError(404, "Mechanic not found.");
        }
        const approvedState = typeof isApproved === "boolean" ? isApproved : true;
        mechanic.isApproved = approvedState;
        mechanic.status = approvedState ? "approved" : "pending";
        await mechanic.save();

        if (mechanic.user) {
            try {
                await createNotification({
                    user: mechanic.user,
                    title: approvedState ? "Mechanic Account Approved" : "Mechanic Approval Revoked",
                    message: approvedState
                        ? "Congratulations! Your QuickFix mechanic partner account has been approved."
                        : "Your mechanic account approval was paused by an administrator. Contact support for details.",
                    type: "system",
                });
            } catch (notifErr) {
                console.warn("Mechanic approval notification warning:", notifErr.message);
            }
        }

        return res.status(200).json({
            status: true,
            message: approvedState ? "Mechanic approved successfully." : "Mechanic approval revoked.",
            data: mechanic,
        });
    } catch (err) {
        next(err);
    }
};

const updateMechanicKYC = async (req, res, next) => {
    try {
        const { mechanicId } = req.params;
        const { status, rejectionReason = "", approveAccount } = req.body || {};

        const mechanic = await Mechanic.findById(mechanicId);
        if (!mechanic) {
            throw new ApiError(404, "Mechanic not found.");
        }

        const rawStatus = String(status || "").trim().toLowerCase();
        let normalizedStatus;
        if (rawStatus === "approved" || rawStatus === "verified") {
            normalizedStatus = "verified";
        } else if (rawStatus === "rejected" || rawStatus === "failed") {
            normalizedStatus = "failed";
        } else if (rawStatus === "pending") {
            normalizedStatus = "pending";
        } else {
            throw new ApiError(400, "Invalid KYC status. Use verified/approved, failed/rejected, or pending.");
        }

        if (normalizedStatus === "failed" && !String(rejectionReason).trim()) {
            throw new ApiError(400, "Please provide a rejection reason when rejecting KYC.");
        }

        mechanic.kyc = {
            ...(mechanic.kyc?.toObject?.() || mechanic.kyc),
            status: normalizedStatus,
            verifiedAt: normalizedStatus === "verified" ? new Date() : null,
            rejectionReason:
                normalizedStatus === "failed" ? String(rejectionReason).trim() : "",
        };

        if (normalizedStatus === "verified" && approveAccount === true) {
            mechanic.isApproved = true;
            mechanic.status = "approved";
        } else if (normalizedStatus === "failed") {
            mechanic.isApproved = false;
            mechanic.status = "pending";
        }

        await mechanic.save();

        if (mechanic.user) {
            try {
                await createNotification({
                    user: mechanic.user,
                    title:
                        normalizedStatus === "verified"
                            ? "KYC Verified"
                            : normalizedStatus === "failed"
                            ? "KYC Verification Rejected"
                            : "KYC Status Updated",
                    message:
                        normalizedStatus === "verified"
                            ? "Your KYC documents have been verified by QuickFix Admin."
                            : normalizedStatus === "failed"
                            ? `Your KYC verification failed: ${String(rejectionReason).trim()}`
                            : "Your KYC verification status has been updated to pending.",
                    type: "system",
                });
            } catch (notifErr) {
                console.warn("KYC notification warning:", notifErr.message);
            }
        }

        const updatedMechanic = await Mechanic.findById(mechanic._id).populate(
            "user",
            "name email phone address isVerified isBlocked"
        );

        return res.status(200).json({
            status: true,
            message:
                normalizedStatus === "verified"
                    ? "Mechanic KYC verified successfully."
                    : normalizedStatus === "failed"
                    ? "Mechanic KYC marked as rejected."
                    : "Mechanic KYC updated.",
            data: updatedMechanic,
        });
    } catch (err) {
        next(err);
    }
};

const getAllBookings = async (req, res, next) => {
    try {
        const { status } = req.query;
        const filter = status && status !== "all" ? { status } : {};

        const bookings = await Booking.find(filter)
            .select("-otp")
            .populate("user", "name email phone")
            .populate("vehicle", "company model registrationNumber vehicleType fuelType")
            .populate({
                path: "mechanic",
                select: "shopName user",
                populate: { path: "user", select: "name phone email" },
            })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            status: true,
            count: bookings.length,
            message: "Bookings fetched successfully.",
            data: bookings,
        });
    } catch (err) {
        next(err);
    }
};

const updateBookingStatus = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const { status } = req.body || {};
        const allowed = ["pending", "accepted", "in_progress", "completed", "cancelled", "rejected"];
        if (!allowed.includes(status)) {
            throw new ApiError(400, "Invalid booking status.");
        }

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            throw new ApiError(404, "Booking not found.");
        }

        const prevStatus = booking.status;
        booking.status = status;
        if (status === "completed" && !booking.completedAt) {
            booking.completedAt = new Date();
        }
        await booking.save();

        if (
            booking.mechanic &&
            ["cancelled", "rejected", "completed"].includes(status) &&
            !["cancelled", "rejected", "completed"].includes(prevStatus)
        ) {
            const mech = await Mechanic.findById(booking.mechanic);
            if (mech) {
                mech.isAvailable = true;
                await mech.save();
            }
        }

        return res.status(200).json({
            status: true,
            message: `Booking status updated to ${status}.`,
            data: booking,
        });
    } catch (err) {
        next(err);
    }
};

const getAllProductsAdmin = async (req, res, next) => {
    try {
        const products = await Product.find()
            .populate("services", "name category")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            status: true,
            count: products.length,
            data: products,
        });
    } catch (err) {
        next(err);
    }
};

const getAllServicesAdmin = async (req, res, next) => {
    try {
        const services = await Service.find().sort({ createdAt: -1 }).lean();
        return res.status(200).json({
            status: true,
            count: services.length,
            data: services,
        });
    } catch (err) {
        next(err);
    }
};

const getReports = async (req, res, next) => {
    try {
        const [
            bookingStatusAgg,
            serviceTypeAgg,
            revenueAgg,
            kycAgg,
            productStats,
            serviceCount,
            recentBookings,
        ] = await Promise.all([
            Booking.aggregate([
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]),
            Booking.aggregate([
                {
                    $group: {
                        _id: "$serviceType",
                        count: { $sum: 1 },
                        revenue: { $sum: { $ifNull: ["$estimatedPrice", 0] } },
                    },
                },
                { $sort: { count: -1 } },
            ]),
            Booking.aggregate([
                { $match: { status: "completed" } },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: { $ifNull: ["$estimatedPrice", 0] } },
                        paidRevenue: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$paymentStatus", "paid"] },
                                    { $ifNull: ["$estimatedPrice", 0] },
                                    0,
                                ],
                            },
                        },
                        completedCount: { $sum: 1 },
                    },
                },
            ]),
            Mechanic.aggregate([
                {
                    $group: {
                        _id: { $ifNull: ["$kyc.status", "not_started"] },
                        count: { $sum: 1 },
                    },
                },
            ]),
            Product.aggregate([
                {
                    $group: {
                        _id: "$isActive",
                        count: { $sum: 1 },
                        totalStock: { $sum: { $ifNull: ["$stock", 0] } },
                    },
                },
            ]),
            Service.countDocuments({ isActive: true }),
            Booking.find()
                .select("-otp -serviceOtp")
                .populate("user", "name email")
                .populate("mechanic", "shopName")
                .sort({ createdAt: -1 })
                .limit(10)
                .lean(),
        ]);

        const revenueSummary = revenueAgg[0] || {
            totalRevenue: 0,
            paidRevenue: 0,
            completedCount: 0,
        };

        return res.status(200).json({
            status: true,
            message: "Admin reports fetched successfully.",
            data: {
                bookingStatuses: bookingStatusAgg,
                serviceBreakdown: serviceTypeAgg,
                revenue: {
                    totalRevenue: revenueSummary.totalRevenue || 0,
                    paidRevenue: revenueSummary.paidRevenue || 0,
                    pendingRevenue:
                        (revenueSummary.totalRevenue || 0) -
                        (revenueSummary.paidRevenue || 0),
                    completedCount: revenueSummary.completedCount || 0,
                },
                kycStatuses: kycAgg,
                catalog: {
                    products: productStats,
                    activeServices: serviceCount,
                },
                recentTransactions: recentBookings.map((b) => ({
                    _id: b._id,
                    customerName: b.user?.name || "Customer",
                    mechanicShop: b.mechanic?.shopName || "Unassigned",
                    serviceType: b.serviceType,
                    status: b.status,
                    amount: Number(b.estimatedPrice || 0),
                    paymentStatus: b.paymentStatus || "pending",
                    createdAt: b.createdAt,
                })),
            },
        });
    } catch (err) {
        next(err);
    }
};

const getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select(
            "-password -otp -otpExpire -refreshToken -resetVerified -__v"
        );
        if (!user) {
            throw new ApiError(404, "Admin user not found.");
        }
        const adminProfile = await admin.findOne({ user: user._id }).lean();
        return res.status(200).json({
            status: true,
            data: {
                user,
                admin: adminProfile || null,
            },
        });
    } catch (err) {
        next(err);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const { name, phone } = req.body || {};
        const user = await User.findById(req.user._id);
        if (!user) {
            throw new ApiError(404, "Admin user not found.");
        }

        if (name !== undefined) {
            const cleanName = String(name).trim();
            if (cleanName.length < 3 || cleanName.length > 50) {
                throw new ApiError(400, "Name must be between 3 and 50 characters.");
            }
            user.name = cleanName;
        }

        if (phone !== undefined) {
            const cleanPhone = String(phone).trim();
            if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
                throw new ApiError(400, "Please enter a valid 10-digit Indian phone number.");
            }
            const existingPhone = await User.findOne({ phone: cleanPhone, _id: { $ne: user._id } });
            if (existingPhone) {
                throw new ApiError(400, "Phone number already in use.");
            }
            user.phone = cleanPhone;
        }

        await user.save();

        return res.status(200).json({
            status: true,
            message: "Admin profile updated successfully.",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
            },
        });
    } catch (err) {
        next(err);
    }
};

const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id);
        if (!user) {
            throw new ApiError(404, "Admin user not found.");
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            throw new ApiError(400, "Current password is incorrect.");
        }

        const isSame = await bcrypt.compare(newPassword, user.password);
        if (isSame) {
            throw new ApiError(400, "New password cannot be the same as the current password.");
        }

        user.password = await bcrypt.hash(newPassword, 10);
        user.refreshToken = null;
        await user.save();

        return res.status(200).json({
            status: true,
            message: "Admin password updated successfully.",
        });
    } catch (err) {
        next(err);
    }
};

const toggleUserBlock = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const targetUser = await User.findById(userId).select("-password -refreshToken -otp -otpExpire -__v");
        if (!targetUser) {
            throw new ApiError(404, "User not found.");
        }
        if (targetUser.role === "admin") {
            throw new ApiError(403, "Admin accounts cannot be blocked.");
        }
        targetUser.isBlocked = !targetUser.isBlocked;
        await targetUser.save();

        return res.status(200).json({
            status: true,
            message: targetUser.isBlocked ? "User blocked successfully." : "User unblocked successfully.",
            data: targetUser,
        });
    } catch (err) {
        next(err);
    }
};

const logout = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (user) {
            user.refreshToken = null;
            await user.save();
        }
        return res.status(200).json({
            status: true,
            message: "Logged out successfully.",
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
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
}