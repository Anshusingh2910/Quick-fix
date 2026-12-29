const mongoose = require("mongoose")
const dotenv = require("dotenv");
dotenv.config();

const dns = require("dns");

dns.setDefaultResultOrder("ipv4first");
dns.setServers(["1.1.1.1", "8.8.8.8"]);


const Product = require("../model/productModel");
const Service = require("../model/serviceModel");


const products = [
    {
        name: "Engine Oil 4T",
        description:
            "Premium engine oil for smooth engine performance and regular vehicle maintenance.",
        category: "Engine & Maintenance",
        brand: "Castrol",
        price: 699,
        oldPrice: 799,
        discount: 13,
        image: "https://placehold.co/600x400?text=Engine+Oil+4T",
        stock: 50,
        rating: 4.8,
        reviews: 124,
        tag: "Best Seller",
        serviceName: "Vehicle Service",
        problems: [
            "engine problem",
            "engine oil",
            "engine noise",
            "engine maintenance",
            "maintenance",
            "oil change",
        ],
        isFeatured: true,
        isBestSeller: true,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Engine Oil 1L",
        description:
            "High-performance engine oil suitable for routine engine maintenance and oil replacement.",
        category: "Engine & Maintenance",
        brand: "Motul",
        price: 749,
        oldPrice: 849,
        discount: 12,
        image: "https://placehold.co/600x400?text=Engine+Oil+1L",
        stock: 40,
        rating: 4.7,
        reviews: 98,
        tag: "Popular",
        serviceName: "Vehicle Service",
        problems: [
            "engine problem",
            "engine oil",
            "oil change",
            "engine noise",
            "maintenance",
        ],
        isFeatured: true,
        isBestSeller: false,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Oil Filter",
        description:
            "Reliable oil filter designed to help keep engine oil clean and support engine performance.",
        category: "Engine & Maintenance",
        brand: "Bosch",
        price: 299,
        oldPrice: 349,
        discount: 14,
        image: "https://placehold.co/600x400?text=Oil+Filter",
        stock: 60,
        rating: 4.6,
        reviews: 76,
        tag: "Maintenance",
        serviceName: "Vehicle Service",
        problems: [
            "engine problem",
            "engine oil",
            "oil filter",
            "oil change",
            "maintenance",
        ],
        isFeatured: false,
        isBestSeller: true,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Air Filter",
        description:
            "Quality air filter that helps maintain clean airflow to the engine.",
        category: "Engine & Maintenance",
        brand: "Bosch",
        price: 399,
        oldPrice: 449,
        discount: 11,
        image: "https://placehold.co/600x400?text=Air+Filter",
        stock: 45,
        rating: 4.5,
        reviews: 64,
        tag: "Maintenance",
        serviceName: "Vehicle Service",
        problems: [
            "engine problem",
            "low mileage",
            "mileage problem",
            "air filter",
            "engine maintenance",
            "maintenance",
        ],
        isFeatured: false,
        isBestSeller: false,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Brake Oil",
        description:
            "High-quality brake fluid designed for reliable braking system performance.",
        category: "Brakes",
        brand: "Bosch",
        price: 499,
        oldPrice: 549,
        discount: 9,
        image: "https://placehold.co/600x400?text=Brake+Oil",
        stock: 35,
        rating: 4.7,
        reviews: 83,
        tag: "Safety",
        serviceName: "Emergency Repair",
        problems: [
            "brake problem",
            "braking problem",
            "brake oil",
            "soft brake",
            "brake maintenance",
        ],
        isFeatured: true,
        isBestSeller: true,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Brake Pads",
        description:
            "Durable brake pads designed to provide dependable stopping performance.",
        category: "Brakes",
        brand: "TVS",
        price: 1299,
        oldPrice: 1499,
        discount: 13,
        image: "https://placehold.co/600x400?text=Brake+Pads",
        stock: 25,
        rating: 4.8,
        reviews: 112,
        tag: "Top Rated",
        serviceName: "Emergency Repair",
        problems: [
            "brake problem",
            "brake noise",
            "braking problem",
            "weak brake",
            "brake pads",
            "brake maintenance",
        ],
        isFeatured: true,
        isBestSeller: true,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Radiator Coolant",
        description:
            "Engine coolant designed to help maintain proper engine temperature.",
        category: "Cooling System",
        brand: "Castrol",
        price: 450,
        oldPrice: 499,
        discount: 10,
        image: "https://placehold.co/600x400?text=Radiator+Coolant",
        stock: 30,
        rating: 4.6,
        reviews: 58,
        tag: "Popular",
        serviceName: "Emergency Repair",
        problems: [
            "engine overheating",
            "overheating",
            "coolant problem",
            "radiator problem",
            "engine temperature",
        ],
        isFeatured: false,
        isBestSeller: false,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Car Battery",
        description:
            "Reliable vehicle battery suitable for replacement and battery assistance.",
        category: "Battery",
        brand: "Amaron",
        price: 4999,
        oldPrice: 5499,
        discount: 9,
        image: "https://placehold.co/600x400?text=Car+Battery",
        stock: 15,
        rating: 4.8,
        reviews: 143,
        tag: "Best Seller",
        serviceName: "Battery Assistance",
        problems: [
            "battery problem",
            "car not starting",
            "vehicle not starting",
            "dead battery",
            "battery dead",
            "starting problem",
        ],
        isFeatured: true,
        isBestSeller: true,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Tubeless Puncture Repair Kit",
        description:
            "Compact puncture repair kit for quick tubeless tyre repairs.",
        category: "Tyre & Wheel",
        brand: "CEAT",
        price: 349,
        oldPrice: 399,
        discount: 13,
        image: "https://placehold.co/600x400?text=Puncture+Repair+Kit",
        stock: 50,
        rating: 4.5,
        reviews: 71,
        tag: "Useful",
        serviceName: "Tyre & Wheel",
        problems: [
            "tyre problem",
            "puncture",
            "tyre puncture",
            "flat tyre",
            "wheel problem",
        ],
        isFeatured: false,
        isBestSeller: true,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Car Wiper Blades",
        description:
            "Durable wiper blades designed for clear visibility during rain and bad weather.",
        category: "Vehicle Essentials",
        brand: "Bosch",
        price: 599,
        oldPrice: 699,
        discount: 14,
        image: "https://placehold.co/600x400?text=Wiper+Blades",
        stock: 30,
        rating: 4.6,
        reviews: 52,
        tag: "Essential",
        serviceName: "Vehicle Inspection",
        problems: [
            "wiper problem",
            "visibility problem",
            "wiper blade",
            "rain visibility",
            "vehicle inspection",
        ],
        isFeatured: false,
        isBestSeller: false,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Emergency Tyre Inflator",
        description:
            "Portable tyre inflator for convenient tyre pressure management during emergencies.",
        category: "Tyre & Wheel",
        brand: "Michelin",
        price: 1899,
        oldPrice: 2199,
        discount: 14,
        image: "https://placehold.co/600x400?text=Tyre+Inflator",
        stock: 20,
        rating: 4.7,
        reviews: 89,
        tag: "Emergency",
        serviceName: "Tyre & Wheel",
        problems: [
            "tyre problem",
            "low tyre pressure",
            "flat tyre",
            "tyre pressure",
            "wheel problem",
        ],
        isFeatured: true,
        isBestSeller: false,
        isServiceProduct: true,
        isActive: true,
    },

    {
        name: "Car Emergency Tool Kit",
        description:
            "Multi-purpose emergency tool kit for basic roadside vehicle assistance.",
        category: "Emergency Essentials",
        brand: "QuickFix",
        price: 999,
        oldPrice: 1199,
        discount: 17,
        image: "https://placehold.co/600x400?text=Emergency+Tool+Kit",
        stock: 25,
        rating: 4.7,
        reviews: 67,
        tag: "Emergency",
        serviceName: "Emergency Repair",
        problems: [
            "emergency",
            "vehicle breakdown",
            "roadside emergency",
            "emergency repair",
            "vehicle problem",
        ],
        isFeatured: true,
        isBestSeller: false,
        isServiceProduct: true,
        isActive: true,
    },
];

