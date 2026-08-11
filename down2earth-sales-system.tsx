import { useState } from "react";

// ── palette & shared styles ──────────────────────────────────────────────────
const C = {
  earth: "#2C1810",
  bark: "#4A2E1A",
  moss: "#2D4A1E",
  sage: "#5C7A3E",
  leaf: "#8BAF5C",
  cream: "#F5F0E8",
  sand: "#E8DCC8",
  gold: "#C8973C",
  amber: "#D4A853",
  white: "#FDFAF5",
  warm: "#F8F3EC",
  muted: "#8A7968",
  hot: "#C0392B",
  blue: "#2563A8",
  orange: "#D97706",
};

const PIPELINE_STAGES = [
  { id: "new_lead", label: "New Lead", color: "#C8973C", emoji: "🟡" },
  { id: "quote_sent", label: "Quote Sent", color: "#D97706", emoji: "🟡" },
  { id: "awaiting", label: "Awaiting Response", color: "#EA580C", emoji: "🟠" },
  { id: "approved", label: "Approved", color: "#16A34A", emoji: "🟢" },
  { id: "confirmed", label: "Job Confirmed", color: "#2563A8", emoji: "🔵" },
  { id: "dispatched", label: "Dispatched", color: "#7C3AED", emoji: "🟣" },
  { id: "completed", label: "Completed", color: "#059669", emoji: "✅" },
  { id: "declined", label: "Declined", color: "#DC2626", emoji: "🔴" },
];

const PRIORITY_TAGS = [
  { id: "hot", label: "HOT LEAD 🔥", color: "#DC2626", bg: "#FEF2F2" },
  { id: "commercial", label: "COMMERCIAL 🏢", color: "#1D4ED8", bg: "#EFF6FF" },
  { id: "quick", label: "QUICK JOB ⚡", color: "#D97706", bg: "#FFFBEB" },
  { id: "high_value", label: "HIGH VALUE 💰", color: "#059669", bg: "#ECFDF5" },
  { id: "followup", label: "FOLLOW-UP 📞", color: "#7C3AED", bg: "#F5F3FF" },
];

const CONTRACTOR_STATUSES = [
  { id: "accepted", label: "Accepted ✅", color: "#16A34A" },
  { id: "in_progress", label: "In Progress 🚧", color: "#D97706" },
  { id: "completed", label: "Completed ✔", color: "#2563A8" },
  { id: "followup", label: "Requires Follow-Up ⚠️", color: "#DC2626" },
];

const SAMPLE_LEADS = [
  {
    id: 1, name: "Margaret Okafor", email: "margaret@email.com", phone: "647-555-0182",
    address: "44 Birchwood Dr, Barrie ON", propertyType: "Residential", service: "Lawn Maintenance + Mulch Install",
    timeline: "ASAP", budget: "$400–800", stage: "approved", tags: ["hot", "quick"],
    notes: "Front and back yard. Has a dog — gate latch is tricky.", dateSubmitted: "Jun 3, 2026", value: 650,
    contractorStatus: "accepted", contractor: "GreenCraft Crew A",
  },
  {
    id: 2, name: "Thornfield Properties", email: "ops@thornfield.ca", phone: "705-555-0347",
    address: "280 Commerce Park Blvd, Barrie ON", propertyType: "Commercial", service: "Full Property Cleanup + Seasonal Install",
    timeline: "2 weeks", budget: "$3,000+", stage: "quote_sent", tags: ["commercial", "high_value"],
    notes: "Multi-unit complex. Needs before/after photos for strata records.", dateSubmitted: "Jun 4, 2026", value: 3800,
    contractorStatus: null, contractor: null,
  },
  {
    id: 3, name: "Devon Sinclair", email: "devon.s@gmail.com", phone: "416-555-0093",
    address: "12 Maple Cres, Toronto ON", propertyType: "Residential", service: "Garden Bed Cleanup",
    timeline: "This weekend", budget: "$150–300", stage: "confirmed", tags: ["quick"],
    notes: "Bring edging tools. Neighbour said hi.", dateSubmitted: "Jun 5, 2026", value: 280,
    contractorStatus: "in_progress", contractor: "GreenCraft Crew B",
  },
  {
    id: 4, name: "Priya Mehta", email: "priya.m@outlook.com", phone: "705-555-0214",
    address: "77 Lakeshore Rd, Barrie ON", propertyType: "Residential", service: "Sod + Stone Pathway",
    timeline: "3–4 weeks", budget: "$1,200–2,000", stage: "new_lead", tags: ["hot", "high_value", "followup"],
    notes: "Saw us on Pinterest. Very motivated buyer.", dateSubmitted: "Jun 6, 2026", value: 1600,
    contractorStatus: null, contractor: null,
  },
];

// ── helper components ────────────────────────────────────────────────────────
function Tag({ tag }) {
  const t = PRIORITY_TAGS.find(p => p.id === tag);
  if (!t) return null;
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, letterSpacing: "0.05em",
      color: t.color, background: t.bg,
      border: `1px solid ${t.color}30`,
      borderRadius: 4, padding: "2px 7px", whiteSpace: "nowrap",
    }}>{t.label}</span>
  );
}

function StageChip({ stageId }) {
  const s = PIPELINE_STAGES.find(p => p.id === stageId);
  if (!s) return null;
  return (
    <span style={{
      fontSize: 11, fontWeight: 600, color: s.color,
      background: s.color + "18", border: `1px solid ${s.color}40`,
      borderRadius: 20, padding: "3px 10px",
    }}>{s.emoji} {s.label}</span>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
      <div style={{ width: 4, height: 22, background: C.sage, borderRadius: 2 }} />
      <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: C.earth, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>{children}</h2>
    </div>
  );
}

function Card({ children, style = {} }) {
  return (
    <div style={{
      background: C.white, borderRadius: 12,
      border: `1px solid ${C.sand}`,
      boxShadow: "0 2px 12px rgba(44,24,16,0.07)",
      padding: 24, ...style,
    }}>{children}</div>
  );
}

// ── VIEWS ────────────────────────────────────────────────────────────────────

