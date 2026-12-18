import { Router } from "express";
import Incident from "../models/Incident.js";
import Service from "../models/Service.js";
import { validate } from "../middleware/validate.js";
import {
  createIncidentSchema,
  idParamSchema,
  incidentUpdateSchema,
  updateIncidentSchema,
} from "../validation/schemas.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const incidents = await Incident.find()
      .populate("serviceId", "name status")
      .sort({ createdAt: -1 });
    res.json(incidents);
  })
);

router.post(
  "/",
  validate(createIncidentSchema),
  asyncHandler(async (req, res) => {
    const { serviceId, ...incidentData } = req.validated.body;
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ error: "Service not found" });
    const incident = await Incident.create({ ...incidentData, serviceId });
    return res.status(201).json(incident);
  })
);

router.get(
  "/:id",
  validate(idParamSchema),
  asyncHandler(async (req, res) => {
    const incident = await Incident.findById(req.validated.params.id).populate(
      "serviceId",
      "name status"
    );
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    return res.json(incident);
  })
);

router.patch(
  "/:id",
  validate(updateIncidentSchema),
  asyncHandler(async (req, res) => {
    const changes = req.validated.body;
    if (changes.serviceId) {
      const service = await Service.findById(changes.serviceId);
      if (!service) return res.status(404).json({ error: "Service not found" });
    }

    const incident = await Incident.findByIdAndUpdate(
      req.validated.params.id,
      changes,
      { new: true, runValidators: true }
    );
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    return res.json(incident);
  })
);

router.post(
  "/:id/updates",
  validate(incidentUpdateSchema),
  asyncHandler(async (req, res) => {
    const { message, status } = req.validated.body;
    const incident = await Incident.findByIdAndUpdate(
      req.validated.params.id,
      {
        $set: { status },
        $push: { updates: { message, status, createdAt: new Date() } },
      },
      { new: true, runValidators: true }
    );
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    return res.json(incident);
  })
);

router.delete(
  "/:id",
  validate(idParamSchema),
  asyncHandler(async (req, res) => {
    const incident = await Incident.findByIdAndDelete(req.validated.params.id);
    if (!incident) return res.status(404).json({ error: "Incident not found" });
    return res.status(204).end();
  })
);

export default router;
