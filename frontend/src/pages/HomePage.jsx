
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
console.log("HOME PAGE LOADED");
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const issueIcon = (type) => {
  const icons = {
    "Pothole": "🕳️", "Broken Streetlight": "💡", "Open Manhole": "⚠️",
    "Garbage Dumping": "🗑️", "Broken Footpath": "🚧", "Waterlogging": "🌊",
    "Damaged Road": "🛣️", "Damaged Signboard": "🚦", "Graffiti": "🎨",
  };
  return icons[type] || "📍";
};

const severityColor = (s) => {
  if (s >= 8) return { bg: "#EF444415", text: "#EF4444", border: "#EF444430", label: "CRITICAL" };
  if (s >= 5) return { bg: "#F9731615", text: "#F97316", border: "#F9731630", label: "HIGH" };
  return { bg: "#22C55E15", text: "#22C55E", border: "#22C55E30", label: "LOW" };
};

const statusColor = (s) => {
  if (s === "Escalated") return "#EF4444";
  if (s === "In Progress") return "#F97316";
  if (s === "Acknowledged") return "#3B82F6";
  if (s === "Resolved") return "#22C55E";
  return "#6B7280";
};

const timeAgo = (dateStr) => {
  if (!dateStr) return "";
  const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hrs ago`;
  return `${Math.floor(diff / 86400)} days ago`;
};

export default function HomePage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [cityStats, setCityStats] = useState({ total_reports: 0, resolved: 0, critical: 0 });
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState({ total: 0, resolved: 0, critical: 0 });

  // Fetch real reports
  useEffect(() => {
    axios.get(`${API_URL}/reports/city-feed`)
      .then(res => { setReports(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Fetch real city stats
  useEffect(() => {
    axios.get(`${API_URL}/analytics/city`)
      .then(res => setCityStats(res.data))
      .catch(err => console.log("Stats error:", err));
  }, []);

  // Animate counters when stats load
  useEffect(() => {
    const target = { total: cityStats.total_reports || 0, resolved: cityStats.resolved || 0, critical: cityStats.critical || 0 };
    if (target.total === 0) return;
    let frame = 0;
    const interval = setInterval(() => {
      frame++;
      const progress = Math.min(frame / 40, 1);
      setCount({
        total: Math.floor(target.total * progress),
        resolved: Math.floor(target.resolved * progress),
        critical: Math.floor(target.critical * progress),
      });
      if (progress === 1) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, [cityStats]);

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif", paddingBottom: "80px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .report-card:hover { background: #1F2D45 !important; transform: translateY(-2px); }
        .report-card { transition: all 0.2s ease; }
        .cta-btn:hover { transform: translateY(-2px); box-shadow: 0 0 40px #3B82F650 !important; }
        .cta-btn { transition: all 0.2s ease; }
        .stat-card:hover { border-color: #3B82F660 !important; }
        .stat-card { transition: border-color 0.2s ease; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.5s ease forwards; }
        @keyframes pulse-dot { 0%,100%{opacity:1;} 50%{opacity:0.3;} }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg, #3B82F6, #06B6D4)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>🏙️</div>
          <span style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "18px", letterSpacing: "-0.5px" }}>CivicLens</span>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22C55E", animation: "pulse-dot 2s infinite" }}></div>
          <span style={{ color: "#22C55E", fontSize: "12px", fontFamily: "'DM Mono', monospace" }}>LIVE</span>
          <div onClick={() => navigate("/admin")} style={{ width: "36px", height: "36px", background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: "16px" }}>⚙️</div>
        </div>
      </div>

      <div style={{ padding: "24px 20px" }}>

        {/* Hero */}
        <div className="fade-up" style={{ marginBottom: "24px" }}>
          <p style={{ color: "#6B7280", fontSize: "12px", fontFamily: "'DM Mono', monospace", letterSpacing: "2px", marginBottom: "6px" }}>BENGALURU · LIVE DASHBOARD</p>
          <h1 style={{ color: "#F9FAFB", fontSize: "26px", fontWeight: "800", lineHeight: "1.2", letterSpacing: "-0.5px" }}>
            Report. Track.<br />
            <span style={{ color: "#3B82F6" }}>Hold them accountable.</span>
          </h1>
        </div>

        {/* Stats Row — REAL DATA from /analytics/city */}
        <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "24px", animationDelay: "0.1s" }}>
          {[
            { label: "TOTAL FILED", value: count.total, color: "#3B82F6", icon: "📋" },
            { label: "RESOLVED", value: count.resolved, color: "#22C55E", icon: "✅" },
            { label: "CRITICAL", value: count.critical, color: "#EF4444", icon: "🚨" },
          ].map((stat) => (
            <div key={stat.label} className="stat-card" style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "16px", padding: "16px 12px", textAlign: "center" }}>
              <div style={{ fontSize: "20px", marginBottom: "6px" }}>{stat.icon}</div>
              <div style={{ color: stat.color, fontSize: "22px", fontWeight: "700", fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>{stat.value.toLocaleString()}</div>
              <div style={{ color: "#4B5563", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "1px", marginTop: "4px" }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <button
          className="cta-btn fade-up"
          onClick={() => navigate("/report")}
          style={{ width: "100%", background: "linear-gradient(135deg, #3B82F6, #2563EB)", color: "white", border: "none", borderRadius: "16px", padding: "18px", fontSize: "17px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer", boxShadow: "0 0 30px #3B82F625", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "28px", animationDelay: "0.2s", letterSpacing: "-0.3px" }}
        >
          <span style={{ fontSize: "22px" }}>📸</span>
          REPORT AN ISSUE NOW
        </button>

        {/* Quick Nav */}
        <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "28px", animationDelay: "0.25s" }}>
          {[
            { label: "City Map", icon: "🗺️", path: "/map" },
            { label: "Rankings", icon: "🏆", path: "/leaderboard" },
            { label: "Analytics", icon: "📊", path: "/analytics" },
          ].map((item) => (
            <div key={item.label} onClick={() => navigate(item.path)}
              style={{ background: "#111827", border: "1px solid #1E2D45", borderRadius: "12px", padding: "14px 8px", textAlign: "center", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "#3B82F6"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "#1E2D45"}
            >
              <div style={{ fontSize: "22px", marginBottom: "4px" }}>{item.icon}</div>
              <div style={{ color: "#9CA3AF", fontSize: "11px", fontWeight: "600" }}>{item.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Reports — REAL DATA from /reports/city-feed */}
        <div className="fade-up" style={{ animationDelay: "0.3s" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <h2 style={{ color: "#F9FAFB", fontSize: "16px", fontWeight: "700", letterSpacing: "-0.3px" }}>
              Recent Reports
              <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", background: "#22C55E", marginLeft: "8px", animation: "pulse-dot 2s infinite" }}></span>
            </h2>
            <span style={{ color: "#3B82F6", fontSize: "12px", cursor: "pointer", fontWeight: "600" }} onClick={() => navigate("/map")}>View all →</span>
          </div>

          {/* Loading spinner */}
          {loading && (
            <div style={{ display: "flex", justifyContent: "center", padding: "40px" }}>
              <div style={{ width: "32px", height: "32px", border: "3px solid #1E2D45", borderTop: "3px solid #3B82F6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }}></div>
            </div>
          )}

          {/* Empty state */}
          {!loading && reports.length === 0 && (
            <div style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "14px", padding: "32px", textAlign: "center" }}>
              <div style={{ fontSize: "32px", marginBottom: "8px" }}>📭</div>
              <div style={{ color: "#6B7280", fontSize: "14px" }}>No reports yet. Be the first!</div>
            </div>
          )}

          {/* Real reports */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {reports.map((report, i) => {
              const sev = severityColor(report.severity_score);
              return (
                <div key={report.id} className="report-card"
                  onClick={() => navigate(`/issue/${report.id}`)}
                  style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "14px", padding: "16px", cursor: "pointer" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", flex: 1 }}>
                      <div style={{ width: "40px", height: "40px", background: sev.bg, border: `1px solid ${sev.border}`, borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>
                        {issueIcon(report.issue_type)}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ color: "#F9FAFB", fontSize: "14px", fontWeight: "600", marginBottom: "3px" }}>
                          {report.issue_type || "Unknown Issue"}
                        </div>
                        <div style={{ color: "#6B7280", fontSize: "12px", marginBottom: "8px" }}>
                          📍 {report.address || `${Number(report.gps_latitude).toFixed(4)}° N, ${Number(report.gps_longitude).toFixed(4)}° E`}
                        </div>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ background: sev.bg, color: sev.text, border: `1px solid ${sev.border}`, borderRadius: "6px", padding: "2px 8px", fontSize: "10px", fontFamily: "'DM Mono', monospace", fontWeight: "500" }}>
                            {sev.label} {report.severity_score}/10
                          </span>
                          <span style={{ color: statusColor(report.status), fontSize: "10px", fontFamily: "'DM Mono', monospace" }}>
                            ● {report.status?.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span style={{ color: "#4B5563", fontSize: "11px", whiteSpace: "nowrap", marginLeft: "8px" }}>
                      {timeAgo(report.created_at)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Nav */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#111827", borderTop: "1px solid #1E2D45", padding: "10px 20px", display: "flex", justifyContent: "space-around", zIndex: 100 }}>
        {[
          { icon: "🏠", label: "Home", path: "/" },
          { icon: "🗺️", label: "Map", path: "/map" },
          { icon: "🏆", label: "Ranks", path: "/leaderboard" },
          { icon: "📊", label: "Stats", path: "/analytics" },
        ].map((item) => (
          <div key={item.label} onClick={() => navigate(item.path)}
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", cursor: "pointer", opacity: item.path === "/" ? 1 : 0.5 }}>
            <span style={{ fontSize: "20px" }}>{item.icon}</span>
            <span style={{ color: item.path === "/" ? "#3B82F6" : "#6B7280", fontSize: "10px", fontWeight: "600" }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}