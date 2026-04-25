import { useState } from "react";
import { useNavigate } from "react-router-dom";

const myReports = [
  {
    id: "CL-1042", type: "Pothole", icon: "🕳️", location: "MG Road, near HDFC Bank",
    severity: 9, filed: "Today, 2:14 PM", deadline: "Tomorrow 6PM",
    currentStatus: "In Progress",
    timeline: [
      { status: "Filed", time: "Today 2:14 PM", done: true, desc: "Report submitted and AI analyzed" },
      { status: "Acknowledged", time: "Today 2:47 PM", done: true, desc: "PWD Department received the ticket" },
      { status: "In Progress", time: "Today 4:20 PM", done: true, desc: "Repair crew dispatched to location" },
      { status: "Resolved", time: "Pending", done: false, desc: "Awaiting resolution confirmation" },
    ],
    upvotes: 34, daysOpen: 0,
  },
  {
    id: "CL-0987", type: "Broken Streetlight", icon: "💡", location: "Park Avenue, Sector 4",
    severity: 6, filed: "Yesterday, 8:30 PM", deadline: "Apr 26",
    currentStatus: "Acknowledged",
    timeline: [
      { status: "Filed", time: "Yesterday 8:30 PM", done: true, desc: "Report submitted successfully" },
      { status: "Acknowledged", time: "Yesterday 9:15 PM", done: true, desc: "BESCOM received the ticket" },
      { status: "In Progress", time: "Pending", done: false, desc: "Waiting for crew dispatch" },
      { status: "Resolved", time: "Pending", done: false, desc: "Awaiting resolution" },
    ],
    upvotes: 12, daysOpen: 1,
  },
  {
    id: "CL-0891", type: "Garbage Dumping", icon: "🗑️", location: "Lake Road Junction",
    severity: 4, filed: "Apr 18, 10:00 AM", deadline: "Apr 28",
    currentStatus: "Resolved",
    timeline: [
      { status: "Filed", time: "Apr 18 10:00 AM", done: true, desc: "Report submitted" },
      { status: "Acknowledged", time: "Apr 18 11:20 AM", done: true, desc: "BBMP received ticket" },
      { status: "In Progress", time: "Apr 19 9:00 AM", done: true, desc: "Cleaning crew sent" },
      { status: "Resolved", time: "Apr 19 2:30 PM", done: true, desc: "Area cleaned and verified ✓" },
    ],
    upvotes: 6, daysOpen: 1,
  },
];

const statusColors = {
  "Filed": "#6B7280",
  "Acknowledged": "#3B82F6",
  "In Progress": "#F97316",
  "Resolved": "#22C55E",
  "Escalated": "#EF4444",
};

const statusBg = {
  "Filed": "#6B728015",
  "Acknowledged": "#3B82F615",
  "In Progress": "#F9731615",
  "Resolved": "#22C55E15",
  "Escalated": "#EF444415",
};