const seedProducts = async () => {
    try {
        await mongoose.connect(process.env.CONNECTION_STRING);

        console.log("Database connected");

        for (const productData of products) {
            const existingProduct = await Product.findOne({
                name: productData.name,
            });

            if (existingProduct) {
                console.log(`Already exists: ${productData.name}`);
                continue;
            }

            const service = await Service.findOne({
                name: productData.serviceName,
            });

            if (!service) {
                console.log(
                    `Service not found for ${productData.name}: ${productData.serviceName}`
                );
                continue;
            }

            const product = await Product.create({
                name: productData.name,
                description: productData.description,
                category: productData.category,
                brand: productData.brand,
                price: productData.price,
                oldPrice: productData.oldPrice,
                discount: productData.discount,
                images: productData.images
                    ? productData.images
                    : productData.image
                        ? [productData.image]
                        : [],
                stock: productData.stock,
                rating: productData.rating,
                reviews: productData.reviews,
                tag: productData.tag,

                services: [service._id],

                problems: productData.problems,

                isFeatured: productData.isFeatured,
                isBestSeller: productData.isBestSeller,
                isServiceProduct: productData.isServiceProduct,
                isActive: productData.isActive,
            });

            console.log(`Created: ${product.name}`);
        }

        console.log("Product seed completed successfully");
    } catch (error) {
        console.error("Product seed error:", error.message);
    } finally {
        await mongoose.connection.close();
        console.log("Database connection closed");
    }
};

seedProducts();