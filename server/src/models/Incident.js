import mongoose from "mongoose";

export const INCIDENT_SEVERITIES = ["Low", "Medium", "High", "Critical"];
export const INCIDENT_STATUSES = ["Investigating", "Monitoring", "Resolved"];

const incidentUpdateSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true, minlength: 1 },
    status: { type: String, enum: INCIDENT_STATUSES, required: true },
    createdAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 1 },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    severity: {
      type: String,
      enum: INCIDENT_SEVERITIES,
      required: true,
    },
    status: {
      type: String,
      enum: INCIDENT_STATUSES,
      required: true,
      default: "Investigating",
    },
    updates: { type: [incidentUpdateSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Incident", incidentSchema);
