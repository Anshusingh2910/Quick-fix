const Service = require("../model/serviceModel");
const ApiError = require("../utilities/ApiError");

// ==========================================
// CREATE SERVICE
// ==========================================

const createService = async (req, res, next) => {
    try {
        const {
            name,
            description,
            category,
            image,
        } = req.body;

        if (!name || !description || !category) {
            throw new ApiError(
                400,
                "Name, description and category are required."
            );
        }

        const existingService = await Service.findOne({
            name: name.trim(),
        });

        if (existingService) {
            throw new ApiError(
                409,
                "Service with this name already exists."
            );
        }

        const service = await Service.create({
            name,
            description,
            category,
            image,
        });

        res.status(201).json({
            success: true,
            message: "Service created successfully.",
            service,
        });
    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET ALL SERVICES
// ==========================================

const getAllServices = async (req, res, next) => {
    try {
        const services = await Service.find({
            isActive: true,
        }).sort({
            createdAt: -1,
        });

        res.status(200).json({
            success: true,
            count: services.length,
            services,
        });
    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET SINGLE SERVICE
// ==========================================

const getServiceById = async (req, res, next) => {
    try {
        const { serviceId } = req.params;

        const service = await Service.findOne({
            _id: serviceId,
            isActive: true,
        });

        if (!service) {
            throw new ApiError(404, "Service not found.");
        }

        res.status(200).json({
            success: true,
            service,
        });
    } catch (error) {
        next(error);
    }
};


// ==========================================
// UPDATE SERVICE
// ==========================================

const updateService = async (req, res, next) => {
    try {
        const { serviceId } = req.params;

        const service = await Service.findById(serviceId);

        if (!service) {
            throw new ApiError(404, "Service not found.");
        }

        const {
            name,
            description,
            category,
            image,
            isActive,
        } = req.body;

        if (name !== undefined) {
            const existingService = await Service.findOne({
                name: name.trim(),
                _id: {
                    $ne: serviceId,
                },
            });

            if (existingService) {
                throw new ApiError(
                    409,
                    "Service with this name already exists."
                );
            }

            service.name = name;
        }

        if (description !== undefined) {
            service.description = description;
        }

        if (category !== undefined) {
            service.category = category;
        }

        if (image !== undefined) {
            service.image = image;
        }

        if (isActive !== undefined) {
            service.isActive = isActive;
        }

        await service.save();

        res.status(200).json({
            success: true,
            message: "Service updated successfully.",
            service,
        });
    } catch (error) {
        next(error);
    }
};


// ==========================================
// DELETE SERVICE
// ==========================================

const deleteService = async (req, res, next) => {
    try {
        const { serviceId } = req.params;

        const service = await Service.findById(serviceId);

        if (!service) {
            throw new ApiError(404, "Service not found.");
        }

        // Soft delete
        service.isActive = false;

        await service.save();

        res.status(200).json({
            success: true,
            message: "Service deleted successfully.",
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    createService,
    getAllServices,
    getServiceById,
    updateService,
    deleteService,
};