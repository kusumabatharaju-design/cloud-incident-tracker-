import "dotenv/config";
import mongoose from "mongoose";
import { connectToDatabase } from "./config/db.js";
import Incident from "./models/Incident.js";
import Service from "./models/Service.js";

const services = [
  {
    name: "API Gateway",
    description: "Public API and request routing",
    status: "Operational",
  },
  {
    name: "Payments",
    description: "Payment processing and settlement",
    status: "Degraded",
  },
  {
    name: "Customer Dashboard",
    description: "Customer-facing web application",
    status: "Operational",
  },
];

try {
  await connectToDatabase();
  await Incident.deleteMany({});
  await Service.deleteMany({});
  const createdServices = await Service.insertMany(services);
  await Incident.create({
    title: "Elevated payment processing latency",
    serviceId: createdServices[1]._id,
    severity: "Medium",
    status: "Monitoring",
    updates: [
      {
        message: "Mitigation applied; monitoring payment processing latency.",
        status: "Monitoring",
      },
    ],
  });
  console.log("Seeded 3 services and 1 incident.");
} catch (error) {
  console.error("Failed to seed database:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
