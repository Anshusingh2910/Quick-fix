const Joi = require("joi");

const registerSchema = Joi.object({
    name: Joi.string().trim().required(),
    email: Joi.string().trim().email().required(),
    password: Joi.string().min(6).max(64).required(),
    phone: Joi.string().trim().pattern(/^[0-9]{10}$/).required(),
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(64).required(),
});
const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().required(),
});


const verifyOTPSchema = Joi.object({
    otp: Joi.alternatives()
        .try(
            Joi.string().trim().pattern(/^\d{6}$/),
            Joi.number().integer().min(100000).max(999999)
        )
        .required()
        .messages({
            "any.required": "OTP is required",
            "alternatives.match": "OTP must be a valid 6-digit number",
        }),
});

const resetPasswordSchema = Joi.object({
    password: Joi.string().min(6).max(64).required(),
    confirmPassword: Joi.string()
        .valid(Joi.ref("password"))
        .optional()
        .messages({
            "any.only": "Passwords do not match.",
        }),
});

const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().min(6).max(64).required(),
    newPassword: Joi.string().min(6).max(64).required(),
});


const mechanicSchema = Joi.object({
    shopName: Joi.string().trim().required(),
    experience: Joi.number().integer().min(0).max(60).required(),
    specialization: Joi.string().required(),
    description: Joi.string().trim().min(10).max(1000).required(),
    serviceArea: Joi.number().min(1).max(20).required(),
});
const vehicleSchema = Joi.object({
    vehicleType: Joi.string()
        .valid(
            "bike",
            "car",
            "scooter",
            "truck",
            "van"
        )
        .required(),

    fuelType: Joi.string()
        .valid(
            "petrol",
            "diesel",
            "cng",
            "electric",
        )
        .required(),
    company: Joi.string().trim().min(2).max(50).optional(),
    brand: Joi.string().trim().min(2).max(50).optional(),
    model: Joi.string().trim().min(1).max(50).required(),
    variant: Joi.string().trim().max(50).allow("").optional(),
    year: Joi.number().integer().optional(),
    registrationNumber: Joi.string().trim().uppercase().required(),
}).or("company", "brand");

const bookingSchema = Joi.object({
    vehicle: Joi.string().trim().required(),
    serviceType: Joi.string()
        .valid(
            "battery",
            "puncture",
            "repair",
            "towing",
            "fuel",
            "charging"
        ).required(),
    notes: Joi.string().trim().allow("").max(500).optional(),
    latitude: Joi.number()
        .min(-90)
        .max(90)
        .required(),

    longitude: Joi.number()
        .min(-180)
        .max(180)
        .required()

});

module.exports = {
    registerSchema,
    forgotPasswordSchema,
    verifyOTPSchema,
    resetPasswordSchema,
    changePasswordSchema,
    loginSchema,
    mechanicSchema,
    vehicleSchema,
    bookingSchema,
};