function Dashboard({ leads, onSelect, onChangeStage }) {
  const total = leads.reduce((s, l) => s + l.value, 0);
  const confirmed = leads.filter(l => l.stage === "confirmed" || l.stage === "completed" || l.stage === "dispatched").length;
  const pending = leads.filter(l => l.stage === "new_lead" || l.stage === "quote_sent" || l.stage === "awaiting").length;

  const stats = [
    { label: "Total Pipeline", value: `$${total.toLocaleString()}`, sub: "estimated value", icon: "💰" },
    { label: "Active Leads", value: leads.length, sub: "in system", icon: "📋" },
    { label: "Jobs Confirmed", value: confirmed, sub: "deposits received", icon: "✅" },
    { label: "Needs Attention", value: pending, sub: "awaiting action", icon: "⏳" },
  ];

  return (
    <div>
      {/* Stats Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, marginBottom: 16 }}>
        {stats.map(s => (
          <Card key={s.label} style={{ padding: 14, textAlign: "center" }}>
            <div style={{ fontSize: 18, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: C.earth, fontFamily: "Georgia, serif" }}>{s.value}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.sage, textTransform: "uppercase", letterSpacing: "0.07em" }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Pipeline Kanban preview */}
      <SectionTitle>Lead Pipeline</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
        {leads.map(lead => (
          <Card key={lead.id} style={{ padding: 16, cursor: "pointer", transition: "box-shadow 0.2s" }}
            onClick={() => onSelect(lead)}
            onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 20px rgba(44,24,16,0.13)"}
            onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 12px rgba(44,24,16,0.07)"}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: C.earth, fontFamily: "Georgia, serif" }}>{lead.name}</span>
                  <span style={{ fontSize: 11, color: C.muted }}>#{lead.id}</span>
                </div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 6 }}>📍 {lead.address} · {lead.service}</div>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                  {lead.tags.map(t => <Tag key={t} tag={t} />)}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 17, fontWeight: 800, color: C.moss, marginBottom: 6 }}>${lead.value.toLocaleString()}</div>
                <StageChip stageId={lead.stage} />
                <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{lead.dateSubmitted}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function LeadForm({ onSubmit }) {
  const [form, setForm] = useState({
    name: "", email: "", phone: "", address: "", propertyType: "Residential",
    service: "", timeline: "", budget: "", notes: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.service) return;
    onSubmit(form);
    setSubmitted(true);
  };

  if (submitted) return (
    <Card style={{ textAlign: "center", padding: 48 }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🌿</div>
      <h2 style={{ color: C.moss, fontFamily: "Georgia, serif", margin: "0 0 8px" }}>Request Received!</h2>
      <p style={{ color: C.muted, margin: "0 0 24px" }}>We've sent a confirmation email and SMS. Our team will review your request shortly.</p>
      <div style={{ background: C.warm, borderRadius: 8, padding: 16, marginBottom: 20, border: `1px solid ${C.sand}` }}>
        <div style={{ fontSize: 12, color: C.muted, marginBottom: 4 }}>Auto-sent to client:</div>
        <div style={{ fontSize: 13, color: C.earth }}>✅ Thank you email &nbsp;·&nbsp; ✅ SMS confirmation &nbsp;·&nbsp; ✅ CRM status: <strong>🟡 NEW LEAD</strong></div>
      </div>
      <button onClick={() => setSubmitted(false)} style={btnStyle(C.sage)}>Submit Another Lead</button>
    </Card>
  );

  const fields = [
    { label: "Full Name *", key: "name", type: "text", placeholder: "Client name" },
    { label: "Email *", key: "email", type: "email", placeholder: "client@email.com" },
    { label: "Phone", key: "phone", type: "tel", placeholder: "647-555-0000" },
    { label: "Property Address", key: "address", type: "text", placeholder: "123 Maple St, Barrie ON" },
    { label: "Service Needed *", key: "service", type: "text", placeholder: "Lawn care, garden beds, cleanup…" },
    { label: "Timeline", key: "timeline", type: "text", placeholder: "ASAP / 2 weeks / flexible" },
    { label: "Budget Range", key: "budget", type: "text", placeholder: "$300–600 (optional)" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <SectionTitle>New Lead Capture</SectionTitle>
        <p style={{ margin: 0, color: C.muted, fontSize: 13 }}>All sources funnel here — Bark, Google, website forms, referrals, QR codes, social.</p>
      </div>
      <Card>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
          {fields.map(f => (
            <div key={f.key} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: C.bark, textTransform: "uppercase", letterSpacing: "0.07em" }}>{f.label}</label>
              <input type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)}
                placeholder={f.placeholder}
                style={inputStyle} />
            </div>
          ))}
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: C.bark, textTransform: "uppercase", letterSpacing: "0.07em" }}>Property Type</label>
            <select value={form.propertyType} onChange={e => set("propertyType", e.target.value)} style={inputStyle}>
              {["Residential", "Commercial", "Condo/Townhouse", "Municipal"].map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: C.bark, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 5 }}>Additional Notes</label>
          <textarea rows={3} value={form.notes} onChange={e => set("notes", e.target.value)}
            placeholder="Special instructions, site conditions, access info…"
            style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }} />
        </div>
        <div style={{ marginTop: 14, padding: 14, background: C.warm, borderRadius: 8, border: `1px dashed ${C.sand}` }}>
          <div style={{ fontSize: 12, color: C.muted, marginBottom: 6, fontWeight: 600 }}>📎 PHOTO UPLOAD</div>
          <div style={{ fontSize: 12, color: C.muted }}>In production: drag-and-drop photo upload. Auto-requests photos if missing from submission.</div>
        </div>
        <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
          <button onClick={handleSubmit} style={btnStyle(C.moss)}>Submit Lead → Auto-Trigger Response</button>
        </div>
      </Card>
    </div>
  );
}

