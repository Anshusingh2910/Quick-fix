const express = require("express");
const { auth, roleAuth } = require("../middleware/authmiddleware");

const {
    createProduct,
    getAllProducts,
    getProductById,
    getFeaturedProducts,
    getBestSellerProducts,
    getProductsByProblem,
    updateProduct,
    deleteProduct,
} = require("../controller/productController");

const app = express.Router();
// Get all active products
app.get("/", getAllProducts);

// Get featured products
app.get("/featured", getFeaturedProducts);

// Get best seller products
app.get("/best-sellers", getBestSellerProducts);

// Get products according to problem
// Example:
// /product/recommendations?problem=Brake Problem
app.get("/recommendations", getProductsByProblem);

// Get single product
app.get("/:productId", getProductById);


// ==========================================
// ADMIN PRODUCT ROUTES
// ==========================================

// Create product (Admin only)
app.post("/", auth, roleAuth("admin"), createProduct);

// Update product (Admin only)
app.patch("/:productId", auth, roleAuth("admin"), updateProduct);

// Delete product (Admin only)
app.delete("/:productId", auth, roleAuth("admin"), deleteProduct);


module.exports = app;