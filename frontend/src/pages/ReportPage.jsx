import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

function dataURLtoFile(dataurl, filename) {
  const arr = dataurl.split(",");
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return new File([u8arr], filename, { type: mime });
}

export default function ReportPage() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [gpsStatus, setGpsStatus] = useState("locating"); // locating | found | error
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState("Locating...");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  // Start GPS
  useEffect(() => {
    if (!navigator.geolocation) { setGpsStatus("error"); setAddress("GPS not supported"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus("found");
        setAddress(`${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`);
      },
      () => { setGpsStatus("error"); setAddress("Could not get location"); },
      { timeout: 8000 }
    );
  }, []);

  // Start Camera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (videoRef.current) {
  videoRef.current.srcObject = stream;

  videoRef.current.onloadedmetadata = () => {
    videoRef.current.muted = true; // important
    videoRef.current.play().catch(e => console.log("PLAY ERROR:", e));
  };
}
      setCameraActive(true);
    } catch (e) {
      setCameraError(true);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg");
    setCapturedPhoto(dataUrl);
    stopCamera();
  };

  const retake = () => { setCapturedPhoto(null); startCamera(); };

  // ✅ ONLY THIS FUNCTION CHANGED
  const handleSubmit = async () => {
    if (!capturedPhoto) return;
    setSubmitting(true);
    try {
      const file = dataURLtoFile(capturedPhoto, "report.jpg");
      const formData = new FormData();
      formData.append("photo", file);
      formData.append("gps_latitude", location?.lat || 12.9716);
      formData.append("gps_longitude", location?.lng || 77.5946);
      formData.append("description", description);

      const res = await axios.post(`${API_URL}/reports/create`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      navigate("/result", { state: { result: res.data.report } });
    } catch (err) {
      console.log("Submit error:", err);
      navigate("/result");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1E", fontFamily: "'Syne', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes gps-pulse { 0%,100%{opacity:1;} 50%{opacity:0.4;} }
        @keyframes scan { 0%{top:0;} 50%{top:calc(100% - 3px);} 100%{top:0;} }
        .fade-up { animation: fadeUp 0.4s ease forwards; opacity: 0; }
        textarea { outline: none; resize: none; }
        textarea:focus { border-color: #3B82F6 !important; }
        .capture-btn:hover { transform: scale(1.05); }
        .capture-btn { transition: transform 0.15s; }
        .submit-btn:hover { transform: translateY(-2px); box-shadow: 0 0 40px #3B82F650 !important; }
        .submit-btn { transition: all 0.2s; }
      `}</style>

      {/* Navbar */}
      <div style={{ background: "#111827", borderBottom: "1px solid #1E2D45", padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px", position: "sticky", top: 0, zIndex: 100 }}>
        <div onClick={() => navigate("/")} style={{ color: "#6B7280", cursor: "pointer", fontSize: "20px" }}>←</div>
        <div>
          <div style={{ color: "#F9FAFB", fontWeight: "700", fontSize: "16px" }}>📸 Report an Issue</div>
          <div style={{ color: "#6B7280", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>Take a photo of the problem</div>
        </div>
      </div>

      <div style={{ padding: "20px" }}>

        {/* Camera / Photo Section */}
        <div className="fade-up" style={{ marginBottom: "20px" }}>
          {!capturedPhoto && !cameraActive && !cameraError && (
            <div
              onClick={startCamera}
              style={{ width: "100%", height: "260px", background: "#111827", border: "2px dashed #1E2D45", borderRadius: "20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: "12px", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#3B82F6"; e.currentTarget.style.background = "#1A2235"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#1E2D45"; e.currentTarget.style.background = "#111827"; }}
            >
              <div style={{ width: "64px", height: "64px", background: "#3B82F615", border: "1px solid #3B82F630", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px" }}>📷</div>
              <div style={{ textAlign: "center" }}>
                <div style={{ color: "#F9FAFB", fontSize: "16px", fontWeight: "700", marginBottom: "4px" }}>Tap to Open Camera</div>
                <div style={{ color: "#6B7280", fontSize: "12px" }}>Point at the civic issue</div>
              </div>
            </div>
          )}

          {cameraError && (
            <div style={{ width: "100%", height: "260px", background: "#EF444408", border: "2px dashed #EF444430", borderRadius: "20px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px" }}>
              <span style={{ fontSize: "36px" }}>📵</span>
              <div style={{ textAlign: "center" }}>
                <div style={{ color: "#EF4444", fontSize: "15px", fontWeight: "700", marginBottom: "4px" }}>Camera Access Denied</div>
                <div style={{ color: "#6B7280", fontSize: "12px" }}>Please allow camera access in your browser settings</div>
              </div>
            </div>
          )}

          {cameraActive && !capturedPhoto && (
            <div style={{ position: "relative", borderRadius: "20px", overflow: "hidden" }}>
              <video ref={videoRef} style={{ width: "100%", height: "300px", objectFit: "cover", display: "block", background: "#000" }} playsInline autoPlay muted />
              {/* Scan line effect */}
              <div style={{ position: "absolute", left: 0, right: 0, height: "3px", background: "linear-gradient(90deg, transparent, #3B82F6, transparent)", animation: "scan 2s linear infinite", opacity: 0.7 }}></div>
              {/* Corner brackets */}
              {[["top:12px;left:12px", "border-top:2px solid #3B82F6;border-left:2px solid #3B82F6"],
                ["top:12px;right:12px", "border-top:2px solid #3B82F6;border-right:2px solid #3B82F6"],
                ["bottom:80px;left:12px", "border-bottom:2px solid #3B82F6;border-left:2px solid #3B82F6"],
                ["bottom:80px;right:12px", "border-bottom:2px solid #3B82F6;border-right:2px solid #3B82F6"]
              ].map(([pos, border], i) => (
                <div key={i} style={{ position: "absolute", width: "20px", height: "20px", ...Object.fromEntries(pos.split(";").map(s => s.split(":").map(v => v.trim())).filter(a => a[0])), borderRadius: "3px", ...Object.fromEntries(border.split(";").map(s => { const [k, ...v] = s.split(":"); return [k.trim().replace(/-([a-z])/g, (_, l) => l.toUpperCase()), v.join(":").trim()]; }).filter(a => a[0])) }}></div>
              ))}
              {/* Capture button */}
              <div style={{ position: "absolute", bottom: "16px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "16px", alignItems: "center" }}>
                <button onClick={stopCamera} style={{ background: "#EF444425", border: "1px solid #EF444440", borderRadius: "50%", width: "44px", height: "44px", color: "#EF4444", fontSize: "18px", cursor: "pointer" }}>✕</button>
                <button className="capture-btn" onClick={capturePhoto} style={{ width: "64px", height: "64px", background: "white", border: "4px solid #3B82F6", borderRadius: "50%", cursor: "pointer", boxShadow: "0 0 20px #3B82F650" }}>
                  <div style={{ width: "100%", height: "100%", background: "white", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px" }}>📸</div>
                </button>
                <div style={{ width: "44px" }}></div>
              </div>
            </div>
          )}

          {capturedPhoto && (
            <div style={{ position: "relative", borderRadius: "20px", overflow: "hidden" }}>
              <img src={capturedPhoto} alt="Captured" style={{ width: "100%", height: "280px", objectFit: "cover", display: "block" }} />
              <div style={{ position: "absolute", top: "12px", right: "12px" }}>
                <button onClick={retake} style={{ background: "#111827CC", backdropFilter: "blur(8px)", border: "1px solid #1E2D45", borderRadius: "10px", padding: "8px 14px", color: "#F9FAFB", fontSize: "12px", fontWeight: "600", fontFamily: "'Syne', sans-serif", cursor: "pointer" }}>
                  🔄 Retake
                </button>
              </div>
              <div style={{ position: "absolute", bottom: "12px", left: "12px", background: "#22C55E20", border: "1px solid #22C55E40", borderRadius: "10px", padding: "6px 12px" }}>
                <span style={{ color: "#22C55E", fontSize: "12px", fontWeight: "600" }}>✓ Photo captured</span>
              </div>
            </div>
          )}

          <canvas ref={canvasRef} style={{ display: "none" }} />
        </div>

        {/* GPS Status */}
        <div className="fade-up" style={{ background: "#1A2235", border: `1px solid ${gpsStatus === "found" ? "#22C55E30" : gpsStatus === "error" ? "#EF444430" : "#3B82F630"}`, borderRadius: "14px", padding: "14px 16px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "12px", animationDelay: "0.1s" }}>
          <div style={{ width: "36px", height: "36px", background: gpsStatus === "found" ? "#22C55E15" : gpsStatus === "error" ? "#EF444415" : "#3B82F615", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>
            {gpsStatus === "found" ? "📍" : gpsStatus === "error" ? "❌" : "🛰️"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: gpsStatus === "found" ? "#22C55E" : gpsStatus === "error" ? "#EF4444" : "#3B82F6", fontSize: "12px", fontFamily: "'DM Mono', monospace", fontWeight: "600", marginBottom: "2px", display: "flex", alignItems: "center", gap: "6px" }}>
              {gpsStatus === "locating" && <span style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#3B82F6", animation: "gps-pulse 1s infinite" }}></span>}
              {gpsStatus === "found" ? "GPS LOCKED" : gpsStatus === "error" ? "GPS FAILED" : "LOCATING..."}
            </div>
            <div style={{ color: "#9CA3AF", fontSize: "12px" }}>{address}</div>
          </div>
        </div>

        {/* Description */}
        <div className="fade-up" style={{ marginBottom: "24px", animationDelay: "0.15s" }}>
          <label style={{ color: "#9CA3AF", fontSize: "11px", fontFamily: "'DM Mono', monospace", letterSpacing: "1px", display: "block", marginBottom: "8px" }}>DESCRIPTION (OPTIONAL)</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Add more details about the issue... e.g. 'Large pothole near traffic signal, very dangerous at night'"
            rows={3}
            style={{ width: "100%", background: "#111827", border: "1px solid #1E2D45", borderRadius: "14px", padding: "14px 16px", color: "#F9FAFB", fontSize: "14px", fontFamily: "'Syne', sans-serif", lineHeight: "1.5", transition: "border-color 0.2s" }}
          />
          <div style={{ color: "#4B5563", fontSize: "11px", marginTop: "4px", textAlign: "right", fontFamily: "'DM Mono', monospace" }}>{description.length}/200</div>
        </div>

        {/* Submit Button */}
        <button
          className="submit-btn fade-up"
          onClick={handleSubmit}
          disabled={!capturedPhoto || submitting}
          style={{ width: "100%", background: capturedPhoto ? "linear-gradient(135deg, #3B82F6, #2563EB)" : "#1A2235", color: capturedPhoto ? "white" : "#4B5563", border: capturedPhoto ? "none" : "1px solid #1E2D45", borderRadius: "16px", padding: "18px", fontSize: "16px", fontWeight: "700", fontFamily: "'Syne', sans-serif", cursor: capturedPhoto ? "pointer" : "not-allowed", boxShadow: capturedPhoto ? "0 0 30px #3B82F625" : "none", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", animationDelay: "0.2s", transition: "all 0.2s" }}>
          {submitting ? (
            <>
              <div style={{ width: "18px", height: "18px", border: "2px solid white30", borderTop: "2px solid white", borderRadius: "50%", animation: "spin 0.7s linear infinite" }}></div>
              Analyzing with AI...
            </>
          ) : (
            <>{capturedPhoto ? "🚀" : "📷"} {capturedPhoto ? "Submit Report" : "Take a Photo First"}</>
          )}
        </button>

        {capturedPhoto && (
          <p style={{ color: "#6B7280", fontSize: "11px", textAlign: "center", marginTop: "12px", lineHeight: "1.6" }}>
            AI will classify the issue, score severity, and auto-route to the correct department in seconds.
          </p>
        )}
      </div>
    </div>
  );
}