import { Router } from "express";
import Service from "../models/Service.js";
import { validate } from "../middleware/validate.js";
import {
  createServiceSchema,
  idParamSchema,
  updateServiceSchema,
} from "../validation/schemas.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const services = await Service.find().sort({ name: 1 });
    res.json(services);
  })
);

router.post(
  "/",
  validate(createServiceSchema),
  asyncHandler(async (req, res) => {
    const service = await Service.create(req.validated.body);
    res.status(201).json(service);
  })
);

router.get(
  "/:id",
  validate(idParamSchema),
  asyncHandler(async (req, res) => {
    const service = await Service.findById(req.validated.params.id);
    if (!service) return res.status(404).json({ error: "Service not found" });
    return res.json(service);
  })
);

router.patch(
  "/:id",
  validate(updateServiceSchema),
  asyncHandler(async (req, res) => {
    const service = await Service.findByIdAndUpdate(
      req.validated.params.id,
      req.validated.body,
      { new: true, runValidators: true }
    );
    if (!service) return res.status(404).json({ error: "Service not found" });
    return res.json(service);
  })
);

router.delete(
  "/:id",
  validate(idParamSchema),
  asyncHandler(async (req, res) => {
    const service = await Service.findByIdAndDelete(req.validated.params.id);
    if (!service) return res.status(404).json({ error: "Service not found" });
    return res.status(204).end();
  })
);

export default router;
