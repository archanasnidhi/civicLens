import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const ISSUE_COLORS = {
  "Pothole": "#EF4444", "Broken Streetlight": "#F97316", "Garbage Dumping": "#EAB308",
  "Open Manhole": "#8B5CF6", "Broken Footpath": "#06B6D4", "Waterlogging": "#3B82F6",
  "Damaged Road": "#EC4899", "Damaged Signboard": "#22C55E", "Graffiti": "#F59E0B",
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "10px", padding: "10px 14px" }}>
        <p style={{ color: "#9CA3AF", fontSize: "11px", marginBottom: "4px", fontFamily: "'DM Mono', monospace" }}>{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color, fontFamily: "'DM Mono', monospace", fontSize: "13px", fontWeight: "700" }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total_reports: 0, resolved: 0, critical: 0, active: 0, resolution_rate: 0, issue_types: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_URL}/analytics/city`)
      .then(res => { setStats(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  // Format issue_types for chart
  const chartData = (stats.issue_types || []).map(item => ({
    name: item.type?.replace(" ", "\n") || "Unknown",
    count: item.count,
    color: ISSUE_COLORS[item.type] || "#3B82F6",
  }));

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif", paddingBottom: "80px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.45s ease forwards; opacity: 0; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px", position: "sticky", top: 0, zIndex: 100 }}>
        <div onClick={() => navigate("/")} style={{ color: "#6B7280", cursor: "pointer", fontSize: "20px" }}>←</div>
        <div>
          <div style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "16px" }}>📊 City Analytics</div>
          <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>Bengaluru · Live Data</div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
          <div style={{ width: "36px", height: "36px", border: "3px solid #1E2D45", borderTop: "3px solid #3B82F6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }}></div>
        </div>
      ) : (
        <div style={{ padding: "20px" }}>

          {/* Top Stats — REAL DATA */}
          <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "24px" }}>
            {[
              { label: "TOTAL REPORTS", value: stats.total_reports, sub: "All time", color: "#3B82F6" },
              { label: "RESOLVED", value: stats.resolved, sub: `${stats.resolution_rate}% rate`, color: "#22C55E" },
              { label: "CRITICAL NOW", value: stats.critical, sub: "Severity 8-10", color: "#EF4444" },
              { label: "ACTIVE ISSUES", value: stats.active, sub: "Pending resolution", color: "#F97316" },
            ].map((s) => (
              <div key={s.label} style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "14px", padding: "16px" }}>
                <div style={{ color: "#4B5563", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "1px", marginBottom: "6px" }}>{s.label}</div>
                <div style={{ color: s.color, fontSize: "28px", fontWeight: "800", fontFamily: "'DM Mono', monospace", lineHeight: 1, marginBottom: "4px" }}>{s.value}</div>
                <div style={{ color: "#6B7280", fontSize: "11px" }}>{s.sub}</div>
              </div>
            ))}
          </div>

          {/* Issue Types Bar Chart — REAL DATA */}
          {chartData.length > 0 && (
            <div className="fade-up" style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "16px", padding: "20px", marginBottom: "20px", animationDelay: "0.1s" }}>
              <div style={{ marginBottom: "16px" }}>
                <div style={{ color: "#F9FAFB", fontSize: "14px", fontWeight: "700" }}>Issues by Type</div>
                <div style={{ color: "#6B7280", fontSize: "11px" }}>Real data from database</div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={chartData} barSize={28}>
                  <XAxis dataKey="name" tick={{ fill: "#6B7280", fontSize: 9, fontFamily: "'DM Mono', monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#6B7280", fontSize: 10, fontFamily: "'DM Mono', monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "#1E2D45" }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Resolution Rate Card */}
          <div className="fade-up" style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "16px", padding: "20px", marginBottom: "20px", animationDelay: "0.15s" }}>
            <div style={{ color: "#F9FAFB", fontSize: "14px", fontWeight: "700", marginBottom: "12px" }}>Resolution Rate</div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ color: "#9CA3AF", fontSize: "13px" }}>Overall city performance</span>
              <span style={{ color: "#22C55E", fontFamily: "'DM Mono', monospace", fontSize: "16px", fontWeight: "700" }}>{stats.resolution_rate}%</span>
            </div>
            <div style={{ height: "12px", background: "#0A0F1E", borderRadius: "6px", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${stats.resolution_rate}%`, background: "linear-gradient(90deg, #22C55E, #06B6D4)", borderRadius: "6px", transition: "width 1s ease" }}></div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
              <span style={{ color: "#6B7280", fontSize: "11px" }}>0%</span>
              <span style={{ color: "#6B7280", fontSize: "11px" }}>100%</span>
            </div>
          </div>

          {/* Issue Breakdown List */}
          {chartData.length > 0 && (
            <div className="fade-up" style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "16px", padding: "20px", animationDelay: "0.2s" }}>
              <div style={{ color: "#F9FAFB", fontSize: "14px", fontWeight: "700", marginBottom: "14px" }}>📋 Issue Breakdown</div>
              {chartData.sort((a, b) => b.count - a.count).map((item, i) => {
                const max = chartData[0]?.count || 1;
                const pct = Math.round((item.count / max) * 100);
                return (
                  <div key={item.name} style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ color: "#F9FAFB", fontSize: "13px", fontWeight: "600" }}>{item.name}</span>
                      <span style={{ color: "#9CA3AF", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>{item.count} reports</span>
                    </div>
                    <div style={{ height: "5px", background: "#0A0F1E", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: item.color, borderRadius: "3px" }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Empty state */}
          {chartData.length === 0 && (
            <div style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "14px", padding: "32px", textAlign: "center" }}>
              <div style={{ fontSize: "32px", marginBottom: "8px" }}>📊</div>
              <div style={{ color: "#6B7280", fontSize: "14px" }}>No issue data yet. Reports will appear here.</div>
            </div>
          )}
        </div>
      )}

      {/* Bottom Nav */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#111827", borderTop: "1px solid #1E2D45", padding: "10px 20px", display: "flex", justifyContent: "space-around", zIndex: 100 }}>
        {[
          { icon: "🏠", label: "Home", path: "/" },
          { icon: "🗺️", label: "Map", path: "/map" },
          { icon: "🏆", label: "Ranks", path: "/leaderboard" },
          { icon: "📊", label: "Stats", path: "/analytics" },
        ].map((item) => (
          <div key={item.label} onClick={() => navigate(item.path)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", cursor: "pointer", opacity: item.path === "/analytics" ? 1 : 0.5 }}>
            <span style={{ fontSize: "20px" }}>{item.icon}</span>
            <span style={{ color: item.path === "/analytics" ? "#3B82F6" : "#6B7280", fontSize: "10px", fontWeight: "600" }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}