export default function TrackingPage() {
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState("CL-1042");
  const [upvoted, setUpvoted] = useState({});

  const handleUpvote = (id) => {
    setUpvoted(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const shareToTwitter = (report) => {
    const text = `I reported a ${report.type} at ${report.location} - still ${report.currentStatus}. Status: ${report.currentStatus}. Track via #CivicLens`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif", paddingBottom: "80px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.4s ease forwards; opacity: 0; }
        @keyframes pulse-dot { 0%,100%{transform:scale(1);opacity:1;} 50%{transform:scale(1.3);opacity:0.7;} }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div onClick={() => navigate("/")} style={{ color: "#6B7280", cursor: "pointer", fontSize: "20px" }}>←</div>
          <div>
            <div style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "16px" }}>📍 My Reports</div>
            <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{myReports.length} reports filed</div>
          </div>
        </div>
        <button onClick={() => navigate("/report")}
          style={{ background: "#3B82F615", border: "1px solid #3B82F630", borderRadius: "10px", padding: "8px 14px", color: "#3B82F6", fontSize: "12px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
          + New
        </button>
      </div>

      {/* Summary Bar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "12px 20px", display: "flex", gap: "20px", overflowX: "auto" }}>
        {[
          { label: "Total", value: myReports.length, color: "#9CA3AF" },
          { label: "Active", value: myReports.filter(r => r.currentStatus !== "Resolved").length, color: "#F97316" },
          { label: "Resolved", value: myReports.filter(r => r.currentStatus === "Resolved").length, color: "#22C55E" },
          { label: "Upvotes", value: myReports.reduce((a, r) => a + r.upvotes, 0), color: "#3B82F6" },
        ].map((s) => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap" }}>
            <span style={{ color: s.color, fontFamily: "'DM Mono', monospace", fontSize: "16px", fontWeight: "700" }}>{s.value}</span>
            <span style={{ color: "#6B7280", fontSize: "12px" }}>{s.label}</span>
          </div>
        ))}
      </div>

      <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
        {myReports.map((report, i) => {
          const isExpanded = expandedId === report.id;
          const sc = statusColors[report.currentStatus] || "#6B7280";
          const sb = statusBg[report.currentStatus] || "#6B728015";
          const completedSteps = report.timeline.filter(t => t.done).length;
          const progress = (completedSteps / report.timeline.length) * 100;

          return (
            <div key={report.id} className="fade-up"
              style={{ background: "#1A2235", border: `1px solid ${isExpanded ? "#3B82F640" : "#1E2D45"}`, borderRadius: "18px", overflow: "hidden", animationDelay: `${i * 0.08}s`, transition: "border-color 0.2s" }}>

              {/* Card Header */}
              <div onClick={() => setExpandedId(isExpanded ? null : report.id)}
                style={{ padding: "16px", cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                    <div style={{ width: "44px", height: "44px", background: `${sc}15`, border: `1px solid ${sc}30`, borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", flexShrink: 0 }}>
                      {report.icon}
                    </div>
                    <div>
                      <div style={{ color: "#F9FAFB", fontSize: "15px", fontWeight: "700", marginBottom: "3px" }}>{report.type}</div>
                      <div style={{ color: "#6B7280", fontSize: "12px" }}>📍 {report.location}</div>
                    </div>
                  </div>
                  <span style={{ color: "#4B5563", fontSize: "18px", lineHeight: 1 }}>{isExpanded ? "▲" : "▼"}</span>
                </div>

                {/* Status + Progress */}
                <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "10px", flexWrap: "wrap" }}>
                  <span style={{ background: sb, color: sc, border: `1px solid ${sc}30`, borderRadius: "8px", padding: "4px 12px", fontSize: "11px", fontFamily: "'DM Mono', monospace", fontWeight: "700", display: "flex", alignItems: "center", gap: "5px" }}>
                    {report.currentStatus !== "Resolved" && <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: sc, display: "inline-block", animation: "pulse-dot 1.5s infinite" }}></span>}
                    {report.currentStatus.toUpperCase()}
                  </span>
                  <span style={{ color: "#4B5563", fontFamily: "'DM Mono', monospace", fontSize: "11px" }}>{report.id}</span>
                  <span style={{ color: "#4B5563", fontSize: "11px" }}>· {report.filed}</span>
                </div>

                {/* Progress Bar */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                    <span style={{ color: "#6B7280", fontSize: "11px" }}>Progress</span>
                    <span style={{ color: "#9CA3AF", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{completedSteps}/{report.timeline.length} steps</span>
                  </div>
                  <div style={{ height: "5px", background: "#0A0F1E", borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${progress}%`, background: report.currentStatus === "Resolved" ? "#22C55E" : "linear-gradient(90deg, #3B82F6, #06B6D4)", borderRadius: "3px", transition: "width 0.6s ease" }}></div>
                  </div>
                </div>
              </div>

              {/* Expanded Timeline */}
              {isExpanded && (
                <div style={{ padding: "0 16px 16px" }}>
                  {/* Timeline */}
                  <div style={{ background: "#111827", borderRadius: "14px", padding: "16px", marginBottom: "14px" }}>
                    <div style={{ color: "#6B7280", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "1.5px", marginBottom: "14px" }}>STATUS TIMELINE</div>
                    {report.timeline.map((step, idx) => {
                      const isLast = idx === report.timeline.length - 1;
                      const stColor = step.done ? statusColors[step.status] || "#22C55E" : "#2D3748";
                      return (
                        <div key={step.status} style={{ display: "flex", gap: "12px", marginBottom: isLast ? 0 : "4px" }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                            <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: step.done ? `${stColor}20` : "#1A2235", border: `2px solid ${step.done ? stColor : "#2D3748"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", color: step.done ? stColor : "#4B5563", fontWeight: "700" }}>
                              {step.done ? "✓" : "○"}
                            </div>
                            {!isLast && <div style={{ width: "2px", height: "28px", background: step.done ? `${stColor}40` : "#1E2D45", margin: "3px 0" }}></div>}
                          </div>
                          <div style={{ paddingBottom: isLast ? 0 : "8px", flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                              <span style={{ color: step.done ? "#F9FAFB" : "#4B5563", fontSize: "13px", fontWeight: "600" }}>{step.status}</span>
                              <span style={{ color: "#4B5563", fontSize: "10px", fontFamily: "'DM Mono', monospace" }}>{step.time}</span>
                            </div>
                            <div style={{ color: "#6B7280", fontSize: "11px", marginTop: "2px" }}>{step.desc}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Deadline */}
                  <div style={{ background: report.currentStatus === "Resolved" ? "#22C55E08" : "#F9731608", border: `1px solid ${report.currentStatus === "Resolved" ? "#22C55E20" : "#F9731620"}`, borderRadius: "10px", padding: "10px 14px", marginBottom: "14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#9CA3AF", fontSize: "12px" }}>Resolution Deadline</span>
                    <span style={{ color: report.currentStatus === "Resolved" ? "#22C55E" : "#F97316", fontSize: "13px", fontWeight: "700", fontFamily: "'DM Mono', monospace" }}>
                      {report.currentStatus === "Resolved" ? "✅ Resolved on time" : `⏰ ${report.deadline}`}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => handleUpvote(report.id)}
                      style={{ flex: 1, background: upvoted[report.id] ? "#3B82F620" : "#111827", color: upvoted[report.id] ? "#3B82F6" : "#9CA3AF", border: `1px solid ${upvoted[report.id] ? "#3B82F640" : "#1E2D45"}`, borderRadius: "10px", padding: "10px", fontSize: "12px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer", transition: "all 0.15s" }}>
                      👍 {report.upvotes + (upvoted[report.id] ? 1 : 0)} Upvotes
                    </button>
                    <button onClick={() => shareToTwitter(report)}
                      style={{ flex: 1, background: "#111827", color: "#9CA3AF", border: "1px solid #1E2D45", borderRadius: "10px", padding: "10px", fontSize: "12px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
                      🐦 Share
                    </button>
                    {report.currentStatus !== "Resolved" && (
                      <button style={{ flex: 1, background: "#EF444410", color: "#EF4444", border: "1px solid #EF444425", borderRadius: "10px", padding: "10px", fontSize: "12px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
                        🚨 Escalate
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Nav */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "#111827", borderTop: "1px solid #1E2D45", padding: "10px 20px", display: "flex", justifyContent: "space-around", zIndex: 100 }}>
        {[
          { icon: "🏠", label: "Home", path: "/" },
          { icon: "🗺️", label: "Map", path: "/map" },
          { icon: "🏆", label: "Ranks", path: "/leaderboard" },
          { icon: "📊", label: "Stats", path: "/analytics" },
        ].map((item) => (
          <div key={item.label} onClick={() => navigate(item.path)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", cursor: "pointer", opacity: 0.5 }}>
            <span style={{ fontSize: "20px" }}>{item.icon}</span>
            <span style={{ color: "#6B7280", fontSize: "10px", fontWeight: "600" }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}