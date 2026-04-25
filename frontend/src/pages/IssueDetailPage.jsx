import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const issueData = {
  id: "CL-1042",
  type: "Pothole",
  icon: "🕳️",
  location: "MG Road, near HDFC Bank, Bengaluru",
  lat: 12.9716,
  lng: 77.5946,
  severity: 9,
  severityLabel: "CRITICAL",
  status: "In Progress",
  department: "PWD — Public Works Department",
  departmentIcon: "🏗️",
  filed: "Today, 2:14 PM",
  deadline: "Tomorrow, 6:00 PM",
  upvotes: 34,
  clusterCount: 3,
  pressure: 88,
  aiConfidence: 94,
  nearbyRisks: ["School 200m away", "High traffic zone", "Rain forecast in 2 days"],
  timeline: [
    { status: "Filed", time: "Today 2:14 PM", done: true, desc: "Report submitted and AI analyzed. Classified as Pothole with 94% confidence." },
    { status: "Acknowledged", time: "Today 2:47 PM", done: true, desc: "PWD Department received the ticket and assigned to Zone 3 team." },
    { status: "In Progress", time: "Today 4:20 PM", done: true, desc: "Repair crew dispatched. ETA at location: 30 mins." },
    { status: "Resolved", time: "Pending", done: false, desc: "Awaiting resolution and photo verification." },
  ],
  comments: [
    { user: "Citizen #4821", time: "2 hrs ago", text: "This pothole is massive, I almost fell off my scooter. Please fix ASAP.", upvoted: true },
    { user: "Citizen #2093", time: "1 hr ago", text: "There are 3 more potholes 100m ahead of this one. Same stretch.", upvoted: false },
    { user: "Citizen #7741", time: "45 mins ago", text: "Repair crew arrived and started work! Looking good 💪", upvoted: true },
  ],
};

const statusColors = { "Filed": "#6B7280", "Acknowledged": "#3B82F6", "In Progress": "#F97316", "Resolved": "#22C55E", "Escalated": "#EF4444" };

