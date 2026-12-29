const express = require("express");
const dns = require("dns");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
require("dotenv").config();
require("dns").setDefaultResultOrder("ipv4first");
const connectDB = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const mechanicRoutes = require("./routes/mechanicRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const aiRoutes = require("./routes/aiRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const productRoutes = require("./routes/productRoutes");
const serviceRoutes = require("./routes/serviceRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");
dns.setServers(["1.1.1.1", "8.8.8.8"]);
connectDB();
const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Basic security headers for API responses
app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
});

const allowedOrigins = [
    "https://anshusingh2910.github.io",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
    cors({
        origin: allowedOrigins,
        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS",
        ],
        allowedHeaders: [
            "Content-Type",
            "Authorization",
            "AdminToken",
        ],
        credentials: true,
    })
);

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 400,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: false,
        message: "Too many requests from this IP. Please try again later.",
    },
});
app.use(apiLimiter);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "QuickFix Backend is running",
    });
});
app.use("/user", userRoutes);
app.use("/mechanic", mechanicRoutes);
app.use("/vehicle", vehicleRoutes);
app.use("/booking", bookingRoutes);
app.use("/admin", adminRoutes);
app.use("/ai", aiRoutes);
app.use("/notification", notificationRoutes);
app.use("/product", productRoutes);
app.use("/service", serviceRoutes);

app.use((req, res) => {
    res.status(404).json({
        status: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});