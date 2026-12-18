import mongoose from "mongoose";

export const SERVICE_STATUSES = ["Operational", "Degraded", "Outage"];

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1 },
    description: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: SERVICE_STATUSES,
      required: true,
      default: "Operational",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Service", serviceSchema);
