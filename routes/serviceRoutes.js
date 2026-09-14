const express = require("express");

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

// Create service
app.post("/", createService);

// Update service
app.patch("/:serviceId", updateService);

// Delete service
app.delete("/:serviceId", deleteService);


module.exports = app;