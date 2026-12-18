import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const serviceStatuses = ["Operational", "Degraded", "Outage"];
const incidentStatuses = ["Investigating", "Monitoring", "Resolved"];
const severities = ["Low", "Medium", "High", "Critical"];

function formatTime(date) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

function Badge({ children, kind = "" }) {
  return <span className={`badge ${kind}`}>{children}</span>;
}

function App() {
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [showIncidentForm, setShowIncidentForm] = useState(false);

  const refresh = useCallback(async () => {
    setError("");
    try {
      const [serviceList, incidentList] = await Promise.all([
        api.getServices(),
        api.getIncidents(),
      ]);
      setServices(serviceList);
      setIncidents(incidentList);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const counts = useMemo(
    () => ({
      operational: services.filter((service) => service.status === "Operational").length,
      issues: services.filter((service) => service.status !== "Operational").length,
      activeIncidents: incidents.filter((incident) => incident.status !== "Resolved").length,
    }),
    [services, incidents]
  );

  async function perform(action, message) {
    setError("");
    setNotice("");
    try {
      await action();
      await refresh();
      setNotice(message);
      window.setTimeout(() => setNotice(""), 3500);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Pulse home">
          <span className="brand-mark"><span /></span>
          <span>pulse<span className="brand-dot">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-card">
          <span className="workspace-icon">N</span>
          <span><strong>Northstar Cloud</strong><small>Free plan</small></span>
          <span className="chevron">⌄</span>
        </div>
        <nav className="navigation" aria-label="Main navigation">
          <a className="nav-item active" href="#overview"><span>◫</span> Overview</a>
          <a className="nav-item" href="#services"><span>▦</span> Services</a>
          <a className="nav-item" href="#incidents"><span>◷</span> Incidents
            {counts.activeIncidents > 0 && <span className="nav-count">{counts.activeIncidents}</span>}
          </a>
        </nav>
        <div className="sidebar-bottom">
          <div className="uptime-card">
            <div className="uptime-head"><span>30-day uptime</span><strong>99.98%</strong></div>
            <div className="uptime-bars" aria-label="30-day uptime history">
              {Array.from({ length: 30 }, (_, index) => <i key={index} />)}
            </div>
            <div className="uptime-foot"><span>30 days ago</span><span>Today</span></div>
          </div>
          <div className="profile"><div className="avatar">JD</div><span><strong>Jordan Davis</strong><small>Admin</small></span><span className="chevron">···</span></div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumbs">Workspace <span>/</span> <strong>Status overview</strong></div>
          <div className="top-actions">
            <span className="live-indicator"><i /> Live</span>
            <span className="last-updated">Updated just now</span>
            <button className="icon-button" aria-label="Notifications">♧<i /></button>
            <button className="help-button">Help center <span>↗</span></button>
          </div>
        </header>

        <div className="page">
          <section className="hero">
            <div>
              <div className="eyebrow"><span className="pulse-dot" /> SYSTEM STATUS</div>
              <h1>All systems <em>operational</em></h1>
              <p>Everything is running smoothly across your services.</p>
            </div>
            <div className="hero-meta"><span className="hero-orbit">✳</span><div><strong>Last 24 hours</strong><small>Next update in 1 min</small></div></div>
          </section>

          {error && <div className="alert error-alert" role="alert"><span>!</span>{error}<button onClick={() => setError("")}>Dismiss</button></div>}
          {notice && <div className="alert success-alert" role="status"><span>✓</span>{notice}</div>}

          <section className="metrics" aria-label="Service summary">
            <article className="metric-card"><div className="metric-label">Total services <span className="metric-symbol blue">▦</span></div><div className="metric-value">{loading ? "—" : services.length}</div><div className="metric-foot"><span className="trend">↗</span> Services being monitored</div></article>
            <article className="metric-card"><div className="metric-label">Operational <span className="metric-symbol green">✓</span></div><div className="metric-value">{loading ? "—" : counts.operational}<span className="metric-total"> / {services.length}</span></div><div className="metric-foot"><span className="mini-status green-bg" /> All systems nominal</div></article>
            <article className="metric-card"><div className="metric-label">Active incidents <span className="metric-symbol orange">⚑</span></div><div className="metric-value">{loading ? "—" : counts.activeIncidents}</div><div className="metric-foot"><span className={counts.activeIncidents ? "trend-warn" : "trend"}>{counts.activeIncidents ? "!" : "✓"}</span> {counts.activeIncidents ? "Needs attention" : "No open incidents"}</div></article>
            <article className="metric-card"><div className="metric-label">Service issues <span className="metric-symbol red">⌁</span></div><div className="metric-value">{loading ? "—" : counts.issues}</div><div className="metric-foot"><span className={counts.issues ? "trend-warn" : "trend"}>{counts.issues ? "!" : "✓"}</span> {counts.issues ? "Services impacted" : "No degraded services"}</div></article>
          </section>

          <section className="panel services-panel" id="services">
            <div className="panel-heading">
              <div><div className="section-title"><span className="section-icon">▦</span><h2>Services</h2><span className="count-pill">{services.length}</span></div><p>Monitor the health of your infrastructure</p></div>
              <button className="button secondary-button" onClick={() => setShowServiceForm((value) => !value)}>{showServiceForm ? "Cancel" : "+ Add service"}</button>
            </div>
            {showServiceForm && <ServiceForm onCancel={() => setShowServiceForm(false)} onSubmit={(data) => perform(() => api.createService(data), "Service added successfully.").then(() => setShowServiceForm(false))} />}
            <div className="service-list">
              {loading ? <div className="empty-state">Loading services…</div> : services.length === 0 ? <div className="empty-state"><span className="empty-icon">▦</span><strong>No services yet</strong><span>Add a service to begin monitoring system health.</span><button className="button primary-button" onClick={() => setShowServiceForm(true)}>+ Add your first service</button></div> : services.map((service) => (
                <ServiceRow key={service._id} service={service} onStatusChange={(status) => perform(() => api.updateService(service._id, { status }), `${service.name} status updated.`)} />
              ))}
            </div>
            {!loading && services.length > 0 && <div className="panel-footer"><span>Showing <strong>{services.length}</strong> services</span><span className="footer-healthy"><i /> All services monitored</span></div>}
          </section>

          <section className="panel incidents-panel" id="incidents">
            <div className="panel-heading">
              <div><div className="section-title"><span className="section-icon incident-icon">◷</span><h2>Recent incidents</h2><span className="count-pill">{incidents.length}</span></div><p>Updates and activity from your team</p></div>
              <button className="button primary-button" onClick={() => setShowIncidentForm((value) => !value)} disabled={!services.length}>{showIncidentForm ? "Cancel" : "+ Report incident"}</button>
            </div>
            {showIncidentForm && <IncidentForm services={services} onCancel={() => setShowIncidentForm(false)} onSubmit={(data) => perform(() => api.createIncident(data), "Incident reported successfully.").then(() => setShowIncidentForm(false))} />}
            <div className="incident-list">
              {loading ? <div className="empty-state">Loading incidents…</div> : incidents.length === 0 ? <div className="empty-state compact-empty"><span className="empty-icon">◷</span><strong>No incidents reported</strong><span>When an incident occurs, it will appear here.</span></div> : incidents.map((incident) => <IncidentRow key={incident._id} incident={incident} onUpdate={(data) => perform(() => api.addIncidentUpdate(incident._id, data), "Incident update added.")} />)}
            </div>
            {!loading && incidents.length > 0 && <div className="panel-footer"><span>Showing <strong>{incidents.length}</strong> incidents</span><span className="footer-link">View incident history <b>→</b></span></div>}
          </section>
          <footer className="page-footer"><span>© 2025 Pulse Status</span><span><a href="#services">API status</a><a href="#incidents">Privacy</a><a href="#overview">Terms</a></span></footer>
        </div>
      </main>
    </div>
  );
}

function ServiceRow({ service, onStatusChange }) {
  const [editing, setEditing] = useState(false);
  const tone = service.status.toLowerCase();
  return (
    <article className="service-row">
      <div className={`service-avatar ${tone}`}>{service.name.slice(0, 1).toUpperCase()}</div>
      <div className="service-info"><strong>{service.name}</strong><span>{service.description || "No description"}</span></div>
      <div className="service-health"><span className={`health-dot ${tone}`} /><Badge kind={tone}>{service.status}</Badge></div>
      <span className="service-time">Updated recently</span>
      {editing ? <select aria-label={`Set ${service.name} status`} value={service.status} onChange={(event) => { setEditing(false); onStatusChange(event.target.value); }} onBlur={() => setEditing(false)} autoFocus>{serviceStatuses.map((status) => <option key={status}>{status}</option>)}</select> : <button className="row-menu" aria-label={`Change ${service.name} status`} onClick={() => setEditing(true)}>···</button>}
    </article>
  );
}

function ServiceForm({ onCancel, onSubmit }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Operational");
  return (
    <form className="inline-form" onSubmit={(event) => { event.preventDefault(); onSubmit({ name, description, status }); }}>
      <label>Service name<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} placeholder="e.g. API Gateway" /></label>
      <label>Description<input value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} placeholder="What this service does" /></label>
      <label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}>{serviceStatuses.map((item) => <option key={item}>{item}</option>)}</select></label>
      <div className="form-actions"><button type="button" className="button secondary-button" onClick={onCancel}>Cancel</button><button className="button primary-button">Add service</button></div>
    </form>
  );
}

function IncidentForm({ services, onCancel, onSubmit }) {
  const [title, setTitle] = useState("");
  const [serviceId, setServiceId] = useState(services[0]?._id || "");
  const [severity, setSeverity] = useState("Medium");
  return (
    <form className="inline-form incident-form" onSubmit={(event) => { event.preventDefault(); onSubmit({ title, serviceId, severity }); }}>
      <label>Incident title<input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={160} placeholder="Briefly describe the issue" /></label>
      <label>Service<select value={serviceId} onChange={(event) => setServiceId(event.target.value)} required>{services.map((service) => <option key={service._id} value={service._id}>{service.name}</option>)}</select></label>
      <label>Severity<select value={severity} onChange={(event) => setSeverity(event.target.value)}>{severities.map((item) => <option key={item}>{item}</option>)}</select></label>
      <div className="form-actions"><button type="button" className="button secondary-button" onClick={onCancel}>Cancel</button><button className="button primary-button">Report incident</button></div>
    </form>
  );
}

function IncidentRow({ incident, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState(incident.status);
  const severity = incident.severity.toLowerCase();
  const latest = incident.updates?.at(-1);
  return (
    <article className="incident-row">
      <div className={`incident-marker ${severity}`}>{incident.severity === "Critical" || incident.severity === "High" ? "!" : "i"}</div>
      <div className="incident-main">
        <div className="incident-title-line"><strong>{incident.title}</strong><Badge kind={`severity-${severity}`}>{incident.severity}</Badge><Badge kind={`incident-${incident.status.toLowerCase()}`}>{incident.status}</Badge></div>
        <div className="incident-meta"><span>{incident.serviceId?.name || "Service"}</span><span>·</span><span>{latest ? latest.message : "Incident reported"}</span><span>·</span><span>{formatTime(latest?.createdAt || incident.createdAt)}</span></div>
        {editing && <form className="update-form" onSubmit={(event) => { event.preventDefault(); onUpdate({ message, status }); setEditing(false); setMessage(""); }}><input aria-label="Update message" value={message} onChange={(event) => setMessage(event.target.value)} required placeholder="Add an update for this incident" /><select aria-label="Incident status" value={status} onChange={(event) => setStatus(event.target.value)}>{incidentStatuses.map((item) => <option key={item}>{item}</option>)}</select><button className="button primary-button">Post update</button><button type="button" className="text-button" onClick={() => setEditing(false)}>Cancel</button></form>}
      </div>
      {!editing && incident.status !== "Resolved" && <button className="text-button update-button" onClick={() => setEditing(true)}>+ Update</button>}
    </article>
  );
}

export default App;
