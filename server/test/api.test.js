import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../src/app.js";

describe("Cloud Incident Tracker API", () => {
  let mongo;
  let serviceId;
  let incidentId;

  before(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });

  after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it("creates, lists, updates, and deletes services with validation", async () => {
    const invalid = await request(app)
      .post("/api/services")
      .send({ name: "API Gateway", status: "Broken" });
    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error, "Validation failed");

    const created = await request(app)
      .post("/api/services")
      .send({
        name: "API Gateway",
        description: "Public API",
        status: "Operational",
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.name, "API Gateway");
    serviceId = created.body._id;

    const listed = await request(app).get("/api/services");
    assert.equal(listed.status, 200);
    assert.equal(listed.body.length, 1);
    assert.equal(listed.body[0]._id, serviceId);

    const updated = await request(app)
      .patch(`/api/services/${serviceId}`)
      .send({ status: "Degraded" });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.status, "Degraded");

    const malformedId = await request(app).get("/api/services/not-an-id");
    assert.equal(malformedId.status, 400);

    const deleted = await request(app).delete(`/api/services/${serviceId}`);
    assert.equal(deleted.status, 204);
    const missing = await request(app).get(`/api/services/${serviceId}`);
    assert.equal(missing.status, 404);
  });

  it("creates incidents, validates service references, and records status updates", async () => {
    const service = await request(app)
      .post("/api/services")
      .send({ name: "Payments" });
    serviceId = service.body._id;

    const invalidIncident = await request(app)
      .post("/api/incidents")
      .send({
        title: "Payment delay",
        serviceId,
        severity: "Urgent",
      });
    assert.equal(invalidIncident.status, 400);

    const missingService = await request(app)
      .post("/api/incidents")
      .send({
        title: "Payment delay",
        serviceId: new mongoose.Types.ObjectId().toString(),
        severity: "High",
      });
    assert.equal(missingService.status, 404);

    const created = await request(app)
      .post("/api/incidents")
      .send({
        title: "Payment delay",
        serviceId,
        severity: "High",
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.status, "Investigating");
    assert.equal(created.body.updates.length, 0);
    incidentId = created.body._id;

    const update = await request(app)
      .post(`/api/incidents/${incidentId}/updates`)
      .send({ message: "Mitigation deployed", status: "Monitoring" });
    assert.equal(update.status, 200);
    assert.equal(update.body.status, "Monitoring");
    assert.equal(update.body.updates.length, 1);
    assert.equal(update.body.updates[0].message, "Mitigation deployed");
    assert.ok(Date.parse(update.body.updates[0].createdAt));

    const listed = await request(app).get("/api/incidents");
    assert.equal(listed.status, 200);
    assert.equal(listed.body[0]._id, incidentId);
    assert.equal(listed.body[0].serviceId.name, "Payments");

    const invalidUpdate = await request(app)
      .post(`/api/incidents/${incidentId}/updates`)
      .send({ message: " ", status: "Done" });
    assert.equal(invalidUpdate.status, 400);

    const deleted = await request(app).delete(`/api/incidents/${incidentId}`);
    assert.equal(deleted.status, 204);
    const missing = await request(app).get(`/api/incidents/${incidentId}`);
    assert.equal(missing.status, 404);
  });

  it("returns consistent errors for malformed JSON and unknown routes", async () => {
    const malformed = await request(app)
      .post("/api/services")
      .set("Content-Type", "application/json")
      .send("{");
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.error, "Malformed JSON request body");

    const unknown = await request(app).get("/api/not-a-route");
    assert.equal(unknown.status, 404);
    assert.match(unknown.body.error, /Route not found/);
  });
});
