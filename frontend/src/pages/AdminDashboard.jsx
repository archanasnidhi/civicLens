import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const statusColor = (s) => {
  if (s === "Escalated") return { bg: "#EF444415", text: "#EF4444", border: "#EF444430" };
  if (s === "In Progress") return { bg: "#F9731615", text: "#F97316", border: "#F9731630" };
  if (s === "Acknowledged") return { bg: "#3B82F615", text: "#3B82F6", border: "#3B82F630" };
  if (s === "Resolved") return { bg: "#22C55E15", text: "#22C55E", border: "#22C55E30" };
  return { bg: "#6B728015", text: "#6B7280", border: "#6B728030" };
};

const deadlineLabel = (deadlineStr) => {
  if (!deadlineStr) return "No deadline";
  const diff = new Date(deadlineStr) - new Date();
  const hours = Math.floor(diff / 3600000);
  if (diff < 0) return "OVERDUE";
  if (hours < 24) return `${hours}h left`;
  const days = Math.floor(hours / 24);
  return `${days} days`;
};

const deadlineColor = (d) => {
  if (d === "OVERDUE") return "#EF4444";
  if (d?.includes("h left")) return "#F97316";
  return "#9CA3AF";
};

const issueIcon = (type) => {
  const icons = { "Pothole": "🕳️", "Broken Streetlight": "💡", "Open Manhole": "⚠️", "Garbage Dumping": "🗑️", "Waterlogging": "🌊", "Damaged Road": "🛣️" };
  return icons[type] || "📍";
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTickets = () => {
    axios.get(`${API_URL}/admin/tickets`)
      .then(res => { setTickets(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchTickets(); }, []);

  const updateStatus = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await axios.put(`${API_URL}/reports/${id}/status?new_status=${newStatus}`);
      // Refresh tickets after update
      await fetchTickets();
    } catch (err) {
      console.log("Status update error:", err);
    }
    setUpdatingId(null);
  };

  const filteredTickets = tickets.filter((t) => {
    const dl = deadlineLabel(t.deadline);
    if (activeFilter === "All") return true;
    if (activeFilter === "Critical") return t.severity_score >= 8;
    if (activeFilter === "Overdue") return dl === "OVERDUE";
    if (activeFilter === "In Progress") return t.status === "In Progress";
    return true;
  });

  const stats = {
    pending: tickets.filter(t => ["Filed", "Acknowledged"].includes(t.status)).length,
    inProgress: tickets.filter(t => t.status === "In Progress").length,
    overdue: tickets.filter(t => deadlineLabel(t.deadline) === "OVERDUE").length,
    resolved: tickets.filter(t => t.status === "Resolved").length,
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif", paddingBottom: "40px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.4s ease forwards; opacity: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div onClick={() => navigate("/")} style={{ color: "#6B7280", cursor: "pointer", fontSize: "20px" }}>←</div>
          <div>
            <div style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "16px" }}>⚙️ Admin Dashboard</div>
            <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>PWD Dept · Live Tickets</div>
          </div>
        </div>
        <button onClick={fetchTickets} style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "10px", padding: "8px 14px", color: "#3B82F6", fontSize: "12px", fontWeight: "600", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
          🔄 Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
          <div style={{ width: "36px", height: "36px", border: "3px solid #1E2D45", borderTop: "3px solid #3B82F6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }}></div>
        </div>
      ) : (
        <div style={{ padding: "20px" }}>

          {/* Stats Grid — REAL DATA */}
          <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "24px" }}>
            {[
              { label: "PENDING", value: stats.pending, color: "#F97316", icon: "📋", bg: "#F9731610" },
              { label: "IN PROGRESS", value: stats.inProgress, color: "#3B82F6", icon: "⚡", bg: "#3B82F610" },
              { label: "OVERDUE", value: stats.overdue, color: "#EF4444", icon: "🚨", bg: "#EF444410" },
              { label: "RESOLVED", value: stats.resolved, color: "#22C55E", icon: "✅", bg: "#22C55E10" },
            ].map((s) => (
              <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.color}25`, borderRadius: "14px", padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ fontSize: "24px" }}>{s.icon}</span>
                <div>
                  <div style={{ color: s.color, fontSize: "26px", fontWeight: "800", fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>{s.value}</div>
                  <div style={{ color: "#6B7280", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "1px", marginTop: "2px" }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="fade-up" style={{ display: "flex", gap: "8px", marginBottom: "16px", overflowX: "auto", animationDelay: "0.1s" }}>
            {["All", "Critical", "Overdue", "In Progress"].map((f) => (
              <button key={f} onClick={() => setActiveFilter(f)}
                style={{ background: activeFilter === f ? "#3B82F6" : "#1A2235", color: activeFilter === f ? "white" : "#9CA3AF", border: `1px solid ${activeFilter === f ? "#3B82F6" : "#1E2D45"}`, borderRadius: "20px", padding: "7px 16px", fontSize: "12px", fontWeight: "600", fontFamily: "'Syne', sans-serif", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.15s" }}>
                {f} {f === "Overdue" && stats.overdue > 0 && (
                  <span style={{ background: "#EF4444", color: "white", borderRadius: "10px", padding: "0 6px", fontSize: "10px", marginLeft: "4px" }}>{stats.overdue}</span>
                )}
              </button>
            ))}
          </div>

          {/* Empty state */}
          {filteredTickets.length === 0 && (
            <div style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "14px", padding: "32px", textAlign: "center" }}>
              <div style={{ fontSize: "32px", marginBottom: "8px" }}>🎉</div>
              <div style={{ color: "#22C55E", fontSize: "14px", fontWeight: "600" }}>No tickets here!</div>
            </div>
          )}

          {/* Tickets — REAL DATA */}
          <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: "12px", animationDelay: "0.15s" }}>
            {filteredTickets.map((ticket) => {
              const st = statusColor(ticket.status);
              const dl = deadlineLabel(ticket.deadline);
              const pressure = ticket.pressure_score || 0;
              const pressureColor = pressure >= 80 ? "#EF4444" : pressure >= 50 ? "#F97316" : "#22C55E";

              return (
                <div key={ticket.id} style={{ background: "#1A2235", border: `1px solid ${dl === "OVERDUE" ? "#EF444430" : "#1E2D45"}`, borderRadius: "16px", padding: "16px" }}>

                  {/* Header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                      <div style={{ width: "38px", height: "38px", background: "#0A0F1E", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>
                        {issueIcon(ticket.issue_type)}
                      </div>
                      <div>
                        <div style={{ color: "#F9FAFB", fontSize: "14px", fontWeight: "700" }}>{ticket.issue_type}</div>
                        <div style={{ color: "#6B7280", fontSize: "11px" }}>📍 {ticket.address || "Location not set"}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ color: "#4B5563", fontSize: "10px", fontFamily: "'DM Mono', monospace" }}>{ticket.ticket_id}</div>
                      <div style={{ color: deadlineColor(dl), fontSize: "11px", fontWeight: "600", fontFamily: "'DM Mono', monospace" }}>{dl}</div>
                    </div>
                  </div>

                  {/* Pressure Score */}
                  <div style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                      <span style={{ color: "#6B7280", fontSize: "11px" }}>Pressure Score</span>
                      <span style={{ color: pressureColor, fontFamily: "'DM Mono', monospace", fontSize: "12px", fontWeight: "700" }}>{Math.round(pressure)}/100</span>
                    </div>
                    <div style={{ height: "5px", background: "#0A0F1E", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${Math.min(pressure, 100)}%`, background: pressureColor, borderRadius: "3px" }}></div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div style={{ display: "flex", gap: "8px", marginBottom: "14px", flexWrap: "wrap", alignItems: "center" }}>
                    <span style={{ background: st.bg, color: st.text, border: `1px solid ${st.border}`, borderRadius: "6px", padding: "3px 10px", fontSize: "10px", fontFamily: "'DM Mono', monospace", fontWeight: "600" }}>
                      {ticket.status?.toUpperCase()}
                    </span>
                    <span style={{ background: "#EF444415", color: "#EF4444", border: "1px solid #EF444430", borderRadius: "6px", padding: "3px 10px", fontSize: "10px", fontFamily: "'DM Mono', monospace" }}>
                      SEV {ticket.severity_score}/10
                    </span>
                    <span style={{ color: "#6B7280", fontSize: "11px" }}>👍 {ticket.upvote_count} upvotes</span>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", gap: "8px" }}>
                    {ticket.status !== "Acknowledged" && ticket.status !== "Resolved" && (
                      <button onClick={() => updateStatus(ticket.id, "Acknowledged")}
                        style={{ flex: 1, background: "#3B82F615", color: "#3B82F6", border: "1px solid #3B82F630", borderRadius: "10px", padding: "9px 6px", fontSize: "11px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer", opacity: updatingId === ticket.id ? 0.5 : 1 }}>
                        {updatingId === ticket.id ? "..." : "👁️ Acknowledge"}
                      </button>
                    )}
                    {ticket.status !== "In Progress" && ticket.status !== "Resolved" && (
                      <button onClick={() => updateStatus(ticket.id, "In Progress")}
                        style={{ flex: 1, background: "#F9731615", color: "#F97316", border: "1px solid #F9731630", borderRadius: "10px", padding: "9px 6px", fontSize: "11px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer", opacity: updatingId === ticket.id ? 0.5 : 1 }}>
                        {updatingId === ticket.id ? "..." : "⚡ Start"}
                      </button>
                    )}
                    {ticket.status !== "Resolved" && (
                      <button onClick={() => updateStatus(ticket.id, "Resolved")}
                        style={{ flex: 1, background: "#22C55E15", color: "#22C55E", border: "1px solid #22C55E30", borderRadius: "10px", padding: "9px 6px", fontSize: "11px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer", opacity: updatingId === ticket.id ? 0.5 : 1 }}>
                        {updatingId === ticket.id ? "..." : "✅ Resolve"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}