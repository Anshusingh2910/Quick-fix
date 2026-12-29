import api from "./api";

// ==========================================
// GET ALL PRODUCTS
// ==========================================

export const getAllProducts = async () => {
    const response = await api.get("/product");

    return response.data;
};


// ==========================================
// GET FEATURED PRODUCTS
// ==========================================

export const getFeaturedProducts = async () => {
    const response = await api.get("/product/featured");

    return response.data;
};


// ==========================================
// GET BEST SELLER PRODUCTS
// ==========================================

export const getBestSellerProducts = async () => {
    const response = await api.get("/product/best-sellers");

    return response.data;
};


// ==========================================
// GET PRODUCTS BY PROBLEM
// ==========================================

export const getProductsByProblem = async (problem) => {
    const response = await api.get(
        "/product/recommendations",
        {
            params: {
                problem,
            },
        }
    );

    return response.data;
};


// ==========================================
// GET SINGLE PRODUCT
// ==========================================

export const getProductById = async (productId) => {
    const response = await api.get(
        `/product/${productId}`
    );

    return response.data;
};


// ==========================================
// CREATE PRODUCT
// ==========================================

export const createProduct = async (productData) => {
    const response = await api.post(
        "/product",
        productData
    );

    return response.data;
};


// ==========================================
// UPDATE PRODUCT
// ==========================================

export const updateProduct = async (
    productId,
    productData
) => {
    const response = await api.patch(
        `/product/${productId}`,
        productData
    );

    return response.data;
};


// ==========================================
// DELETE PRODUCT
// ==========================================

export const deleteProduct = async (productId) => {
    const response = await api.delete(
        `/product/${productId}`
    );

    return response.data;
};