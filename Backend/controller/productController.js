const Product = require("../model/productModel");
const ApiError = require("../utilities/ApiError");


// ===============================
// CREATE PRODUCT
// ===============================
const createProduct = async (req, res, next) => {
    try {
        const {
            name,
            description,
            category,
            brand,
            price,
            oldPrice,
            discount,
            images,
            stock,
            tag,
            services,
            problems,
            isFeatured,
            isBestSeller,
            isServiceProduct,
        } = req.body;


        // Required fields
        if (
            !name ||
            !description ||
            !category ||
            price === undefined ||
            !images ||
            !Array.isArray(images) ||
            images.length === 0
        ) {
            throw new ApiError(
                400,
                "Name, description, category, price and at least one image are required."
            );
        }


        const product = await Product.create({
            name,
            description,
            category,
            brand,
            price,
            oldPrice,
            discount,
            images,
            stock,
            tag,
            services,
            problems,
            isFeatured,
            isBestSeller,
            isServiceProduct,
        });


        res.status(201).json({
            success: true,
            message: "Product created successfully.",
            product,
        });
    } catch (error) {
        next(error);
    }
};


// ===============================
// GET ALL PRODUCTS
// ===============================
const getAllProducts = async (req, res, next) => {
    try {
        const products = await Product.find({
            isActive: true,
        })
            .populate("services")
            .sort({ createdAt: -1 });


        res.status(200).json({
            success: true,
            count: products.length,
            products,
        });
    } catch (error) {
        next(error);
    }
};


// ===============================
// GET PRODUCT BY ID
// ===============================
const getProductById = async (req, res, next) => {
    try {
        const { productId } = req.params;


        const product = await Product.findOne({
            _id: productId,
            isActive: true,
        }).populate("services");


        if (!product) {
            throw new ApiError(404, "Product not found.");
        }


        res.status(200).json({
            success: true,
            product,
        });
    } catch (error) {
        next(error);
    }
};


// ===============================
// GET FEATURED PRODUCTS
// ===============================
const getFeaturedProducts = async (req, res, next) => {
    try {
        const products = await Product.find({
            isActive: true,
            isFeatured: true,
        })
            .populate("services")
            .sort({ createdAt: -1 });


        res.status(200).json({
            success: true,
            count: products.length,
            products,
        });
    } catch (error) {
        next(error);
    }
};


// ===============================
// GET BEST SELLERS
// ===============================
const getBestSellerProducts = async (req, res, next) => {
    try {
        const products = await Product.find({
            isActive: true,
            isBestSeller: true,
        })
            .populate("services")
            .sort({ createdAt: -1 });


        res.status(200).json({
            success: true,
            count: products.length,
            products,
        });
    } catch (error) {
        next(error);
    }
};


// ===============================
// GET PRODUCTS BY PROBLEM
// ===============================
const getProductsByProblem = async (req, res, next) => {
    try {
        const { problem } = req.query;


        if (!problem) {
            throw new ApiError(400, "Problem is required.");
        }


        const products = await Product.find({
            isActive: true,
            problems: {
                $regex: problem,
                $options: "i",
            },
        })
            .populate("services")
            .sort({ rating: -1 });


        res.status(200).json({
            success: true,
            count: products.length,
            products,
        });
    } catch (error) {
        next(error);
    }
};


// ===============================
// UPDATE PRODUCT
// ===============================
const updateProduct = async (req, res, next) => {
    try {
        const { productId } = req.params;


        const product = await Product.findById(productId);


        if (!product) {
            throw new ApiError(404, "Product not found.");
        }


        const {
            name,
            description,
            category,
            brand,
            price,
            oldPrice,
            discount,
            images,
            stock,
            tag,
            services,
            problems,
            isFeatured,
            isBestSeller,
            isServiceProduct,
            isActive,
        } = req.body;


        if (name !== undefined) {
            product.name = name;
        }

        if (description !== undefined) {
            product.description = description;
        }

        if (category !== undefined) {
            product.category = category;
        }

        if (brand !== undefined) {
            product.brand = brand;
        }

        if (price !== undefined) {
            product.price = price;
        }

        if (oldPrice !== undefined) {
            product.oldPrice = oldPrice;
        }

        if (discount !== undefined) {
            product.discount = discount;
        }


        // Multiple images
        if (images !== undefined) {
            if (!Array.isArray(images)) {
                throw new ApiError(400, "Images must be an array.");
            }

            if (images.length === 0) {
                throw new ApiError(
                    400,
                    "At least one product image is required."
                );
            }

            product.images = images;
        }


        if (stock !== undefined) {
            product.stock = stock;
        }

        if (tag !== undefined) {
            product.tag = tag;
        }

        if (services !== undefined) {
            product.services = services;
        }

        if (problems !== undefined) {
            product.problems = problems;
        }

        if (isFeatured !== undefined) {
            product.isFeatured = isFeatured;
        }

        if (isBestSeller !== undefined) {
            product.isBestSeller = isBestSeller;
        }

        if (isServiceProduct !== undefined) {
            product.isServiceProduct = isServiceProduct;
        }

        if (isActive !== undefined) {
            product.isActive = isActive;
        }


        await product.save();


        res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            product,
        });
    } catch (error) {
        next(error);
    }
};


// ===============================
// DELETE PRODUCT
// ===============================
const deleteProduct = async (req, res, next) => {
    try {
        const { productId } = req.params;


        const product = await Product.findById(productId);


        if (!product) {
            throw new ApiError(404, "Product not found.");
        }


        // Soft delete
        product.isActive = false;

        await product.save();


        res.status(200).json({
            success: true,
            message: "Product deleted successfully.",
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    getFeaturedProducts,
    getBestSellerProducts,
    getProductsByProblem,
    updateProduct,
    deleteProduct,
};