export default function IssueDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const issue = issueData;

  const [upvoted, setUpvoted] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(issue.upvotes);
  const [activeTab, setActiveTab] = useState("details");
  const [likedComments, setLikedComments] = useState({});

  const sc = statusColors[issue.status] || "#6B7280";

  const handleUpvote = () => {
    setUpvoted(!upvoted);
    setUpvoteCount(prev => upvoted ? prev - 1 : prev + 1);
  };

  const shareToTwitter = () => {
    const text = `🚨 UNRESOLVED: ${issue.type} at ${issue.location} — Severity ${issue.severity}/10. Deadline: ${issue.deadline}. @BBMP_Official @BBMP_Helpline #CivicLens #Bengaluru`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif", paddingBottom: "40px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.4s ease forwards; opacity: 0; }
        @keyframes pulse-dot { 0%,100%{transform:scale(1);} 50%{transform:scale(1.3);} }
        .tab-btn:hover { background: #1F2D45 !important; }
        .action-btn:hover { opacity: 0.85; transform: translateY(-1px); }
        .action-btn { transition: all 0.15s; }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div onClick={() => navigate(-1)} style={{ color: "#6B7280", cursor: "pointer", fontSize: "20px" }}>←</div>
          <div>
            <div style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "16px" }}>Issue Details</div>
            <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{issue.id}</div>
          </div>
        </div>
        <button onClick={shareToTwitter}
          style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "10px", padding: "8px 14px", color: "#9CA3AF", fontSize: "12px", fontWeight: "600", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
          🐦 Share
        </button>
      </div>

      {/* Hero Section */}
      <div className="fade-up" style={{ background: "linear-gradient(180deg, #111827 0%, #0A0F1E 100%)", padding: "20px 20px 0" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", marginBottom: "16px" }}>
          <div style={{ width: "60px", height: "60px", background: "#EF444415", border: "1px solid #EF444430", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px", flexShrink: 0 }}>
            {issue.icon}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ color: "#F9FAFB", fontSize: "24px", fontWeight: "800", letterSpacing: "-0.5px", marginBottom: "6px" }}>{issue.type}</h1>
            <div style={{ color: "#6B7280", fontSize: "13px", marginBottom: "10px" }}>📍 {issue.location}</div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <span style={{ background: `${sc}15`, color: sc, border: `1px solid ${sc}30`, borderRadius: "8px", padding: "4px 12px", fontSize: "11px", fontFamily: "'DM Mono', monospace", fontWeight: "700", display: "flex", alignItems: "center", gap: "5px" }}>
                <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: sc, display: "inline-block", animation: issue.status !== "Resolved" ? "pulse-dot 1.5s infinite" : "none" }}></span>
                {issue.status.toUpperCase()}
              </span>
              <span style={{ background: "#EF444415", color: "#EF4444", border: "1px solid #EF444430", borderRadius: "8px", padding: "4px 12px", fontSize: "11px", fontFamily: "'DM Mono', monospace", fontWeight: "700" }}>
                {issue.severityLabel} {issue.severity}/10
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px", marginBottom: "20px" }}>
          {[
            { label: "UPVOTES", value: upvoteCount, icon: "👍", color: "#3B82F6" },
            { label: "CLUSTER", value: `${issue.clusterCount} reports`, icon: "🔗", color: "#F97316" },
            { label: "PRESSURE", value: `${issue.pressure}/100`, icon: "⚡", color: "#EF4444" },
          ].map((s) => (
            <div key={s.label} style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "12px", padding: "12px 10px", textAlign: "center" }}>
              <div style={{ fontSize: "18px", marginBottom: "4px" }}>{s.icon}</div>
              <div style={{ color: s.color, fontFamily: "'DM Mono', monospace", fontSize: "14px", fontWeight: "700" }}>{s.value}</div>
              <div style={{ color: "#4B5563", fontSize: "9px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.5px" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", borderBottom: "1px solid #1E2D45" }}>
          {["details", "timeline", "comments"].map((tab) => (
            <button key={tab} className="tab-btn" onClick={() => setActiveTab(tab)}
              style={{ background: "transparent", border: "none", borderBottom: `2px solid ${activeTab === tab ? "#3B82F6" : "transparent"}`, color: activeTab === tab ? "#3B82F6" : "#6B7280", padding: "10px 16px", fontSize: "13px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer", textTransform: "capitalize", transition: "all 0.15s" }}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px" }}>

        {/* DETAILS TAB */}
        {activeTab === "details" && (
          <div className="fade-up">
            {/* AI Info */}
            <div style={{ background: "#1A2235", border: "1px solid #3B82F625", borderRadius: "14px", padding: "16px", marginBottom: "14px" }}>
              <div style={{ color: "#6B7280", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "1.5px", marginBottom: "12px" }}>🧠 AI ANALYSIS</div>
              <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
                <div style={{ flex: 1, background: "#111827", borderRadius: "10px", padding: "10px 12px" }}>
                  <div style={{ color: "#4B5563", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "3px" }}>CLASSIFIED AS</div>
                  <div style={{ color: "#F9FAFB", fontSize: "14px", fontWeight: "700" }}>{issue.type}</div>
                  <div style={{ color: "#3B82F6", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{issue.aiConfidence}% confidence</div>
                </div>
                <div style={{ flex: 1, background: "#111827", borderRadius: "10px", padding: "10px 12px" }}>
                  <div style={{ color: "#4B5563", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "3px" }}>ROUTED TO</div>
                  <div style={{ color: "#F9FAFB", fontSize: "13px", fontWeight: "700" }}>{issue.departmentIcon} {issue.department.split("—")[0]}</div>
                  <div style={{ color: "#22C55E", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>Auto-routed ✓</div>
                </div>
              </div>
              <div style={{ background: "#EF444408", border: "1px solid #EF444420", borderRadius: "10px", padding: "12px" }}>
                <div style={{ color: "#EF4444", fontSize: "11px", fontFamily: "'DM Mono', monospace", marginBottom: "8px" }}>⚠️ RISK FACTORS</div>
                {issue.nearbyRisks.map((r) => (
                  <div key={r} style={{ color: "#9CA3AF", fontSize: "12px", marginBottom: "4px", display: "flex", gap: "6px" }}>
                    <span style={{ color: "#EF4444" }}>•</span>{r}
                  </div>
                ))}
              </div>
            </div>

            {/* Deadline */}
            <div style={{ background: "#F9731608", border: "1px solid #F9731625", borderRadius: "14px", padding: "16px", marginBottom: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ color: "#6B7280", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "1px", marginBottom: "4px" }}>RESOLUTION DEADLINE</div>
                  <div style={{ color: "#F97316", fontSize: "16px", fontWeight: "700" }}>⏰ {issue.deadline}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: "#6B7280", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "4px" }}>FILED ON</div>
                  <div style={{ color: "#9CA3AF", fontSize: "13px" }}>{issue.filed}</div>
                </div>
              </div>
            </div>

            {/* Map Preview (static placeholder) */}
            <div style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "14px", overflow: "hidden", marginBottom: "14px", height: "160px", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "8px", cursor: "pointer" }}
              onClick={() => navigate("/map")}>
              <div style={{ fontSize: "32px" }}>🗺️</div>
              <div style={{ color: "#9CA3AF", fontSize: "13px", fontWeight: "600" }}>View on City Map</div>
              <div style={{ color: "#6B7280", fontSize: "11px" }}>{issue.lat}° N, {issue.lng}° E</div>
              <div style={{ color: "#3B82F6", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>Tap to open →</div>
            </div>
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === "timeline" && (
          <div className="fade-up">
            <div style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "16px", padding: "20px" }}>
              {issue.timeline.map((step, idx) => {
                const isLast = idx === issue.timeline.length - 1;
                const stColor = step.done ? statusColors[step.status] || "#22C55E" : "#2D3748";
                return (
                  <div key={step.status} style={{ display: "flex", gap: "14px", marginBottom: isLast ? 0 : "8px" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                      <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: step.done ? `${stColor}20` : "#0A0F1E", border: `2px solid ${step.done ? stColor : "#2D3748"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: step.done ? stColor : "#4B5563", fontWeight: "700" }}>
                        {step.done ? "✓" : "○"}
                      </div>
                      {!isLast && <div style={{ width: "2px", height: "36px", background: step.done ? `${stColor}40` : "#1E2D45", margin: "4px 0" }}></div>}
                    </div>
                    <div style={{ paddingBottom: isLast ? 0 : "12px", flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "4px" }}>
                        <span style={{ color: step.done ? "#F9FAFB" : "#4B5563", fontSize: "14px", fontWeight: "700" }}>{step.status}</span>
                        <span style={{ color: "#4B5563", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{step.time}</span>
                      </div>
                      <div style={{ color: "#6B7280", fontSize: "12px", lineHeight: "1.5" }}>{step.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* COMMENTS TAB */}
        {activeTab === "comments" && (
          <div className="fade-up">
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {issue.comments.map((comment, i) => (
                <div key={i} style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "14px", padding: "14px 16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ color: "#3B82F6", fontSize: "12px", fontWeight: "700", fontFamily: "'DM Mono', monospace" }}>{comment.user}</span>
                    <span style={{ color: "#4B5563", fontSize: "11px" }}>{comment.time}</span>
                  </div>
                  <p style={{ color: "#D1D5DB", fontSize: "13px", lineHeight: "1.5", marginBottom: "10px" }}>{comment.text}</p>
                  <button
                    onClick={() => setLikedComments(prev => ({ ...prev, [i]: !prev[i] }))}
                    style={{ background: likedComments[i] ? "#3B82F615" : "transparent", border: `1px solid ${likedComments[i] ? "#3B82F640" : "#1E2D45"}`, borderRadius: "8px", padding: "5px 12px", color: likedComments[i] ? "#3B82F6" : "#6B7280", fontSize: "11px", fontWeight: "600", fontFamily: "'Syne', sans-serif", cursor: "pointer", transition: "all 0.15s" }}>
                    👍 {comment.upvoted || likedComments[i] ? "Helpful" : "Mark helpful"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "10px" }}>
          <button className="action-btn" onClick={handleUpvote}
            style={{ width: "100%", background: upvoted ? "linear-gradient(135deg, #3B82F6, #2563EB)" : "#1A2235", color: upvoted ? "white" : "#9CA3AF", border: `1px solid ${upvoted ? "#3B82F6" : "#1E2D45"}`, borderRadius: "14px", padding: "15px", fontSize: "15px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer", boxShadow: upvoted ? "0 0 24px #3B82F625" : "none" }}>
            👍 {upvoted ? "Upvoted!" : "Upvote"} · {upvoteCount} citizens agree
          </button>
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="action-btn" onClick={shareToTwitter}
              style={{ flex: 1, background: "#111827", color: "#9CA3AF", border: "1px solid #1E2D45", borderRadius: "12px", padding: "13px", fontSize: "13px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
              🐦 Shame on Twitter
            </button>
            <button className="action-btn"
              style={{ flex: 1, background: "#EF444410", color: "#EF4444", border: "1px solid #EF444425", borderRadius: "12px", padding: "13px", fontSize: "13px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
              🚨 Escalate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}