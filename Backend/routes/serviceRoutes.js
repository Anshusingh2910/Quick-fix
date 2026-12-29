const express = require("express");
const { auth, roleAuth } = require("../middleware/authmiddleware");

const {
    createService,
    getAllServices,
    getServiceById,
    updateService,
    deleteService,
} = require("../controller/serviceController");

const app = express.Router();


// ==========================================
// PUBLIC SERVICE ROUTES
// ==========================================

// Get all active services
app.get("/", getAllServices);

// Get single service
app.get("/:serviceId", getServiceById);


// ==========================================
// ADMIN SERVICE ROUTES
// ==========================================

// Create service (Admin only)
app.post("/", auth, roleAuth("admin"), createService);

// Update service (Admin only)
app.patch("/:serviceId", auth, roleAuth("admin"), updateService);

// Delete service (Admin only)
app.delete("/:serviceId", auth, roleAuth("admin"), deleteService);


module.exports = app;