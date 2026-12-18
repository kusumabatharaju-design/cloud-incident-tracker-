const API_URL = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status})`);
  }

  return response.status === 204 ? null : response.json();
}

export const api = {
  getServices: () => request("/services"),
  createService: (service) =>
    request("/services", { method: "POST", body: JSON.stringify(service) }),
  updateService: (id, changes) =>
    request(`/services/${id}`, { method: "PATCH", body: JSON.stringify(changes) }),
  getIncidents: () => request("/incidents"),
  createIncident: (incident) =>
    request("/incidents", { method: "POST", body: JSON.stringify(incident) }),
  updateIncident: (id, changes) =>
    request(`/incidents/${id}`, { method: "PATCH", body: JSON.stringify(changes) }),
  addIncidentUpdate: (id, update) =>
    request(`/incidents/${id}/updates`, {
      method: "POST",
      body: JSON.stringify(update),
    }),
};
