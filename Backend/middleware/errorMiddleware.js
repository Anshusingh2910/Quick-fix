const multer = require("multer");

const errorMiddleware = (err, req, res, _next) => {
    let status = err.statusCode || 500;
    let message = err.message || "Something went wrong";

    if (err instanceof multer.MulterError) {
        status = 400;
        if (err.code === "LIMIT_FILE_SIZE") {
            message = "Uploaded file is too large. Maximum size allowed is 5 MB.";
        } else {
            message = err.message || "File upload failed.";
        }
    }

    if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
        status = 400;
        message = "Invalid JSON request body.";
    }

    if (err.code === 11000) {
        status = 400;
        message = "Data already exists with the given input";
    }

    if (err.name === "JsonWebTokenError") {
        status = 401;
        message = "Invalid token";
    }

    if (err.name === "TokenExpiredError") {
        status = 401;
        message = "Token expired. Please login again";
    }

    if (err.name === "CastError") {
        status = 400;
        message = "Invalid ID";
    }

    if (err.name === "ValidationError") {
        status = 400;

        message = Object.values(err.errors)
            .map((item) => item.message)
            .join(", ");
    }

    console.log(
        "status: ", status,
        "message: ", message,
        "timestamp: ",
        new Date(),
        "path: ",
        req.path,
    );

    res.status(status).json({
        status: false,
        message,
        timestamp: new Date(),
        path: req.path,
    });
};

module.exports = errorMiddleware;