function LeadDetail({ lead, onBack, onUpdateStage, onOpenWorkOrder }) {
  const [contractorStatus, setContractorStatus] = useState(lead.contractorStatus || "");
  const [selectedStage, setSelectedStage] = useState(lead.stage);

  return (
    <div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800, color: C.earth, fontFamily: "Georgia, serif" }}>{lead.name}</h1>
          <div style={{ color: C.muted, fontSize: 13 }}>Lead #{lead.id} · Submitted {lead.dateSubmitted}</div>
          <div style={{ display: "flex", gap: 5, marginTop: 8, flexWrap: "wrap" }}>
            {lead.tags.map(t => <Tag key={t} tag={t} />)}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 24, fontWeight: 800, color: C.moss }}>${lead.value.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: C.muted }}>Estimated value</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14, marginBottom: 14 }}>
        <Card>
          <SectionTitle>Client Info</SectionTitle>
          <InfoRow icon="📍" label="Address" value={lead.address} />
          <InfoRow icon="📱" label="Phone" value={lead.phone} />
          <InfoRow icon="✉️" label="Email" value={lead.email} />
          <InfoRow icon="🏡" label="Property" value={lead.propertyType} />
          <InfoRow icon="🌿" label="Service" value={lead.service} />
          <InfoRow icon="⏱" label="Timeline" value={lead.timeline} />
          <InfoRow icon="💳" label="Budget" value={lead.budget} />
          {lead.notes && <InfoRow icon="📝" label="Notes" value={lead.notes} />}
        </Card>

        <Card>
          <SectionTitle>Pipeline Status</SectionTitle>
          <select value={selectedStage}
            onChange={e => { setSelectedStage(e.target.value); onUpdateStage(lead.id, e.target.value); }}
            style={{ ...inputStyle, marginBottom: 16 }}>
            {PIPELINE_STAGES.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
          </select>
          <StageChip stageId={selectedStage} />

          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.bark, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>Quote Actions</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button style={btnStyle(C.sage, true)}>📄 Send Fast Estimate (SMS/Email)</button>
              <button style={btnStyle(C.moss, true)}>📋 Generate Full PDF Quote</button>
              <button style={btnStyle(C.gold, true)}>💎 Add Upsells</button>
            </div>
          </div>

          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.bark, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>Deposit / Payment</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {["eTransfer", "Stripe", "Square", "PayPal", "QuickBooks"].map(p => (
                <span key={p} style={{ fontSize: 11, background: C.warm, border: `1px solid ${C.sand}`, borderRadius: 6, padding: "4px 9px", color: C.bark, fontWeight: 600 }}>{p}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Contractor Dispatch */}
      <Card style={{ marginBottom: 16 }}>
        <SectionTitle>Contractor Dispatch</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          <div>
            <InfoRow icon="👷" label="Assigned" value={lead.contractor || "Not yet assigned"} />
            <div style={{ marginTop: 12 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: C.bark, textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 5 }}>Contractor Status</label>
              <select value={contractorStatus} onChange={e => setContractorStatus(e.target.value)} style={inputStyle}>
                <option value="">— Select —</option>
                {CONTRACTOR_STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, justifyContent: "flex-end" }}>
            <button onClick={onOpenWorkOrder} style={btnStyle(C.earth)}>🗂 Generate Work Order</button>
            <button style={btnStyle(C.sage, true)}>📤 Dispatch to Contractor</button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "flex-start" }}>
      <span style={{ fontSize: 14, minWidth: 20 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
        <div style={{ fontSize: 13, color: C.earth }}>{value}</div>
      </div>
    </div>
  );
}

