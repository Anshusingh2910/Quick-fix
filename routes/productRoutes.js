const express = require("express");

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

// Create product
app.post("/", createProduct);

// Update product
app.patch("/:productId", updateProduct);

// Delete product
app.delete("/:productId", deleteProduct);


module.exports = app;