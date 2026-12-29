const bcrypt = require("bcrypt");
const User = require("../model/userModel");
const ApiError = require("../utilities/ApiError");
const { cloudinary } = require("../config/cloudinary");
const { AccessToken, RefreshToken, verificationToken } = require("../config/token")
const emailTemplate = require("../templates/emailTemplates");
const transporter = require("../config/nodemailer");
const { forgotPasswordService, refreshTokenService, verifyOTPService, resendOTPService, resetPasswordService, sendEmail } = require("../middleware/authmiddleware");

const register = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone.trim();

        const existingUser = await User.findOne({
            $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
        });

        if (existingUser) {
            if (existingUser.email === normalizedEmail) {
                throw new ApiError(400, "Email already registered.");
            }
            throw new ApiError(400, "Phone number already registered.");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const otp = Math.floor(
            100000 + Math.random() * 900000
        ).toString();

        const hashedOTP = await bcrypt.hash(otp, 10);
        console.log(hashedOTP);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: normalizedPhone,
            role: "user",
            otp: hashedOTP,
            otpExpire: new Date(Date.now() + 5 * 60 * 1000),
            isVerified: false,
        });

        try {
            const verification = verificationToken(
                user,
                "verify-email"
            );

            await sendEmail({
                to: user.email,
                subject: "Verify Your Email - QuickFix",
                html: emailTemplate({
                    heading: `Hello ${user.name}`,
                    message: `
                        Welcome to <b>QuickFix 🚗🔧</b>.
                        <br><br>
                        Thank you for registering with QuickFix.
                        <br><br>
                        Your Email Verification OTP is:
                        <h2 style="letter-spacing:5px;">${otp}</h2>
                        This OTP is valid for <b>5 minutes</b>.
                        <br><br>
                        Please do not share this OTP with anyone.
                        <br><br>
                        If you did not create this account, you can safely ignore this email.
                        <br><br>
                        Regards,<br>
                        <b>QuickFix Team ❤️</b>
                    `,
                }),
            });

            return res.status(201).json({
                status: true,
                message: "OTP sent successfully. Please verify your email.",
                verificationToken: verification,
            });

        } catch (emailError) {

            await User.findByIdAndDelete(user._id);

            console.error(
                "❌ REGISTER EMAIL FAILED:",
                emailError.message
            );

            throw new ApiError(
                503,
                "Unable to send OTP. Please try again."
            );
        }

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

        if (user.role !== "user") {
            throw new ApiError(403, "This account is not a user account.");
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
            `,
                }),
            });
        } catch (emailError) {
            console.error(
                "LOGIN EMAIL FAILED:",
                emailError?.message || emailError
            );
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
const sendLoginOTP = async (req, res, next) => {
    try {
        const { phone } = req.body;

        // 1. Phone required
        if (!phone) {
            throw new ApiError(
                400,
                "Mobile number is required."
            );
        }

        // 2. Normalize phone
        const normalizedPhone = phone.trim();

        // 3. Find user
        const user = await User.findOne({
            phone: normalizedPhone,
            role: "user",
        });

        if (!user) {
            throw new ApiError(
                404,
                "No user account found with this mobile number."
            );
        }

        // 4. Blocked check
        if (user.isBlocked) {
            throw new ApiError(
                403,
                "Your account has been blocked. Please contact support."
            );
        }

        // 5. Active check
        if (!user.isActive) {
            throw new ApiError(
                403,
                "Your account is inactive. Please contact support."
            );
        }

        try {
            const smsResponse = await sendSMS({
                phone: normalizedPhone,
            });

            // 2Factor AUTOGEN2 returns OTP in "OTP" field
            const otp = smsResponse?.OTP;

            if (!otp || !/^\d{6}$/.test(otp.toString())) {
                throw new Error(
                    "Invalid OTP received from 2Factor."
                );
            }

            // Hash OTP
            const hashedOTP = await bcrypt.hash(
                otp.toString(),
                10
            );

            // Save OTP + expiry
            user.otp = hashedOTP;

            user.otpExpire = new Date(
                Date.now() + 5 * 60 * 1000
            );

            await user.save();

        } catch (smsError) {

            user.otp = null;
            user.otpExpire = null;

            await user.save();

            console.error(
                "❌ LOGIN OTP SMS FAILED:",
                smsError.message
            );

            throw new ApiError(
                503,
                "Unable to send OTP. Please try again."
            );
        }
        // 9. Success
        return res.status(200).json({
            status: true,
            message: "OTP sent successfully.",
        });

    } catch (err) {
        next(err);
    }
};


const verifyLoginOTP = async (req, res, next) => {
    try {
        const { phone, otp } = req.body;

        // 1. Required fields
        if (!phone || !otp) {
            throw new ApiError(
                400,
                "Mobile number and OTP are required."
            );
        }

        // 2. Normalize phone
        const normalizedPhone = phone.trim();

        // 3. Find user
        const user = await User.findOne({
            phone: normalizedPhone,
            role: "user",
        });

        if (!user) {
            throw new ApiError(
                404,
                "User not found."
            );
        }

        // 4. Blocked check
        if (user.isBlocked) {
            throw new ApiError(
                403,
                "Your account has been blocked. Please contact support."
            );
        }

        // 5. Active check
        if (!user.isActive) {
            throw new ApiError(
                403,
                "Your account is inactive. Please contact support."
            );
        }

        // 6. OTP exists?
        if (!user.otp || !user.otpExpire) {
            throw new ApiError(
                400,
                "OTP not found. Please request a new OTP."
            );
        }

        // 7. OTP expired?
        if (user.otpExpire < new Date()) {

            user.otp = null;
            user.otpExpire = null;

            await user.save();

            throw new ApiError(
                400,
                "OTP has expired. Please request a new OTP."
            );
        }

        // 8. Compare OTP
        const isOTPValid = await bcrypt.compare(
            otp.toString(),
            user.otp
        );

        if (!isOTPValid) {
            throw new ApiError(
                401,
                "Invalid OTP."
            );
        }

        // 9. OTP successful
        user.otp = null;
        user.otpExpire = null;

        user.mobileVerified = true;
        user.isVerified = true;

        // 10. Generate JWT
        const accessToken = AccessToken(user);
        const refreshToken = RefreshToken(user);

        user.refreshToken = refreshToken;

        // 11. Save user
        await user.save();

        // 12. Login success
        return res.status(200).json({
            status: true,
            message: "Login successful.",

            accessToken,
            refreshToken,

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
const refreshAccessToken = async (req, res, next) => {
    try {
        const token = req.header("Authorization");
        if (!token) {
            throw new ApiError(401, "Refresh token is required.");
        }
        const accessToken = await refreshTokenService(token, "user");
        return res.status(200).json({
            status: true,
            message: "User access token refreshed successfully.",
            accessToken,
        });
    } catch (err) {
        next(err);
    }
};

const forgotPassword = async (req, res, next) => {
    try {
        const token = await forgotPasswordService(
            req.body.email,
            "user"
        );
        res.status(200).json({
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
        const user = await verifyOTPService(token, otp, "user");
        res.status(200).json({
            status: true,
            message: user.resetVerified
                ? "Password reset OTP verified successfully."
                : "User account verified successfully.",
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
const completeAddress = async (req, res, next) => {
    try {
        const {
            name,
            phone,
            address,
        } = req.body;

        // =====================================================
        // FIND USER
        // =====================================================

        const user = await User.findById(req.user._id);

        if (!user) {
            throw new ApiError(
                404,
                "User not found."
            );
        }

        // =====================================================
        // NAME
        // =====================================================

        if (name !== undefined) {
            const cleanName = String(name).trim();

            if (!cleanName) {
                throw new ApiError(
                    400,
                    "Name is required."
                );
            }

            user.name = cleanName;
        }

        // =====================================================
        // PHONE
        // =====================================================

        if (phone !== undefined) {
            const cleanPhone = String(phone).trim();

            if (!cleanPhone) {
                throw new ApiError(
                    400,
                    "Phone number is required."
                );
            }

            if (!/^[0-9]{10}$/.test(cleanPhone)) {
                throw new ApiError(
                    400,
                    "Phone number must be 10 digits."
                );
            }

            user.phone = cleanPhone;
        }

        // =====================================================
        // ADDRESS REQUIRED
        // =====================================================

        if (!address) {
            throw new ApiError(
                400,
                "Address is required."
            );
        }

        // =====================================================
        // PARSE ADDRESS
        // =====================================================

        let parsedAddress = address;

        if (typeof address === "string") {
            try {
                parsedAddress = JSON.parse(address);
            } catch {
                throw new ApiError(
                    400,
                    "Invalid address format."
                );
            }
        }

        if (
            !parsedAddress ||
            typeof parsedAddress !== "object"
        ) {
            throw new ApiError(
                400,
                "Invalid address."
            );
        }

        // =====================================================
        // ADDRESS FIELDS
        // =====================================================

        const {
            fullName,
            houseNo,
            area,
            city,
            state,
            country,
            pincode,
        } = parsedAddress;

        const cleanFullName = String(
            fullName || ""
        ).trim();

        const cleanHouseNo = String(
            houseNo || ""
        ).trim();

        const cleanArea = String(
            area || ""
        ).trim();

        const cleanCity = String(
            city || ""
        ).trim();

        const cleanState = String(
            state || ""
        ).trim();

        const cleanCountry = String(
            country || "India"
        ).trim();

        const cleanPincode = String(
            pincode || ""
        ).trim();

        // =====================================================
        // VALIDATION
        // =====================================================

        if (!cleanFullName) {
            throw new ApiError(
                400,
                "Address full name is required."
            );
        }

        if (!cleanHouseNo) {
            throw new ApiError(
                400,
                "House / Flat number is required."
            );
        }

        if (!cleanArea) {
            throw new ApiError(
                400,
                "Area is required."
            );
        }

        if (!cleanCity) {
            throw new ApiError(
                400,
                "City is required."
            );
        }

        if (!cleanState) {
            throw new ApiError(
                400,
                "State is required."
            );
        }

        if (!cleanPincode) {
            throw new ApiError(
                400,
                "Pincode is required."
            );
        }

        if (!/^[0-9]{6}$/.test(cleanPincode)) {
            throw new ApiError(
                400,
                "Pincode must be 6 digits."
            );
        }

        // =====================================================
        // IMAGE UPLOAD
        // =====================================================

        if (req.file) {
            // DELETE OLD IMAGE FIRST (supports both public_id and legacy publicId)
            const existingPublicId = user.profileImage?.public_id || user.profileImage?.publicId;
            if (existingPublicId) {
                try {
                    await cloudinary.uploader.destroy(
                        existingPublicId,
                        {
                            resource_type: "image",
                        }
                    );
                } catch (error) {
                    console.error(
                        "Old image delete failed:",
                        error.message
                    );
                }
            }

            // UPLOAD NEW IMAGE
            const uploadResult =
                await new Promise(
                    (resolve, reject) => {
                        const uploadStream =
                            cloudinary.uploader.upload_stream(
                                {
                                    folder:
                                        "quickfix/profile-images",
                                    resource_type: "image",
                                },
                                (
                                    error,
                                    result
                                ) => {
                                    if (error) {
                                        reject(error);
                                    } else {
                                        resolve(result);
                                    }
                                }
                            );

                        uploadStream.end(
                            req.file.buffer
                        );
                    }
                );

            // SAVE CLOUDINARY DATA IN MONGODB matching userModel.profileImage schema
            user.profileImage = {
                url: uploadResult.secure_url,
                public_id: uploadResult.public_id,
            };
        }

        // =====================================================
        // SAVE ADDRESS
        // =====================================================

        user.address = {
            fullName: cleanFullName,
            houseNo: cleanHouseNo,
            area: cleanArea,
            city: cleanCity,
            state: cleanState,
            country: cleanCountry,
            pincode: cleanPincode,
        };

        // =====================================================
        // SAVE USER
        // =====================================================

        await user.save();

        // RESPONSE
        // =====================================================

        return res.status(200).json({
            status: true,
            message: "Profile updated successfully.",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,

                profileImage:
                    user.profileImage || null,

                address:
                    user.address || null,
            },
        });

    } catch (error) {
        next(error);
    }
};
const profile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).select(
            "-password -otp -otpExpire -refreshToken -resetVerified"
        );

        if (!user) {
            throw new ApiError(404, "User not found");
        }

        res.status(200).json({
            status: true,
            data: user,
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

        await resendOTPService(token, "user");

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

        await resetPasswordService(token, password, "user");

        res.status(200).json({
            status: true,
            message: "Password reset successfully.",
        });
    } catch (err) {
        next(err);
    }
};
const logout = async (req, res, next) => {
    try {

        const user = await User.findById(req.user._id);

        if (!user) {
            throw new ApiError(404, "User not found.");
        }

        user.refreshToken = "";

        await user.save();

        res.status(200).json({
            status: true,
            message: "Logged out successfully.",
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
            throw new ApiError(404, "User not found.");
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

        res.status(200).json({
            status: true,
            message: "Password updated successfully.",
        });
    } catch (err) {
        next(err);
    }
};

const deleteAccount = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            throw new ApiError(404, "User not found.");
        }

        const existingPublicId = user.profileImage?.public_id || user.profileImage?.publicId;
        if (existingPublicId) {
            try {
                await cloudinary.uploader.destroy(existingPublicId, {
                    resource_type: "image",
                });
            } catch (error) {
                console.error("Profile image delete warning:", error.message);
            }
        }

        user.isActive = false;
        user.refreshToken = null;
        await user.save();

        res.status(200).json({
            status: true,
            message: "Account deactivated successfully.",
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    register,
    login,
    refreshAccessToken,
    profile,
    resendOTP,
    sendLoginOTP,
    verifyLoginOTP,
    completeAddress,
    forgotPassword,
    verifyOTP,
    resetPassword,
    changePassword,
    deleteAccount,
    logout,
};
