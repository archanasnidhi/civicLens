import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function ResultPage() {
  const navigate = useNavigate();
  const { state } = useLocation();

  // Real AI result from backend OR fallback mock for demo
  const realResult = state?.result;

  const result = realResult || {
    ticket_id: "CL-DEMO01",
    issue_type: "Pothole",
    severity_score: 8.4,
    danger_score: 8.0,
    ai_confidence: 90.3,
    department: "PWD — Public Works Department",
    status: "Filed",
    deadline: new Date(Date.now() + 48 * 3600000).toISOString(),
    deadline_hours: 48,
    address: "MG Road, Bengaluru",
    photo_url: null,
    severity_label: "CRITICAL",
    nearby_risks: ["High danger zone", "Central Bengaluru — heavy traffic area", "AI confidence verified"],
  };

  const [scoreAnim, setScoreAnim] = useState(0);

  useEffect(() => {
    let v = 0;
    const interval = setInterval(() => {
      v += 0.15;
      if (v >= result.severity_score) { setScoreAnim(result.severity_score); clearInterval(interval); }
      else setScoreAnim(parseFloat(v.toFixed(1)));
    }, 20);
    return () => clearInterval(interval);
  }, [result.severity_score]);

  const sevColor = result.severity_score >= 8 ? "#EF4444" : result.severity_score >= 5 ? "#F97316" : "#22C55E";

  const issueIcon = (type) => {
    const icons = { "Pothole": "🕳️", "Broken Streetlight": "💡", "Open Manhole": "⚠️", "Garbage Dumping": "🗑️", "Waterlogging": "🌊", "Damaged Road": "🛣️", "Damaged Signboard": "🚦", "Broken Footpath": "🚧" };
    return icons[type] || "📍";
  };

  const deadlineDisplay = () => {
    if (result.deadline_hours === 48) return "48 hours";
    if (result.deadline_hours === 168) return "7 days";
    return "30 days";
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif", paddingBottom: "40px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pop { 0%{transform:scale(0.5);opacity:0;} 60%{transform:scale(1.1);} 100%{transform:scale(1);opacity:1;} }
        .fade-up { animation: fadeUp 0.5s ease forwards; opacity: 0; }
        .pop-in { animation: pop 0.5s ease forwards; }
        .track-btn:hover { transform: translateY(-2px); }
        .track-btn { transition: all 0.2s; }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px" }}>
        <div onClick={() => navigate("/")} style={{ color: "#6B7280", cursor: "pointer", fontSize: "20px" }}>🏠</div>
        <div style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "16px" }}>
          {realResult ? "✅ Report Filed — Real AI Result" : "✅ Report Filed"}
        </div>
      </div>

      <div style={{ padding: "24px 20px" }}>

        {/* Success Header */}
        <div className="pop-in" style={{ background: "#22C55E10", border: "1px solid #22C55E30", borderRadius: "20px", padding: "20px", textAlign: "center", marginBottom: "20px" }}>
          <div style={{ fontSize: "48px", marginBottom: "8px" }}>✅</div>
          <div style={{ color: "#22C55E", fontSize: "20px", fontWeight: "800", letterSpacing: "-0.5px" }}>Report Filed!</div>
          <div style={{ color: "#6B7280", fontSize: "13px", marginTop: "4px", fontFamily: "'DM Mono', monospace" }}>
            Ticket {result.ticket_id}
            {realResult && <span style={{ color: "#3B82F6", marginLeft: "8px" }}>● LIVE</span>}
          </div>
        </div>

        {/* Photo thumbnail if available */}
        {result.photo_url && (
          <div className="fade-up" style={{ marginBottom: "16px", borderRadius: "16px", overflow: "hidden", height: "160px" }}>
            <img src={result.photo_url} alt="Report" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}

        {/* AI Detection Card */}
        <div className="fade-up" style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "20px", padding: "20px", marginBottom: "16px" }}>
          <div style={{ color: "#6B7280", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "1.5px", marginBottom: "12px" }}>
            🧠 AI DETECTION {realResult ? "(LIVE)" : "(DEMO)"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px" }}>
            <div style={{ width: "56px", height: "56px", background: `${sevColor}15`, border: `1px solid ${sevColor}30`, borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px" }}>
              {issueIcon(result.issue_type)}
            </div>
            <div>
              <div style={{ color: "#F9FAFB", fontSize: "22px", fontWeight: "800", letterSpacing: "-0.5px" }}>{result.issue_type}</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                <span style={{ background: `${sevColor}15`, color: sevColor, border: `1px solid ${sevColor}30`, borderRadius: "6px", padding: "2px 10px", fontSize: "11px", fontFamily: "'DM Mono', monospace", fontWeight: "700" }}>
                  {result.severity_label}
                </span>
                <span style={{ color: "#6B7280", fontSize: "12px", fontFamily: "'DM Mono', monospace" }}>
                  {result.ai_confidence}% confidence
                </span>
              </div>
            </div>
          </div>

          {/* Severity Bar */}
          <div style={{ marginBottom: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
              <span style={{ color: "#9CA3AF", fontSize: "12px" }}>Danger Score</span>
              <span style={{ color: sevColor, fontFamily: "'DM Mono', monospace", fontSize: "18px", fontWeight: "700" }}>
                {scoreAnim} <span style={{ fontSize: "12px", color: "#6B7280" }}>/ 10</span>
              </span>
            </div>
            <div style={{ height: "10px", background: "#0A0F1E", borderRadius: "5px", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(scoreAnim / 10) * 100}%`, background: `linear-gradient(90deg, ${sevColor}99, ${sevColor})`, borderRadius: "5px", transition: "width 0.05s linear", boxShadow: `0 0 10px ${sevColor}50` }}></div>
            </div>
          </div>

          {/* Risk Factors */}
          {result.nearby_risks?.length > 0 && (
            <div style={{ background: "#EF444408", border: "1px solid #EF444420", borderRadius: "12px", padding: "12px 14px" }}>
              <div style={{ color: "#EF4444", fontSize: "11px", fontFamily: "'DM Mono', monospace", marginBottom: "8px" }}>⚠️ RISK FACTORS</div>
              {result.nearby_risks.map((r, i) => (
                <div key={i} style={{ color: "#9CA3AF", fontSize: "12px", marginBottom: "4px", display: "flex", gap: "6px" }}>
                  <span style={{ color: "#EF4444" }}>•</span>{r}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Routing Info */}
        <div className="fade-up" style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "16px", padding: "16px 20px", marginBottom: "16px", animationDelay: "0.1s" }}>
          <div style={{ color: "#6B7280", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "1.5px", marginBottom: "12px" }}>AUTO-ROUTED TO</div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
            <div style={{ width: "42px", height: "42px", background: "#3B82F615", border: "1px solid #3B82F630", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>🏗️</div>
            <div>
              <div style={{ color: "#F9FAFB", fontSize: "15px", fontWeight: "700" }}>{result.department}</div>
              <div style={{ color: "#22C55E", fontSize: "12px", fontFamily: "'DM Mono', monospace" }}>Auto-routed by AI ✓</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ flex: 1, background: "#111827", border: "1px solid #1E2D45", borderRadius: "10px", padding: "10px 12px" }}>
              <div style={{ color: "#4B5563", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "3px" }}>DEADLINE</div>
              <div style={{ color: "#F97316", fontSize: "13px", fontWeight: "700" }}>⏰ {deadlineDisplay()}</div>
            </div>
            <div style={{ flex: 1, background: "#111827", border: "1px solid #1E2D45", borderRadius: "10px", padding: "10px 12px" }}>
              <div style={{ color: "#4B5563", fontSize: "10px", fontFamily: "'DM Mono', monospace", marginBottom: "3px" }}>LOCATION</div>
              <div style={{ color: "#F9FAFB", fontSize: "11px", fontWeight: "600", lineHeight: "1.4" }}>📍 {result.address}</div>
            </div>
          </div>
        </div>

        {/* WhatsApp Confirmation */}
        <div className="fade-up" style={{ background: "#22C55E08", border: "1px solid #22C55E20", borderRadius: "14px", padding: "14px 16px", marginBottom: "20px", display: "flex", gap: "10px", alignItems: "center", animationDelay: "0.15s" }}>
          <span style={{ fontSize: "22px" }}>💬</span>
          <div>
            <div style={{ color: "#22C55E", fontSize: "13px", fontWeight: "600", marginBottom: "2px" }}>Municipality Notified</div>
            <div style={{ color: "#6B7280", fontSize: "12px" }}>Department has received this report and will act within the deadline.</div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="fade-up" style={{ display: "flex", flexDirection: "column", gap: "10px", animationDelay: "0.2s" }}>
          <button className="track-btn" onClick={() => navigate("/tracking")}
            style={{ width: "100%", background: "linear-gradient(135deg, #3B82F6, #2563EB)", color: "white", border: "none", borderRadius: "14px", padding: "16px", fontSize: "15px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: "pointer", boxShadow: "0 0 24px #3B82F625", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
            📍 Track Your Report
          </button>
          <button onClick={() => navigate("/report")}
            style={{ width: "100%", background: "transparent", color: "#9CA3AF", border: "1px solid #1E2D45", borderRadius: "14px", padding: "14px", fontSize: "14px", fontWeight: "600", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
            + Report Another Issue
          </button>
          <button onClick={() => navigate("/")}
            style={{ width: "100%", background: "transparent", color: "#6B7280", border: "none", padding: "10px", fontSize: "13px", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}