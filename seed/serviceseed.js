const dotenv = require("dotenv");
dotenv.config();

const dns = require("dns");

dns.setDefaultResultOrder("ipv4first");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const mongoose = require("mongoose");
const Service = require("../model/serviceModel");

const services = [
    {
        name: "Vehicle Service",
        description: "Complete vehicle servicing and regular maintenance.",
        category: "Maintenance",
        image: "",
        isActive: true,
    },
    {
        name: "Emergency Repair",
        description: "Quick roadside repair assistance for vehicle problems.",
        category: "Repair",
        image: "",
        isActive: true,
    },
    {
        name: "Tyre & Wheel",
        description: "Tyre puncture, tyre replacement and wheel assistance.",
        category: "Tyre",
        image: "",
        isActive: true,
    },
    {
        name: "Battery Assistance",
        description: "Battery jump start, replacement and emergency battery support.",
        category: "Battery",
        image: "",
        isActive: true,
    },
    {
        name: "Towing Assistance",
        description: "Safe vehicle towing assistance during breakdowns and emergencies.",
        category: "Towing",
        image: "",
        isActive: true,
    },
    {
        name: "Vehicle Inspection",
        description: "Vehicle inspection and basic condition checking.",
        category: "Inspection",
        image: "",
        isActive: true,
    },
];

const seedServices = async () => {
    try {
        await mongoose.connect(process.env.CONNECTION_STRING);

        console.log("Database connected");

        for (const service of services) {
            const existingService = await Service.findOne({
                name: service.name,
            });

            if (existingService) {
                console.log(`Already exists: ${service.name}`);
                continue;
            }

            await Service.create(service);

            console.log(`Created: ${service.name}`);
        }

        console.log("Service seed completed successfully");
    } catch (error) {
        console.error("Service seed error:", error);
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
        }

        console.log("Database connection closed");
    }
};

seedServices();