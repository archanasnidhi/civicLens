import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

export default function LeaderboardPage() {
  const navigate = useNavigate();
  const [municipalities, setMunicipalities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_URL}/leaderboard/municipalities`)
      .then(res => { setMunicipalities(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const shameList = [...municipalities].sort((a, b) => b.rank - a.rank).slice(0, 3);
  const topList = municipalities.filter(m => m.rank <= 3);

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif", paddingBottom: "80px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.4s ease forwards; opacity: 0; }
        @keyframes shame-pulse { 0%,100%{border-color:#EF444430;} 50%{border-color:#EF444470;} }
        .shame-card { animation: shame-pulse 2s infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px", position: "sticky", top: 0, zIndex: 100 }}>
        <div onClick={() => navigate("/")} style={{ color: "#6B7280", cursor: "pointer", fontSize: "20px" }}>←</div>
        <div>
          <div style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "16px" }}>🏆 Municipal Rankings</div>
          <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>Live · Bengaluru</div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}>
          <div style={{ width: "36px", height: "36px", border: "3px solid #1E2D45", borderTop: "3px solid #3B82F6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }}></div>
        </div>
      ) : (
        <div style={{ padding: "20px" }}>

          {/* Hall of Shame */}
          <div className="shame-card fade-up" style={{ background: "#EF444408", border: "1px solid #EF444430", borderRadius: "16px", padding: "16px 20px", marginBottom: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <span style={{ fontSize: "22px" }}>🔴</span>
              <div>
                <div style={{ color: "#EF4444", fontWeight: "800", fontSize: "15px" }}>HALL OF SHAME</div>
                <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>Worst responders this month</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {shameList.map((m) => (
                <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#EF444410", border: "1px solid #EF444425", borderRadius: "10px", padding: "10px 14px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ color: "#EF4444", fontFamily: "'DM Mono', monospace", fontSize: "13px", fontWeight: "700" }}>#{m.rank}</span>
                    <div>
                      <div style={{ color: "#F9FAFB", fontSize: "13px", fontWeight: "600" }}>{m.name}</div>
                      <div style={{ color: "#6B7280", fontSize: "11px" }}>Avg: {m.avg_resolution_days} days</div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: "#EF4444", fontFamily: "'DM Mono', monospace", fontSize: "16px", fontWeight: "700" }}>{m.score}</div>
                    <div style={{ color: "#6B7280", fontSize: "10px" }}>score</div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => {
              const names = shameList.map(m => m.name).join(", ");
              const tweet = `These municipalities are ranked LAST in Bengaluru for civic issue resolution: ${names}. Avg wait: ${shameList[0]?.avg_resolution_days} days. #CivicLens #Accountability`;
              window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`, '_blank');
            }}
              style={{ width: "100%", marginTop: "12px", background: "transparent", border: "1px solid #EF444440", borderRadius: "10px", padding: "10px", color: "#EF4444", fontSize: "13px", fontWeight: "600", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
              🐦 Share & Shame on Twitter
            </button>
          </div>

          {/* Top 3 Performers */}
          <div className="fade-up" style={{ marginBottom: "24px", animationDelay: "0.1s" }}>
            <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace", letterSpacing: "1.5px", marginBottom: "12px" }}>TOP PERFORMERS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {topList.map((m, i) => {
                const medals = ["🥇", "🥈", "🥉"];
                return (
                  <div key={m.id} style={{ background: "#1A2235", border: "1px solid #22C55E25", borderRadius: "14px", padding: "14px 16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span style={{ fontSize: "20px" }}>{medals[i]}</span>
                        <div>
                          <div style={{ color: "#F9FAFB", fontSize: "14px", fontWeight: "700" }}>{m.name}</div>
                          <div style={{ color: "#6B7280", fontSize: "11px" }}>Avg: {m.avg_resolution_days} days</div>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ color: "#22C55E", fontFamily: "'DM Mono', monospace", fontSize: "20px", fontWeight: "700" }}>{m.score}</div>
                        <div style={{ color: "#6B7280", fontSize: "10px" }}>/ 100</div>
                      </div>
                    </div>
                    <div style={{ height: "6px", background: "#0A0F1E", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${m.resolution_rate}%`, background: "linear-gradient(90deg, #22C55E, #06B6D4)", borderRadius: "3px" }}></div>
                    </div>
                    <div style={{ color: "#6B7280", fontSize: "11px", marginTop: "4px", fontFamily: "'DM Mono', monospace" }}>
                      {m.resolution_rate}% resolved · {m.resolved_count}/{m.total_reports} issues
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Rankings Table */}
          <div className="fade-up" style={{ animationDelay: "0.2s" }}>
            <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace", letterSpacing: "1.5px", marginBottom: "12px" }}>FULL RANKINGS</div>
            <div style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "14px", overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "40px 1fr 60px 60px", gap: "8px", padding: "12px 16px", borderBottom: "1px solid #1E2D45" }}>
                {["#", "Municipality", "Avg", "Score"].map(h => (
                  <div key={h} style={{ color: "#4B5563", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "1px" }}>{h}</div>
                ))}
              </div>
              {municipalities.map((m, i) => {
                const isShame = m.rank >= municipalities.length - 2;
                const isTop = m.rank <= 3;
                const rankColor = isTop ? "#22C55E" : isShame ? "#EF4444" : "#6B7280";
                return (
                  <div key={m.id} style={{ display: "grid", gridTemplateColumns: "40px 1fr 60px 60px", gap: "8px", padding: "12px 16px", borderBottom: i < municipalities.length - 1 ? "1px solid #1E2D4530" : "none", background: isShame ? "#EF444405" : "transparent" }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <span style={{ color: rankColor, fontFamily: "'DM Mono', monospace", fontSize: "13px", fontWeight: "700" }}>#{m.rank}</span>
                    </div>
                    <div>
                      <div style={{ color: "#F9FAFB", fontSize: "13px", fontWeight: "600" }}>{m.name}</div>
                      <div style={{ color: "#6B7280", fontSize: "11px" }}>{m.resolution_rate}% resolved</div>
                    </div>
                    <div style={{ color: isShame ? "#EF4444" : "#9CA3AF", fontFamily: "'DM Mono', monospace", fontSize: "13px", display: "flex", alignItems: "center" }}>{m.avg_resolution_days}d</div>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <span style={{ color: isTop ? "#22C55E" : isShame ? "#EF4444" : "#9CA3AF", fontFamily: "'DM Mono', monospace", fontSize: "14px", fontWeight: "700" }}>{m.score}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
          <div key={item.label} onClick={() => navigate(item.path)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px", cursor: "pointer", opacity: item.path === "/leaderboard" ? 1 : 0.5 }}>
            <span style={{ fontSize: "20px" }}>{item.icon}</span>
            <span style={{ color: item.path === "/leaderboard" ? "#3B82F6" : "#6B7280", fontSize: "10px", fontWeight: "600" }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}