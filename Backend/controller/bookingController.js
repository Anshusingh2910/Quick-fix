const Booking = require("../model/bookingModel");
const Vehicle = require("../model/vehicleModel");
const ApiError = require("../utilities/ApiError");
const bcrypt = require("bcrypt");
const Mechanic = require("../model/mechanicModel")
const emailTemplate = require("../templates/emailTemplates");
const { sendEmail, createNotification } = require("../middleware/authmiddleware")

const createBooking = async (req, res, next) => {
    try {
        const {
            vehicle,
            serviceType,
            notes,
            latitude,
            longitude,
        } = req.body;

        const lat = Number(latitude);
        const lng = Number(longitude);

        if (!Number.isFinite(lat)) {
            throw new ApiError(400, "Latitude is required.");
        }
        if (!Number.isFinite(lng)) {
            throw new ApiError(400, "Longitude is required.");
        }
        if (lat < -90 || lat > 90) {
            throw new ApiError(400, "Invalid latitude.");
        }
        if (lng < -180 || lng > 180) {
            throw new ApiError(400, "Invalid longitude.");
        }

        const allowedServiceTypes = [
            "battery",
            "puncture",
            "repair",
            "towing",
            "fuel",
            "charging",
        ];
        if (!allowedServiceTypes.includes(serviceType)) {
            throw new ApiError(400, "Invalid service type.");
        }
        const vehicleData = await Vehicle.findOne({
            _id: vehicle,
            user: req.user._id,
        });
        if (!vehicleData) {
            throw new ApiError(404, "Vehicle not found.");
        }
        const booking = await Booking.create({
            user: req.user._id,
            vehicle: vehicleData._id,
            mechanic: null,
            serviceType,
            status: "pending",
            estimatedPrice: 0,
            paymentStatus: "pending",
            notes: notes?.trim() || "",
            location: {
                type: "Point",
                coordinates: [
                    lng,
                    lat,
                ],
            },
        });
        const populatedBooking =
            await Booking.findById(
                booking._id
            )
                .populate("vehicle"
                )
                .populate("user", "name email phone"
                );
        const user = populatedBooking.user;
        if (user?.email) {
            try {
                await sendEmail({
                    to: user.email,
                    subject: "Booking Confirmed - QuickFix 🚗🔧",
                    html: emailTemplate({
                        title: "Booking Confirmed - QuickFix",
                        heading: `Hello ${user.name || "there"},`,
                        message: `
                            <p>
                                Your service booking has been
                                successfully created on
                                <b>QuickFix 🚗🔧</b>.
                            </p>
                            <p>
                                Our system will now look for an
                                available mechanic near your
                                location.
                            </p>
                            <br>
                            <div style="
                                background:#f8fafc;
                                border:1px solid #e2e8f0;
                                border-radius:12px;
                                padding:20px;
                            ">
                                <h3 style="
                                    margin-top:0;
                                    color:#0f172a;
                                ">
                                    Booking Details
                                </h3>
                                <p>
                                    <b>Booking ID:</b>
                                    ${booking._id}
                                </p>

                                <p>
                                    <b>Service:</b>
                                    ${serviceType
                            .charAt(0)
                            .toUpperCase() +
                        serviceType.slice(1)}
                                </p>

                                <p>
                                    <b>Vehicle:</b>
                                    ${vehicleData.company ||
                        vehicleData.brand ||
                        ""
                        }
                                    ${vehicleData.model ||
                        ""
                        }
                                </p>

                                <p>
                                    <b>Registration Number:</b>
                                    ${vehicleData.registrationNumber ||
                        "N/A"
                        }
                               </p>

                                <p>
                                    <b>Status:</b>
                                    <span style="
                                        color:#ea580c;
                                        font-weight:bold;
                                    ">
                                        Finding Mechanic
                                    </span>
                                </p>
                            </div>
                            <br>
                            <p>
                                📍 Your service location has been
                                successfully recorded.
                            </p>
                            <p>
                                🔧 We are searching for an
                                approved and available mechanic
                                near you.
                            </p>
                            <p>
                                You can track your booking from
                                your QuickFix account.
                            </p>
                            <br>
                            <p>
                                Thank you for choosing
                                <b>QuickFix ❤️</b>
                            </p>
                            <p>
                                Regards,<br>
                                <b>QuickFix Team</b>
                            </p>
                        `,
                    }),
                });
            } catch (emailError) {
                console.error("BOOKING EMAIL FAILED:", emailError?.message || emailError);
            }
        }
        try {
            await createNotification({
                user: user._id,
                title: "Booking Confirmed",
                message:
                    "Your roadside assistance booking has been created successfully.",
                type: "booking",
            });
        } catch (notifError) {
            console.error("BOOKING NOTIFICATION FAILED:", notifError?.message || notifError);
        }
        return res.status(201).json({
            status: true,
            message: "Booking created successfully.",
            data: populatedBooking,
        });

    } catch (error) {
        next(error);
    }
};
const getMyBookings = async (req, res, next) => {
    try {
        const bookings = await Booking.find({
            user: req.user._id,
        })
            .select("-otp")
            .populate({
                path: "vehicle",
                select: "-createdAt -updatedAt -__v",
            })
            .populate({
                path: "mechanic",
                select: "shopName experience specialization documents.profileImage",
            })
            .sort({ createdAt: -1, });

        if (bookings.length === 0) {
            return res.status(200).json({
                status: true,
                totalBookings: 0,
                message: "No bookings found.",
                data: [],
            });
        }
        return res.status(200).json({
            status: true,
            totalBookings: bookings.length,
            message: "Bookings fetched successfully.",
            data: bookings,
        });
    } catch (err) {
        next(err);
    }
};
const getBookingById = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const booking = await Booking.findById(bookingId)
            .populate({
                path: "user",
                select: "name email phone",
            })
            .populate({
                path: "vehicle",
                select: "-createdAt -updatedAt -__v",
            })
            .populate({
                path: "mechanic",
                select: "user shopName experience specialization documents.profileImage location",
            });

        if (!booking) {
            throw new ApiError(404, "Booking not found.");
        }

        const isOwner =
            booking.user?._id?.toString() === req.user._id.toString();
        const isAssignedMechanic =
            booking.mechanic?.user?.toString() === req.user._id.toString();
        const isOpenForMechanic =
            req.user.role === "mechanic" &&
            booking.status === "pending" &&
            !booking.mechanic;
        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAssignedMechanic && !isOpenForMechanic && !isAdmin) {
            throw new ApiError(403, "You are not authorized to view this booking.");
        }

        const sanitizedBooking = booking.toObject();
        delete sanitizedBooking.otp;
        if (!isOwner && !isAdmin) {
            delete sanitizedBooking.serviceOtp;
        }

        return res.status(200).json({
            status: true,
            message: "Booking fetched successfully.",
            data: sanitizedBooking,
        });

    } catch (err) {
        next(err);
    }
};
const cancelBooking = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const booking = await Booking.findOne({
            _id: bookingId,
            user: req.user._id,
        });

        if (!booking) {
            throw new ApiError(404, "Booking not found.");
        }

        if (booking.status === "completed") {
            throw new ApiError(400, "Completed booking cannot be cancelled.");
        }

        if (booking.status === "cancelled") {
            throw new ApiError(400, "Booking is already cancelled.");
        }

        if (["in_progress", "ongoing", "started"].includes(booking.status)) {
            throw new ApiError(400, "Cannot cancel a booking that is already in progress.");
        }

        const previousStatus = booking.status;
        const assignedMechanicId = booking.mechanic;

        booking.status = "cancelled";
        await booking.save();

        if (assignedMechanicId) {
            const mechanic = await Mechanic.findById(assignedMechanicId);
            if (mechanic) {
                if (previousStatus === "accepted") {
                    mechanic.isAvailable = true;
                    mechanic.cancelledJobs = (mechanic.cancelledJobs || 0) + 1;
                    await mechanic.save();
                }

                if (mechanic.user) {
                    try {
                        await createNotification({
                            user: mechanic.user,
                            title: "Booking Cancelled",
                            message: "A customer cancelled their roadside assistance booking.",
                            type: "booking",
                        });
                    } catch (notifErr) {
                        console.warn("Mechanic cancel notification warning:", notifErr.message);
                    }
                }
            }
        }

        try {
            await createNotification({
                user: req.user._id,
                title: "Booking Cancelled",
                message: "Your roadside assistance booking has been cancelled.",
                type: "booking",
            });
        } catch (notifErr) {
            console.warn("User cancel notification warning:", notifErr.message);
        }

        const responseBooking = booking.toObject();
        delete responseBooking.otp;

        return res.status(200).json({
            status: true,
            message: "Booking cancelled successfully.",
            data: responseBooking,
        });

    } catch (err) {
        next(err);
    }
};
const acceptBooking = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const mechanic = await Mechanic.findOne({
            user: req.user._id,
        });
        if (!mechanic) {
            throw new ApiError(404, "Mechanic profile not found.");
        }

        if (!mechanic.isApproved) {
            throw new ApiError(403, "Mechanic is not approved.");
        }
        if (!mechanic.isOnline) {
            throw new ApiError(400, "You are offline.");
        }
        if (!mechanic.isAvailable) {
            throw new ApiError(400, "You are currently unavailable.");
        }
        const serviceOtp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedServiceOtp = await bcrypt.hash(serviceOtp, 10);

        const booking =
            await Booking.findOneAndUpdate(
                {
                    _id: bookingId,
                    status: "pending",
                    rejectedMechanics: { $ne: mechanic._id },
                    $or: [
                        { mechanic: null },
                        { mechanic: mechanic._id },
                    ],
                },
                {
                    $set: {
                        mechanic: mechanic._id,
                        status: "accepted",
                        otp: hashedServiceOtp,
                        serviceOtp,
                        otpVerified: false,
                    },
                },
                {
                    new: true,
                }
            )
                .populate("vehicle")
                .populate("user", "name email phone")
                .populate("mechanic");
        if (!booking) {
            throw new ApiError(400, "This booking has already been accepted or is no longer available.");
        }
        mechanic.isAvailable = false;
        await mechanic.save();
        try {
            if (booking.user?._id) {
                await createNotification({
                    user: booking.user._id,
                    title: "Mechanic Accepted Booking",
                    message: `${mechanic.shopName || "A mechanic"} accepted your request. Share service OTP ${serviceOtp} upon completion.`,
                    type: "booking",
                });
            }
        } catch (notifErr) {
            console.warn("Accept notification warning:", notifErr.message);
        }

        const safeBooking = booking.toObject();
        delete safeBooking.otp;
        delete safeBooking.serviceOtp;

        return res.status(200).json({
            status: true,
            message: "Booking accepted successfully.",
            data: safeBooking,
        });
    } catch (error) {
        next(error);
    }
};
const rejectBooking = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const mechanic = await Mechanic.findOne({
            user: req.user._id,
        });

        if (!mechanic) {
            throw new ApiError(404, "Mechanic profile not found.");
        }

        const existingBooking = await Booking.findById(bookingId);
        if (!existingBooking) {
            throw new ApiError(404, "Booking not found.");
        }

        if (existingBooking.status !== "pending") {
            throw new ApiError(400, `Only pending bookings can be rejected. Current status: ${existingBooking.status}.`);
        }

        if (
            existingBooking.mechanic &&
            existingBooking.mechanic.toString() !== mechanic._id.toString()
        ) {
            throw new ApiError(403, "You are not assigned to this booking.");
        }

        const wasDirectlyAssigned =
            existingBooking.mechanic &&
            existingBooking.mechanic.toString() === mechanic._id.toString();

        const booking = await Booking.findOneAndUpdate(
            {
                _id: bookingId,
                status: "pending",
                $or: [
                    { mechanic: null },
                    { mechanic: mechanic._id },
                ],
            },
            {
                $set: {
                    mechanic: null,
                },
                $addToSet: {
                    rejectedMechanics: mechanic._id,
                },
            },
            {
                new: true,
            }
        ).select("-otp -serviceOtp");

        if (!booking) {
            throw new ApiError(400, "Booking could not be rejected or is no longer pending.");
        }

        mechanic.rejectedJobs = (mechanic.rejectedJobs || 0) + 1;
        await mechanic.save();

        if (wasDirectlyAssigned && existingBooking.user) {
            try {
                await createNotification({
                    user: existingBooking.user,
                    title: "Mechanic Declined Booking",
                    message: `${mechanic.shopName || "The assigned mechanic"} declined your request. Please search and choose another nearby mechanic.`,
                    type: "booking",
                });
            } catch (notifErr) {
                console.warn("Reject notification warning:", notifErr.message);
            }
        }

        return res.status(200).json({
            status: true,
            message: "Booking rejected.",
            data: booking,
        });
    } catch (error) {
        next(error);
    }
};
const verifyBookingOTP = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const { otp } = req.body;
        if (!otp) {
            throw new ApiError(400, "OTP is required.");
        }
        const mechanic = await Mechanic.findOne({
            user: req.user._id,
        });

        if (!mechanic) {
            throw new ApiError(404, "Mechanic profile not found.");
        }
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            throw new ApiError(404, "Booking not found.");
        }
        if (
            !booking.mechanic ||
            booking.mechanic.toString() !== mechanic._id.toString()
        ) {
            throw new ApiError(403, "You are not assigned to this booking.");
        }
        if (!["in_progress", "ongoing", "started"].includes(booking.status)) {
            throw new ApiError(400, "Please start the service before verifying customer OTP.");
        }
        if (booking.otpVerified) {
            throw new ApiError(400, "OTP already verified.");
        }
        if (!booking.otp) {
            throw new ApiError(400, "Service OTP is not generated yet.");
        }
        const isMatch = await bcrypt.compare(String(otp).trim(), booking.otp);
        if (!isMatch) {
            throw new ApiError(400, "Invalid OTP.");
        }
        booking.otpVerified = true;
        booking.otp = null;
        booking.serviceOtp = null;
        await booking.save();

        const safeBooking = booking.toObject();
        delete safeBooking.otp;
        delete safeBooking.serviceOtp;

        return res.status(200).json({
            status: true,
            message: "OTP verified successfully.",
            data: safeBooking,
        });

    } catch (err) {
        next(err);
    }
};
const completeBooking = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const { amount, estimatedPrice, paymentStatus } = req.body || {};

        const mechanic = await Mechanic.findOne({
            user: req.user._id,
        });

        if (!mechanic) {
            throw new ApiError(404, "Mechanic profile not found.");
        }

        const booking = await Booking.findById(
            bookingId
        );

        if (!booking) {
            throw new ApiError(404, "Booking not found.");
        }

        if (
            !booking.mechanic ||
            booking.mechanic.toString() !== mechanic._id.toString()
        ) {
            throw new ApiError(403, "You are not assigned to this booking.");
        }
        if (
            booking.status !== "ongoing" &&
            booking.status !== "in_progress" &&
            booking.status !== "started"
        ) {
            throw new ApiError(400, "Booking is not currently in progress.");
        }
        if (!booking.otpVerified) {
            throw new ApiError(400, "Please verify OTP before completing the booking.");
        }

        const rawPrice = amount !== undefined ? amount : estimatedPrice;
        if (rawPrice !== undefined && rawPrice !== null && rawPrice !== "") {
            const parsedPrice = Number(rawPrice);
            if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
                throw new ApiError(400, "Service amount must be a valid non-negative number.");
            }
            booking.estimatedPrice = parsedPrice;
        }

        if (paymentStatus && ["pending", "paid", "failed"].includes(paymentStatus)) {
            booking.paymentStatus = paymentStatus;
        } else if ((booking.estimatedPrice || 0) > 0 && booking.paymentStatus === "pending") {
            booking.paymentStatus = "paid";
        }

        booking.status = "completed";
        booking.completedAt = new Date();
        await booking.save();

        const earnedAmount = Number(booking.estimatedPrice || 0);
        mechanic.isAvailable = true;
        mechanic.completedJobs = (mechanic.completedJobs || 0) + 1;
        mechanic.earnings = {
            total: Number(mechanic.earnings?.total || 0) + earnedAmount,
            pending:
                Number(mechanic.earnings?.pending || 0) +
                (booking.paymentStatus === "paid" ? 0 : earnedAmount),
            paid:
                Number(mechanic.earnings?.paid || 0) +
                (booking.paymentStatus === "paid" ? earnedAmount : 0),
        };
        await mechanic.save();

        try {
            await createNotification({
                user: booking.user,
                title: "Service Completed",
                message: booking.estimatedPrice
                    ? `Your QuickFix roadside assistance job is completed (Total: INR ${booking.estimatedPrice}).`
                    : "Your QuickFix roadside assistance job has been marked completed.",
                type: "booking",
            });
        } catch (notifErr) {
            console.warn("Complete booking notification warning:", notifErr.message);
        }

        const safeBooking = booking.toObject();
        delete safeBooking.otp;
        delete safeBooking.serviceOtp;

        return res.status(200).json({
            status: true,
            message: "Booking completed successfully.",
            data: safeBooking,
        });

    } catch (err) {
        next(err);
    }
};
const findMechanic = async (req, res, next) => {
    try {
        const { bookingId } = req.params;

        const {
            latitude,
            longitude,
        } = req.body || {};
        if (!bookingId) {
            throw new ApiError(400, "Booking ID is required.");
        }

        if (
            latitude === undefined ||
            longitude === undefined
        ) {
            throw new ApiError(400, "Live latitude and longitude are required.");
        }
        const lat = Number(latitude);
        const lng = Number(longitude);

        if (
            Number.isNaN(lat) ||
            Number.isNaN(lng)
        ) {
            throw new ApiError(400, "Invalid latitude or longitude.");
        }

        if (lat < -90 || lat > 90) {
            throw new ApiError(400, "Invalid latitude.");
        }
        if (lng < -180 || lng > 180) {
            throw new ApiError(400, "Invalid longitude.");
        }

        const booking = await Booking.findById(
            bookingId
        );

        if (!booking) {
            throw new ApiError(404, "Booking not found.");
        }
        if (
            booking.user.toString() !==
            req.user._id.toString()
        ) {
            throw new ApiError(403, "You are not allowed to modify this booking.");
        }

        if (booking.status !== "pending") {
            throw new ApiError(400, `Mechanic cannot be searched for a ${booking.status} booking.`);
        }
        booking.location = {
            type: "Point",
            coordinates: [lng, lat,],
        };

        await booking.save();

        const mechanics = await Mechanic.find({
            isApproved: true,
            isOnline: true,
            isAvailable: true,
            _id: { $nin: booking.rejectedMechanics || [] },
            location: {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [
                            lng,
                            lat,
                        ],
                    },
                    $maxDistance: 15000,
                },
            },
        })
            .sort({ rating: -1, })
            .limit(10)
            .select("user shopName experience specialization description serviceArea rating totalReviews location documents");

        if (!mechanics.length) {
            return res.status(200).json({
                status: true,
                found: false,
                message: "No available mechanic found near your location.",
                data: {
                    bookingId:
                        booking._id,
                    mechanics: [],
                },
            });
        }
        return res.status(200).json({
            status: true,
            found: true,
            message: "Nearby mechanics found. Waiting for mechanic acceptance.",
            data: {
                bookingId:
                    booking._id,
                mechanics:
                    mechanics.map(
                        (mechanic) => ({
                            _id:
                                mechanic._id,
                            user:
                                mechanic.user,
                            shopName:
                                mechanic.shopName,
                            experience:
                                mechanic.experience,
                            specialization:
                                mechanic.specialization,
                            description:
                                mechanic.description,
                            serviceArea:
                                mechanic.serviceArea,
                            rating:
                                mechanic.rating,
                            totalReviews:
                                mechanic.totalReviews,
                            location:
                                mechanic.location,
                            profileImage:
                                mechanic.documents
                                    ?.profileImage
                                    ?.url || "",
                        })
                    ),
            },
        });
    } catch (error) {
        next(error);
    }
};
const assignMechanic = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const { mechanicId } = req.body;

        if (!bookingId) {
            throw new ApiError(
                400,
                "Booking ID is required."
            );
        }

        if (!mechanicId) {
            throw new ApiError(
                400,
                "Mechanic ID is required."
            );
        }

        const booking = await Booking.findById(
            bookingId
        );

        if (!booking) {
            throw new ApiError(
                404,
                "Booking not found."
            );
        }

        // Only booking owner can assign mechanic
        if (
            booking.user.toString() !==
            req.user._id.toString()
        ) {
            throw new ApiError(
                403,
                "You are not allowed to assign a mechanic."
            );
        }

        if (booking.status !== "pending") {
            throw new ApiError(
                400,
                `Mechanic cannot be assigned for a ${booking.status} booking.`
            );
        }

        if (booking.mechanic) {
            throw new ApiError(
                400,
                "A mechanic is already assigned to this booking."
            );
        }

        const mechanic =
            await Mechanic.findById(
                mechanicId
            );

        if (!mechanic) {
            throw new ApiError(
                404,
                "Mechanic not found."
            );
        }

        // Mechanic must be approved
        if (!mechanic.isApproved) {
            throw new ApiError(
                400,
                "This mechanic is not approved yet."
            );
        }

        // Mechanic must be online
        if (!mechanic.isOnline) {
            throw new ApiError(
                400,
                "This mechanic is currently offline."
            );
        }

        // Mechanic must be available
        if (!mechanic.isAvailable) {
            throw new ApiError(
                400,
                "This mechanic is currently unavailable."
            );
        }

        if (
            booking.rejectedMechanics?.some(
                (id) => id.toString() === mechanic._id.toString()
            )
        ) {
            throw new ApiError(
                400,
                "This mechanic previously declined this request. Please choose another mechanic."
            );
        }

        // Assign mechanic
        booking.mechanic =
            mechanic._id;

        await booking.save();

        try {
            if (mechanic.user) {
                await createNotification({
                    user: mechanic.user,
                    title: "New Booking Assigned",
                    message: `A customer requested ${booking.serviceType} assistance. Open Bookings to accept or reject.`,
                    type: "booking",
                });
            }
        } catch (notifErr) {
            console.warn("Assign mechanic notification warning:", notifErr.message);
        }

        const assignedBooking =
            await Booking.findById(
                booking._id
            )
                .populate(
                    "mechanic",
                    "user shopName experience specialization description serviceArea rating totalReviews location documents"
                )
                .populate(
                    "vehicle"
                );

        return res.status(200).json({
            status: true,
            message:
                "Mechanic assigned successfully.",
            data: {
                booking:
                    assignedBooking,
                mechanic: {
                    _id:
                        mechanic._id,

                    user:
                        mechanic.user,

                    shopName:
                        mechanic.shopName,

                    experience:
                        mechanic.experience,

                    specialization:
                        mechanic.specialization,

                    rating:
                        mechanic.rating,

                    totalReviews:
                        mechanic.totalReviews,

                    location:
                        mechanic.location,

                    profileImage:
                        mechanic.documents
                            ?.profileImage
                            ?.url || "",
                },
            },
        });
    } catch (error) {
        next(error);
    }
};
module.exports = {
    createBooking,
    getMyBookings,
    getBookingById,
    cancelBooking,
    findMechanic,
    assignMechanic,
    acceptBooking,
    rejectBooking,
    verifyBookingOTP,
    completeBooking
};