import { z } from "zod";
import {
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
} from "../models/Incident.js";
import { SERVICE_STATUSES } from "../models/Service.js";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");
const nonEmptyString = z.string().trim().min(1);
const serviceFields = {
  name: nonEmptyString,
  description: z.string().trim().optional(),
  status: z.enum(SERVICE_STATUSES).optional(),
};

export const createServiceSchema = z.object({
  body: z.object(serviceFields).strict(),
});

export const updateServiceSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object(serviceFields).partial().strict().refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required"
  ),
});

const incidentFields = {
  title: nonEmptyString,
  serviceId: objectId,
  severity: z.enum(INCIDENT_SEVERITIES),
  status: z.enum(INCIDENT_STATUSES).optional(),
};

export const createIncidentSchema = z.object({
  body: z.object(incidentFields).strict(),
});

export const updateIncidentSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object(incidentFields).partial().strict().refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required"
  ),
});

export const idParamSchema = z.object({
  params: z.object({ id: objectId }),
});

export const incidentUpdateSchema = z.object({
  params: z.object({ id: objectId }),
  body: z.object({
    message: nonEmptyString,
    status: z.enum(INCIDENT_STATUSES),
  }).strict(),
});
