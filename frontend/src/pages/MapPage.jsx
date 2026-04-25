import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const pinColor = (severity, status) => {
  if (status === "Resolved") return "#22C55E";
  if (severity >= 8) return "#EF4444";
  if (severity >= 5) return "#F97316";
  return "#EAB308";
};

const filters = ["All", "Critical", "In Progress", "Resolved"];

export default function MapPage() {
  const navigate = useNavigate();
  const [pins, setPins] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);

  // Fetch real pins from backend
  useEffect(() => {
    axios.get(`${API_URL}/map/heatmap`)
      .then(res => { setPins(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      setUserLocation([latitude, longitude]);
    },
    (err) => {
      console.log("Location error:", err);
      setUserLocation([12.9716, 77.5946]); // fallback
    }
  );
}, []);

  const filteredPins = pins.filter((p) => {
    if (activeFilter === "All") return true;
    if (activeFilter === "Critical") return p.severity >= 8;
    if (activeFilter === "Resolved") return p.status === "Resolved";
    if (activeFilter === "In Progress") return p.status === "In Progress";
    return true;
  });

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        .leaflet-tile { filter: brightness(0.7) saturate(0.8) hue-rotate(200deg); }
        .custom-popup .leaflet-popup-content-wrapper { background: #1A2235; border: 1px solid #1E2D45; border-radius: 12px; color: #F9FAFB; font-family: 'Syne', sans-serif; }
        .custom-popup .leaflet-popup-tip { background: #1A2235; }
        .custom-popup .leaflet-popup-close-button { color: #6B7280 !important; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div onClick={() => navigate("/")} style={{ color: "#6B7280", cursor: "pointer", fontSize: "20px" }}>←</div>
          <div>
            <div style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "16px" }}>🗺️ City Map</div>
            <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>
              {loading ? "Loading..." : `${filteredPins.length} issues visible`}
            </div>
          </div>
        </div>
        <div style={{ background: "#1A2235", border: "1px solid #1E2D45", borderRadius: "10px", padding: "8px 14px", color: "#3B82F6", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
          onClick={() => navigate("/report")}>
          + Report
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "12px 20px", display: "flex", gap: "8px", overflowX: "auto" }}>
        {filters.map((f) => (
          <button key={f} onClick={() => setActiveFilter(f)}
            style={{ background: activeFilter === f ? "#3B82F6" : "#1A2235", color: activeFilter === f ? "white" : "#9CA3AF", border: `1px solid ${activeFilter === f ? "#3B82F6" : "#1E2D45"}`, borderRadius: "20px", padding: "6px 16px", fontSize: "12px", fontWeight: "600", fontFamily: "'Syne', sans-serif", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s" }}>
            {f}
          </button>
        ))}
      </div>

      {/* Map */}
      <div style={{ height: "calc(100vh - 180px)", position: "relative" }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", flexDirection: "column", gap: "16px" }}>
            <div style={{ width: "36px", height: "36px", border: "3px solid #1E2D45", borderTop: "3px solid #3B82F6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }}></div>
            <span style={{ color: "#6B7280", fontSize: "13px" }}>Loading map data...</span>
          </div>
        ) : (
          <MapContainer center={userLocation || [12.9716, 77.5946]} zoom={13} style={{ height: "100%", width: "100%" }} zoomControl={false}>
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            />
            {filteredPins.map((pin) => (
              <CircleMarker
                key={pin.id}
                center={[pin.lat, pin.lng]}
                radius={pin.severity >= 8 ? 12 : pin.severity >= 5 ? 9 : 7}
                pathOptions={{
                  color: pinColor(pin.severity, pin.status),
                  fillColor: pinColor(pin.severity, pin.status),
                  fillOpacity: 0.85,
                  weight: 2,
                }}
                className="custom-popup"
              >
                <Popup className="custom-popup">
                  <div style={{ fontFamily: "'Syne', sans-serif", minWidth: "160px" }}>
                    <div style={{ fontWeight: "700", fontSize: "14px", marginBottom: "4px", color: "#F9FAFB" }}>{pin.issue_type}</div>
                    <div style={{ color: "#9CA3AF", fontSize: "12px", marginBottom: "8px" }}>📍 {pin.address || `${Number(pin.lat).toFixed(4)}° N`}</div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <span style={{ background: "#EF444420", color: "#EF4444", border: "1px solid #EF444430", borderRadius: "6px", padding: "2px 8px", fontSize: "10px", fontFamily: "'DM Mono', monospace" }}>
                        {pin.severity}/10
                      </span>
                      <span style={{ color: "#6B7280", fontSize: "10px", fontFamily: "'DM Mono', monospace" }}>● {pin.status}</span>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        )}

        {/* Legend */}
        {!loading && (
          <div style={{ position: "absolute", bottom: "24px", left: "16px", background: "#111827CC", backdropFilter: "blur(12px)", border: "1px solid #1E2D45", borderRadius: "12px", padding: "12px 16px", zIndex: 500 }}>
            <div style={{ color: "#6B7280", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "1px", marginBottom: "8px" }}>SEVERITY</div>
            {[
              { color: "#EF4444", label: "Critical (8-10)" },
              { color: "#F97316", label: "High (5-7)" },
              { color: "#EAB308", label: "Low (1-4)" },
              { color: "#22C55E", label: "Resolved" },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "5px" }}>
                <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: item.color }}></div>
                <span style={{ color: "#9CA3AF", fontSize: "11px" }}>{item.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Live count overlay */}
        {!loading && (
          <div style={{ position: "absolute", top: "16px", right: "16px", display: "flex", flexDirection: "column", gap: "8px", zIndex: 500 }}>
            {[
              { color: "#EF4444", count: filteredPins.filter(p => p.severity >= 8).length, label: "Critical" },
              { color: "#22C55E", count: filteredPins.filter(p => p.status === "Resolved").length, label: "Resolved" },
            ].map((s) => (
              <div key={s.label} style={{ background: "#111827CC", backdropFilter: "blur(12px)", border: `1px solid ${s.color}30`, borderRadius: "10px", padding: "8px 12px", textAlign: "center" }}>
                <div style={{ color: s.color, fontFamily: "'DM Mono', monospace", fontSize: "18px", fontWeight: "700" }}>{s.count}</div>
                <div style={{ color: "#6B7280", fontSize: "10px" }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}