function WorkOrder({ lead, onBack, workOrderNum }) {
  const today = new Date().toLocaleDateString("en-CA");
  const [checklist, setChecklist] = useState({
    beforePhotos: false, workCompleted: false, afterPhotos: false, clientApproval: false, invoiceClosed: false,
  });
  const [depositReceived, setDepositReceived] = useState(true);
  const [notes, setNotes] = useState(lead?.notes || "");
  const [arrivalTime, setArrivalTime] = useState("8:00 AM");
  const [serviceDate, setServiceDate] = useState("");
  const [materials, setMaterials] = useState({ mulch: false, soil: false, flowers: false, stone: false, equipment: false });

  const toggle = (k) => setChecklist(c => ({ ...c, [k]: !c[k] }));
  const toggleMat = (k) => setMaterials(m => ({ ...m, [k]: !m[k] }));

  return (
    <div>
      {/* Work Order Document */}
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <Card style={{ padding: 36 }}>
          {/* Header */}
          <div style={{ borderBottom: `3px solid ${C.moss}`, paddingBottom: 20, marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <div style={{ fontSize: 24, fontWeight: 900, color: C.earth, fontFamily: "Georgia, serif", letterSpacing: "-0.01em" }}>DOWN2EARTH</div>
                <div style={{ fontSize: 11, color: C.sage, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>Community Greening Inc.</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>Green Homes • Green Spaces • Stronger Communities</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.earth }}>WORK ORDER</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: C.moss, fontFamily: "Georgia, serif" }}>#{workOrderNum}</div>
                <div style={{ fontSize: 12, color: C.muted }}>Date: {today}</div>
              </div>
            </div>
          </div>

          {/* Client Info */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, marginBottom: 24 }}>
            <div>
              <div style={woSectionLabel}>Client Information</div>
              <div style={woField}><span style={woKey}>Name:</span> {lead?.name || "—"}</div>
              <div style={woField}><span style={woKey}>Phone:</span> {lead?.phone || "—"}</div>
              <div style={woField}><span style={woKey}>Address:</span> {lead?.address || "—"}</div>
            </div>
            <div>
              <div style={woSectionLabel}>Assigned Contractor</div>
              <div style={woField}><span style={woKey}>Contractor:</span> {lead?.contractor || "—"}</div>
              <div style={woField}><span style={woKey}>Phone:</span> 705-555-0001</div>
            </div>
          </div>

          {/* Scope of Work */}
          <div style={{ marginBottom: 24 }}>
            <div style={woSectionLabel}>Scope of Work</div>
            <div style={{ background: C.warm, borderRadius: 8, padding: 14, border: `1px solid ${C.sand}`, fontSize: 13, color: C.earth, lineHeight: 1.7 }}>
              {lead?.service || "—"}
              <div style={{ marginTop: 8 }}>
                {["Lawn maintenance", "Garden bed cleanup", "Mulch installation", "Property cleanup"].map(s => (
                  <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.muted }}>
                    <span style={{ color: C.leaf }}>▸</span> {s}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Schedule + Materials */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, marginBottom: 24 }}>
            <div>
              <div style={woSectionLabel}>Scheduled Service</div>
              <div style={{ marginBottom: 8 }}>
                <label style={{ fontSize: 11, color: C.muted, display: "block", marginBottom: 3 }}>Service Date</label>
                <input type="date" value={serviceDate} onChange={e => setServiceDate(e.target.value)} style={{ ...inputStyle, fontSize: 13 }} />
              </div>
              <div>
                <label style={{ fontSize: 11, color: C.muted, display: "block", marginBottom: 3 }}>Arrival Time</label>
                <input type="text" value={arrivalTime} onChange={e => setArrivalTime(e.target.value)} style={{ ...inputStyle, fontSize: 13 }} />
              </div>
            </div>
            <div>
              <div style={woSectionLabel}>Materials Required</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
                {Object.keys(materials).map(m => (
                  <label key={m} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.earth, cursor: "pointer" }}>
                    <input type="checkbox" checked={materials[m]} onChange={() => toggleMat(m)}
                      style={{ accentColor: C.moss }} />
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div style={{ marginBottom: 24 }}>
            <div style={woSectionLabel}>Client Notes / Special Instructions</div>
            <textarea rows={3} value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Add special instructions, access info, site conditions…"
              style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit", fontSize: 13 }} />
          </div>

          {/* Payment */}
          <div style={{ marginBottom: 24, background: C.warm, borderRadius: 8, padding: 16, border: `1px solid ${C.sand}` }}>
            <div style={woSectionLabel}>Payment Status</div>
            <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.earth }}>Deposit Received:</span>
                <button onClick={() => setDepositReceived(true)}
                  style={{ padding: "4px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, background: depositReceived ? C.moss : C.sand, color: depositReceived ? "white" : C.muted }}>YES</button>
                <button onClick={() => setDepositReceived(false)}
                  style={{ padding: "4px 14px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, background: !depositReceived ? C.hot : C.sand, color: !depositReceived ? "white" : C.muted }}>NO</button>
              </label>
              <div style={{ fontSize: 13, color: C.earth }}>
                <span style={{ fontWeight: 600 }}>Remaining Balance:</span>
                <span style={{ color: C.moss, fontWeight: 800, marginLeft: 6 }}>${depositReceived ? Math.round(lead?.value * 0.6).toLocaleString() : lead?.value?.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Completion Checklist */}
          <div style={{ marginBottom: 28 }}>
            <div style={woSectionLabel}>Completion Checklist</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 8 }}>
              {[
                { key: "beforePhotos", label: "Before Photos" },
                { key: "workCompleted", label: "Work Completed" },
                { key: "afterPhotos", label: "After Photos" },
                { key: "clientApproval", label: "Client Approval" },
                { key: "invoiceClosed", label: "Invoice Closed" },
              ].map(item => (
                <label key={item.key} onClick={() => toggle(item.key)} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "8px 12px", borderRadius: 6, background: checklist[item.key] ? "#ECFDF5" : C.warm, border: `1px solid ${checklist[item.key] ? "#86EFAC" : C.sand}`, transition: "all 0.2s" }}>
                  <div style={{ width: 18, height: 18, borderRadius: 4, border: `2px solid ${checklist[item.key] ? C.moss : C.muted}`, background: checklist[item.key] ? C.moss : "white", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {checklist[item.key] && <span style={{ color: "white", fontSize: 11, fontWeight: 900 }}>✓</span>}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: checklist[item.key] ? 700 : 400, color: checklist[item.key] ? C.moss : C.earth, textDecoration: checklist[item.key] ? "none" : "none" }}>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div style={{ borderTop: `2px solid ${C.sand}`, paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 11, color: C.muted }}>Down2Earth Community Greening Inc. · Barrie, ON & GTA</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button style={btnStyle(C.sage, true)}>📤 Send to Contractor</button>
              <button style={btnStyle(C.earth)}>🖨 Print / Save PDF</button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const inputStyle = {
  width: "100%", padding: "9px 12px", borderRadius: 7,
  border: `1px solid ${C.sand}`, background: C.warm,
  fontSize: 13, color: C.earth, fontFamily: "inherit",
  outline: "none", boxSizing: "border-box",
};
const btnStyle = (color, outline = false) => ({
  padding: "9px 18px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700,
  letterSpacing: "0.04em", border: outline ? `1.5px solid ${color}` : "none",
  background: outline ? "transparent" : color,
  color: outline ? color : "white",
  transition: "opacity 0.15s",
  fontFamily: "inherit",
});
const woSectionLabel = {
  fontSize: 10, fontWeight: 800, color: C.moss, textTransform: "uppercase",
  letterSpacing: "0.1em", marginBottom: 10, fontFamily: "Georgia, serif",
};
const woField = { fontSize: 13, color: C.earth, marginBottom: 5 };
const woKey = { fontWeight: 600, color: C.bark };

// ── NAV CONFIG ────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "⊞", desc: "Overview & leads" },
  { id: "new_lead", label: "New Lead", icon: "+", desc: "Capture intake", accent: true },
  { id: "pipeline", label: "Pipeline", icon: "◈", desc: "Kanban board" },
  { id: "completion", label: "Completion", icon: "✓", desc: "Post-job automation" },
  { id: "roadmap", label: "Roadmap", icon: "◎", desc: "Future expansion" },
];

// ── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("dashboard");
  const [leads, setLeads] = useState(SAMPLE_LEADS);
  const [selectedLead, setSelectedLead] = useState(null);
  const [workOrderLead, setWorkOrderLead] = useState(null);
  const [workOrderNum] = useState(() => `D2E-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`);

  const addLead = (form) => {
    const newLead = {
      id: leads.length + 1, ...form,
      stage: "new_lead", tags: [], value: 0,
      dateSubmitted: new Date().toLocaleDateString("en-CA"),
      contractorStatus: null, contractor: null,
    };
    setLeads(l => [newLead, ...l]);
  };

  const updateStage = (id, stage) =>
    setLeads(ls => ls.map(l => l.id === id ? { ...l, stage } : l));

  const activeView = workOrderLead ? "workorder" : selectedLead ? "detail" : view;

  const renderContent = () => {
    if (workOrderLead) return <WorkOrder lead={workOrderLead} onBack={() => setWorkOrderLead(null)} workOrderNum={workOrderNum} />;
    if (selectedLead) return <LeadDetail lead={selectedLead} onBack={() => setSelectedLead(null)} onUpdateStage={updateStage} onOpenWorkOrder={() => setWorkOrderLead(selectedLead)} />;
    if (view === "new_lead") return <LeadForm onSubmit={addLead} />;
    if (view === "pipeline") return <PipelineView leads={leads} onSelect={l => setSelectedLead(l)} />;
    if (view === "completion") return <CompletionAutomation leads={leads.filter(l => l.stage === "completed" || l.stage === "dispatched")} />;
    if (view === "roadmap") return <Roadmap />;
    return <Dashboard leads={leads} onSelect={l => setSelectedLead(l)} onChangeStage={updateStage} />;
  };

  // quick stats for sidebar
  const newCount = leads.filter(l => l.stage === "new_lead").length;
  const pendingCount = leads.filter(l => ["quote_sent","awaiting"].includes(l.stage)).length;

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#EAE4D6", overflow: "hidden" }}>

      {/* ── SIDEBAR ── */}
      <aside style={{
        width: 200, flexShrink: 0,
        background: C.earth,
        display: "flex", flexDirection: "column",
        boxShadow: "3px 0 20px rgba(0,0,0,0.22)",
        zIndex: 10, overflow: "hidden",
      }}>

        {/* Logo block */}
        <div style={{ padding: "16px 16px 14px", borderBottom: `1px solid rgba(255,255,255,0.08)`, flexShrink: 0 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: `linear-gradient(135deg, ${C.moss} 0%, ${C.sage} 100%)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, marginBottom: 10,
            boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
          }}>🌿</div>
          <div style={{ color: C.cream, fontSize: 13, fontWeight: 900, fontFamily: "Georgia, serif", lineHeight: 1.2, letterSpacing: "0.01em" }}>
            Down2Earth
          </div>
          <div style={{ color: C.leaf, fontSize: 9, fontWeight: 600, letterSpacing: "0.09em", textTransform: "uppercase", marginTop: 3, lineHeight: 1.4 }}>
            Community Greening Inc.
          </div>
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, padding: "10px 10px 0", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
          {NAV.map(n => {
            const isActive = view === n.id && !selectedLead && !workOrderLead;
            const badge = n.id === "new_lead" ? null : n.id === "dashboard" ? (newCount > 0 ? newCount : null) : n.id === "pipeline" ? (pendingCount > 0 ? pendingCount : null) : null;
            return (
              <button key={n.id}
                onClick={() => { setView(n.id); setSelectedLead(null); setWorkOrderLead(null); }}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 12px", borderRadius: 9,
                  border: n.accent ? `1px solid ${C.leaf}50` : "none",
                  cursor: "pointer", textAlign: "left", width: "100%",
                  background: isActive
                    ? `linear-gradient(135deg, ${C.moss} 0%, ${C.sage} 100%)`
                    : n.accent ? C.moss + "22" : "transparent",
                  transition: "all 0.15s",
                  position: "relative",
                }}>
                <span style={{
                  width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                  background: isActive ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.06)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 13, fontWeight: 700,
                  color: isActive ? "white" : n.accent ? C.leaf : C.sand,
                }}>{n.icon}</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: isActive ? "white" : n.accent ? C.leaf : C.cream, letterSpacing: "0.02em" }}>{n.label}</div>
                  <div style={{ fontSize: 10, color: isActive ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.35)", marginTop: 1 }}>{n.desc}</div>
                </div>
                {badge && (
                  <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: C.gold, color: C.earth, fontSize: 10, fontWeight: 800, borderRadius: 10, padding: "1px 6px", minWidth: 18, textAlign: "center" }}>{badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Pipeline stats at bottom of sidebar */}
        <div style={{ padding: "16px 16px 20px", borderTop: `1px solid rgba(255,255,255,0.07)`, marginTop: "auto" }}>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10, fontWeight: 700 }}>Pipeline Summary</div>
          {[
            { label: "Total Value", value: `$${leads.reduce((s,l)=>s+l.value,0).toLocaleString()}`, color: C.leaf },
            { label: "Active Leads", value: leads.length, color: C.amber },
            { label: "Confirmed", value: leads.filter(l=>["confirmed","completed","dispatched"].includes(l.stage)).length, color: "#5BA85A" },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.45)" }}>{s.label}</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: s.color, fontFamily: "Georgia, serif" }}>{s.value}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

        {/* Top bar */}
        <div style={{
          height: 52, flexShrink: 0,
          background: C.white, borderBottom: `1px solid ${C.sand}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 24px",
          boxShadow: "0 1px 6px rgba(44,24,16,0.06)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {(selectedLead || workOrderLead) && (
              <button onClick={() => { setSelectedLead(null); setWorkOrderLead(null); }}
                style={{ background: C.warm, border: `1px solid ${C.sand}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 12, color: C.muted, fontWeight: 600 }}>
                ← Back
              </button>
            )}
            <span style={{ fontSize: 14, fontWeight: 700, color: C.earth, fontFamily: "Georgia, serif" }}>
              {workOrderLead ? `Work Order — ${workOrderLead.name}` :
               selectedLead ? selectedLead.name :
               NAV.find(n => n.id === view)?.label || "Dashboard"}
            </span>
            {selectedLead && !workOrderLead && <StageChip stageId={selectedLead.stage} />}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ fontSize: 11, color: C.muted }}>{new Date().toLocaleDateString("en-CA", { weekday:"short", month:"short", day:"numeric" })}</div>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: `linear-gradient(135deg, ${C.moss}, ${C.sage})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>👤</div>
          </div>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflow: "auto", padding: "22px 28px", background: `linear-gradient(160deg, #EEE8DD 0%, #F5F0E8 60%, #EAE4D6 100%)` }}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

// ── Pipeline Board View ───────────────────────────────────────────────────────
function PipelineView({ leads, onSelect }) {
  const stages = PIPELINE_STAGES.filter(s => s.id !== "declined");
  return (
    <div>
      <SectionTitle>Full Pipeline Board</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 10 }}>
        {stages.map(stage => {
          const stageLeads = leads.filter(l => l.stage === stage.id);
          return (
            <div key={stage.id} style={{ background: stage.color + "10", borderRadius: 10, border: `1px solid ${stage.color}30`, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: stage.color, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                {stage.emoji} {stage.label}
                <span style={{ marginLeft: 6, background: stage.color, color: "white", borderRadius: 10, padding: "1px 7px", fontSize: 10 }}>{stageLeads.length}</span>
              </div>
              {stageLeads.map(l => (
                <div key={l.id} onClick={() => onSelect(l)} style={{ background: "white", borderRadius: 7, padding: 10, marginBottom: 8, cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.07)", border: `1px solid ${C.sand}` }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.earth, marginBottom: 3 }}>{l.name}</div>
                  <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>{l.service}</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: C.moss }}>${l.value.toLocaleString()}</div>
                </div>
              ))}
              {stageLeads.length === 0 && <div style={{ fontSize: 11, color: C.muted, textAlign: "center", padding: "12px 0" }}>—</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── SECTION 9: COMPLETION AUTOMATION ────────────────────────────────────────
const COMPLETION_SEQUENCES = [
  {
    id: "thank_you",
    icon: "💚",
    label: "Thank You Email",
    channel: "Email",
    delay: "Instant",
    subject: "Thank you, {name} — your property looks incredible!",
    preview: "We just wrapped up your {service} at {address}. It was a pleasure working with you. Attached you'll find your before & after gallery…",
    status: "active",
  },
  {
    id: "review",
    icon: "⭐",
    label: "Review Request",
    channel: "Email + SMS",
    delay: "24 hrs",
    subject: "How did we do? Share your Down2Earth experience",
    preview: "Hi {name}, your feedback means the world to us and helps other homeowners in the community find us. Leave us a Google review — it takes 30 seconds…",
    status: "active",
  },
  {
    id: "gallery",
    icon: "📸",
    label: "Before/After Gallery",
    channel: "Email",
    delay: "Instant",
    subject: "Your before & after photos — {address}",
    preview: "See the transformation! We've compiled your job photos into a shareable gallery. Feel free to share on social and tag us @Down2EarthGreen…",
    status: "active",
  },
  {
    id: "maintenance",
    icon: "🌱",
    label: "Maintenance Offer",
    channel: "Email",
    delay: "7 days",
    subject: "Keep it looking great — seasonal maintenance plans from Down2Earth",
    preview: "Your property looked so great after our visit! We'd love to keep it that way. Our seasonal lawn care subscribers save up to 20% per visit…",
    status: "active",
  },
  {
    id: "referral",
    icon: "🎁",
    label: "Referral Discount",
    channel: "Email + SMS",
    delay: "14 days",
    subject: "Give $50, Get $50 — refer a neighbour to Down2Earth",
    preview: "Love what we did? Tell a friend! When they book their first service, you both get $50 off. Share your personal referral link…",
    status: "active",
  },
];

function CompletionAutomation({ leads }) {
  const [selectedLead, setSelectedLead] = useState(null);
  const [fired, setFired] = useState({});
  const [previewSeq, setPreviewSeq] = useState(null);

  const fireTrigger = (jobId, seqId) => {
    setFired(f => ({ ...f, [`${jobId}_${seqId}`]: true }));
  };

  const fireAll = (jobId) => {
    const updates = {};
    COMPLETION_SEQUENCES.forEach(s => { updates[`${jobId}_${s.id}`] = true; });
    setFired(f => ({ ...f, ...updates }));
  };

  const sampleJob = leads[0] || {
    id: 99, name: "Margaret Okafor", address: "44 Birchwood Dr, Barrie ON",
    service: "Lawn Maintenance + Mulch Install", value: 650, stage: "completed",
  };

  const jobs = leads.length > 0 ? leads : [sampleJob];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <SectionTitle>Completion Automation</SectionTitle>
        <p style={{ margin: 0, color: C.muted, fontSize: 13 }}>Triggered the moment a job is marked Complete. Every sequence fires automatically — or you can preview and trigger manually here.</p>
      </div>

      {/* Sequence Timeline */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.earth, marginBottom: 18, fontFamily: "Georgia, serif" }}>Automation Sequence — Fires on Job Complete</div>
        <div style={{ position: "relative" }}>
          {/* Timeline line */}
          <div style={{ position: "absolute", left: 28, top: 24, bottom: 24, width: 2, background: `linear-gradient(to bottom, ${C.moss}, ${C.leaf}40)` }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {COMPLETION_SEQUENCES.map((seq, i) => (
              <div key={seq.id} style={{ display: "flex", gap: 16, alignItems: "flex-start", padding: "10px 0", position: "relative" }}>
                {/* Node */}
                <div style={{ width: 58, flexShrink: 0, display: "flex", justifyContent: "center" }}>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: C.moss, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, boxShadow: "0 0 0 4px #F5F0E8", zIndex: 1, position: "relative" }}>
                    {seq.icon}
                  </div>
                </div>
                <div style={{ flex: 1, background: C.warm, borderRadius: 10, border: `1px solid ${C.sand}`, padding: "12px 16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.earth }}>{seq.label}</div>
                      <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
                        <span style={{ background: C.sage + "20", color: C.sage, borderRadius: 4, padding: "1px 7px", fontWeight: 600, marginRight: 6 }}>{seq.channel}</span>
                        <span style={{ color: C.muted }}>⏱ {seq.delay} after completion</span>
                      </div>
                      <div style={{ fontSize: 12, color: C.bark, marginTop: 6, fontStyle: "italic" }}>"{seq.preview.substring(0, 80)}…"</div>
                    </div>
                    <button onClick={() => setPreviewSeq(previewSeq?.id === seq.id ? null : seq)}
                      style={{ ...btnStyle(C.sage, true), fontSize: 11, padding: "5px 12px" }}>
                      {previewSeq?.id === seq.id ? "▲ Hide" : "👁 Preview"}
                    </button>
                  </div>
                  {previewSeq?.id === seq.id && (
                    <div style={{ marginTop: 12, background: "white", borderRadius: 8, padding: 14, border: `1px solid ${C.sand}` }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Subject</div>
                      <div style={{ fontSize: 13, color: C.earth, marginBottom: 10, fontWeight: 600 }}>{seq.subject}</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Body Preview</div>
                      <div style={{ fontSize: 13, color: C.bark, lineHeight: 1.7 }}>{seq.preview}</div>
                      <div style={{ marginTop: 10, fontSize: 11, color: C.muted }}>
                        <strong>Merge tags:</strong> {"{name}"}, {"{address}"}, {"{service}"}, {"{review_link}"}, {"{referral_code}"}, {"{gallery_url}"}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Jobs ready for completion automation */}
      <SectionTitle>Jobs — Trigger Completion Sequence</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {jobs.map(job => {
          const allFired = COMPLETION_SEQUENCES.every(s => fired[`${job.id}_${s.id}`]);
          const firedCount = COMPLETION_SEQUENCES.filter(s => fired[`${job.id}_${s.id}`]).length;
          return (
            <Card key={job.id} style={{ padding: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: C.earth, fontFamily: "Georgia, serif" }}>{job.name}</div>
                  <div style={{ fontSize: 11, color: C.muted }}>{job.address}</div>
                  <div style={{ fontSize: 12, color: C.sage, marginTop: 3 }}>{job.service}</div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 800, color: C.moss }}>${job.value?.toLocaleString()}</div>
              </div>

              {/* Progress bar */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: C.muted }}>Sequences sent</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: C.moss }}>{firedCount}/{COMPLETION_SEQUENCES.length}</span>
                </div>
                <div style={{ height: 6, background: C.sand, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(firedCount / COMPLETION_SEQUENCES.length) * 100}%`, background: `linear-gradient(90deg, ${C.moss}, ${C.leaf})`, borderRadius: 3, transition: "width 0.4s ease" }} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))", gap: 5, marginBottom: 12 }}>
                {COMPLETION_SEQUENCES.map(seq => {
                  const done = fired[`${job.id}_${seq.id}`];
                  return (
                    <button key={seq.id} onClick={() => fireTrigger(job.id, seq.id)}
                      style={{ padding: "6px 4px", borderRadius: 6, border: `1px solid ${done ? C.moss : C.sand}`, background: done ? C.moss + "15" : C.warm, cursor: done ? "default" : "pointer", fontSize: 10, fontWeight: 600, color: done ? C.moss : C.muted, textAlign: "center", transition: "all 0.2s" }}>
                      {done ? "✓" : seq.icon} {seq.label.split(" ")[0]}
                    </button>
                  );
                })}
              </div>

              {!allFired ? (
                <button onClick={() => fireAll(job.id)} style={btnStyle(C.moss)}>🚀 Fire All Sequences Now</button>
              ) : (
                <div style={{ textAlign: "center", padding: "8px", background: C.moss + "15", borderRadius: 8, fontSize: 12, fontWeight: 700, color: C.moss }}>
                  ✅ All sequences complete
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ── SECTION 10: ROADMAP ──────────────────────────────────────────────────────
const ROADMAP_PHASES = [
  {
    phase: 1,
    label: "Foundation",
    timeline: "Now — Month 3",
    status: "live",
    statusLabel: "LIVE",
    color: "#2D4A1E",
    items: [
      { icon: "📋", name: "Lead Capture System", desc: "Multi-source intake — website, Bark, Google, social, QR", live: true },
      { icon: "⚡", name: "Auto Response", desc: "Instant email + SMS on lead submit", live: true },
      { icon: "📄", name: "Quote Automation", desc: "Fast estimate + full PDF quote pipeline", live: true },
      { icon: "💳", name: "Deposit Collection", desc: "eTransfer, Stripe, Square, PayPal, QuickBooks", live: true },
      { icon: "🗂", name: "Work Order Generator", desc: "Auto-populated contractor dispatch documents", live: true },
      { icon: "✅", name: "Completion Automation", desc: "Thank you + review + gallery + upsell sequences", live: true },
    ],
  },
  {
    phase: 2,
    label: "Growth Engine",
    timeline: "Month 3 — Month 6",
    status: "building",
    statusLabel: "NEXT UP",
    color: "#5C7A3E",
    items: [
      { icon: "🤖", name: "AI Chatbot Intake", desc: "24/7 automated lead qualification on website + social DMs", live: false },
      { icon: "🧮", name: "Automated Quote Calculator", desc: "Property size + service type → instant price estimate", live: false },
      { icon: "🧱", name: "Material Cost Estimator", desc: "Mulch, soil, stone, plants — real-time supplier pricing", live: false },
      { icon: "📅", name: "Scheduling Calendar", desc: "Drag-and-drop job scheduling with crew availability", live: false },
      { icon: "🧾", name: "Invoice Automation", desc: "Auto-generate, send, and chase invoices via QuickBooks/Stripe", live: false },
      { icon: "📱", name: "Client Accounts Portal", desc: "Clients log in to see job status, photos, invoices, history", live: false },
    ],
  },
  {
    phase: 3,
    label: "Operations Platform",
    timeline: "Month 6 — Month 12",
    status: "planned",
    statusLabel: "PLANNED",
    color: "#8BAF5C",
    items: [
      { icon: "👷", name: "Contractor Portal", desc: "Contractors log in, accept jobs, update status, upload photos", live: false },
      { icon: "📍", name: "GPS Dispatch", desc: "Real-time crew location tracking + route optimization", live: false },
      { icon: "📊", name: "Team Dashboards", desc: "Per-crew performance, job completion rates, revenue stats", live: false },
      { icon: "🌿", name: "Subscription Lawn Plans", desc: "Monthly recurring billing for seasonal maintenance clients", live: false },
      { icon: "📷", name: "Photo AI Analysis", desc: "AI reviews before/after photos for quality control", live: false },
      { icon: "💬", name: "2-Way SMS Platform", desc: "Full text conversation history per client in CRM", live: false },
    ],
  },
  {
    phase: 4,
    label: "Scale & Franchise",
    timeline: "Year 2+",
    status: "vision",
    statusLabel: "VISION",
    color: "#C8973C",
    items: [
      { icon: "🏙", name: "Multi-Region Expansion", desc: "GTA, Simcoe, Muskoka — separate region dashboards", live: false },
      { icon: "🤝", name: "Franchise System", desc: "White-label the entire ops stack for partner operators", live: false },
      { icon: "🌐", name: "Community Marketplace", desc: "Homeowners list projects; local crews bid in real time", live: false },
      { icon: "📈", name: "Revenue Intelligence", desc: "AI forecasting, upsell prompts, churn prediction", live: false },
      { icon: "🎓", name: "Contractor Training Hub", desc: "Onboarding courses, certifications, performance tracking", live: false },
      { icon: "♻️", name: "Sustainability Dashboard", desc: "Track carbon offset, native plantings, eco-impact per job", live: false },
    ],
  },
];

const STATUS_STYLES = {
  live: { bg: "#ECFDF5", color: "#059669", border: "#86EFAC" },
  building: { bg: "#FFFBEB", color: "#D97706", border: "#FCD34D" },
  planned: { bg: "#EFF6FF", color: "#2563A8", border: "#93C5FD" },
  vision: { bg: "#FFF7ED", color: "#C8973C", border: "#FCD34D" },
};

function Roadmap() {
  const [expanded, setExpanded] = useState({ 1: true, 2: true, 3: false, 4: false });
  const toggle = (ph) => setExpanded(e => ({ ...e, [ph]: !e[ph] }));

  const totalLive = ROADMAP_PHASES.flatMap(p => p.items).filter(i => i.live).length;
  const totalFeatures = ROADMAP_PHASES.flatMap(p => p.items).length;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <SectionTitle>System Roadmap & Future Expansion</SectionTitle>
        <p style={{ margin: "0 0 16px", color: C.muted, fontSize: 13 }}>Your full platform evolution — from today's live automation through to a scalable franchise operations system.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[
            { label: "Live Features", value: totalLive, color: "#059669", bg: "#ECFDF5" },
            { label: "In Roadmap", value: totalFeatures - totalLive, color: "#D97706", bg: "#FFFBEB" },
            { label: "Total Features", value: totalFeatures, color: C.earth, bg: C.warm },
            { label: "Phases", value: 4, color: C.blue, bg: "#EFF6FF" },
          ].map(s => (
            <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.color}30`, borderRadius: 10, padding: "10px 18px", display: "flex", gap: 10, alignItems: "center" }}>
              <span style={{ fontSize: 20, fontWeight: 900, color: s.color, fontFamily: "Georgia, serif" }}>{s.value}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: s.color, textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Progress bar across all phases */}
      <Card style={{ marginBottom: 24, padding: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>Overall Build Progress</div>
        <div style={{ display: "flex", gap: 2, height: 12, borderRadius: 6, overflow: "hidden" }}>
          {ROADMAP_PHASES.map(ph => {
            const liveCount = ph.items.filter(i => i.live).length;
            const pct = (liveCount / ph.items.length) * (100 / ROADMAP_PHASES.length);
            const totalPct = 100 / ROADMAP_PHASES.length;
            return (
              <div key={ph.phase} style={{ width: `${totalPct}%`, background: C.sand, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(liveCount / ph.items.length) * 100}%`, background: ph.color, transition: "width 0.5s ease" }} />
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", marginTop: 6 }}>
          {ROADMAP_PHASES.map(ph => (
            <div key={ph.phase} style={{ flex: 1, textAlign: "center" }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: ph.color }}>{ph.label}</div>
              <div style={{ fontSize: 10, color: C.muted }}>{ph.items.filter(i => i.live).length}/{ph.items.length}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Phase Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {ROADMAP_PHASES.map(phase => {
          const ss = STATUS_STYLES[phase.status];
          const isOpen = expanded[phase.phase];
          const liveItems = phase.items.filter(i => i.live).length;
          return (
            <Card key={phase.phase} style={{ padding: 0, overflow: "hidden" }}>
              {/* Phase Header */}
              <div onClick={() => toggle(phase.phase)}
                style={{ padding: "18px 24px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", background: phase.color + "0A", borderBottom: isOpen ? `1px solid ${C.sand}` : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: phase.color, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 16, fontWeight: 900, fontFamily: "Georgia, serif", flexShrink: 0 }}>
                    {phase.phase}
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: C.earth, fontFamily: "Georgia, serif" }}>{phase.label}</div>
                    <div style={{ fontSize: 12, color: C.muted }}>⏱ {phase.timeline}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ textAlign: "right" }}>
                    <span style={{ fontSize: 11, fontWeight: 800, color: ss.color, background: ss.bg, border: `1px solid ${ss.border}`, borderRadius: 20, padding: "3px 12px", letterSpacing: "0.06em" }}>{phase.statusLabel}</span>
                    <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{liveItems}/{phase.items.length} features</div>
                  </div>
                  <span style={{ color: C.muted, fontSize: 16 }}>{isOpen ? "▲" : "▼"}</span>
                </div>
              </div>

              {/* Items Grid */}
              {isOpen && (
                <div style={{ padding: 20 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 }}>
                    {phase.items.map(item => (
                      <div key={item.name} style={{ background: item.live ? C.moss + "0A" : C.warm, border: `1px solid ${item.live ? C.moss + "40" : C.sand}`, borderRadius: 10, padding: "14px 16px", position: "relative" }}>
                        {item.live && (
                          <div style={{ position: "absolute", top: 8, right: 10, fontSize: 10, fontWeight: 800, color: "#059669", background: "#ECFDF5", borderRadius: 20, padding: "1px 7px" }}>LIVE</div>
                        )}
                        <div style={{ fontSize: 20, marginBottom: 8 }}>{item.icon}</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: C.earth, marginBottom: 4 }}>{item.name}</div>
                        <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{item.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <Card style={{ marginTop: 20, padding: 28, background: C.earth, border: "none" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: C.cream, fontFamily: "Georgia, serif", marginBottom: 4 }}>Ready to build the next phase?</div>
            <div style={{ fontSize: 13, color: C.sand }}>Down2Earth is {totalLive} features deep. {totalFeatures - totalLive} more to go — and growing.</div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button style={btnStyle(C.sage)}>📋 Export Roadmap PDF</button>
            <button style={{ ...btnStyle(C.gold), color: C.earth }}>🚀 Prioritize Next Sprint</button>
          </div>
        </div>
      </Card>
    </div>
  );
}
