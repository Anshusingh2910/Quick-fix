const axios = require("axios");

const sendSMS = async ({ phone }) => {
    try {
        const mobile = phone.replace(/\D/g, "");

        const apiKey = process.env.TWOFACTOR_API_KEY;

        if (!apiKey) {
            throw new Error("TWOFACTOR_API_KEY is missing.");
        }

        const templateName = "OTP1";

        const url =
            `https://2factor.in/API/V1/` +
            `${apiKey}/SMS/` +
            `${mobile}/AUTOGEN2/${templateName}`;

        console.log("📱 2FACTOR OTP REQUEST:", {
            mobile,
            templateName,
        });

        const response = await axios.get(url);

        console.log(
            "✅ 2FACTOR OTP RESPONSE:",
            response.data
        );

        if (response.data?.Status !== "Success") {
            throw new Error(
                response.data?.Details ||
                "2Factor OTP failed."
            );
        }

        return response.data;

    } catch (error) {
        console.error(
            "❌ 2FACTOR SMS ERROR:",
            error.response?.data ||
            error.message
        );

        throw new Error("Unable to send OTP.");
    }
};

module.exports = sendSMS;