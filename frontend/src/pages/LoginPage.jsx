import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState("form"); // "form" | "loading"
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !email.includes("@")) {
      setError("Enter a valid email address");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setError("");
    setStep("loading");

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Store user info
      localStorage.setItem("token", await user.getIdToken());
      localStorage.setItem(
        "user",
        JSON.stringify({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
        })
      );

      window.location.href = "/home";
    } catch (err) {
      const messages = {
        "auth/user-not-found": "No account found with this email.",
        "auth/wrong-password": "Incorrect password. Try again.",
        "auth/invalid-email": "Invalid email address.",
        "auth/too-many-requests": "Too many attempts. Please wait a moment.",
        "auth/invalid-credential": "Invalid email or password.",
      };
      setError(messages[err.code] || "Login failed. Please try again.");
      setStep("form");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0A0F1E",
        fontFamily: "'Syne', sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes float { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-10px);} }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-ring { 0%{transform:scale(0.95);box-shadow:0 0 0 0 #3B82F640;} 70%{transform:scale(1);box-shadow:0 0 0 16px transparent;} 100%{transform:scale(0.95);} }
        .fade-up { animation: fadeUp 0.5s ease forwards; opacity: 0; }
        .float-icon { animation: float 3s ease-in-out infinite; }
        input { outline: none; }
        input:focus { border-color: #3B82F6 !important; box-shadow: 0 0 0 3px #3B82F620 !important; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 0 40px #3B82F650 !important; }
        .btn-primary:active { transform: translateY(0); }
        .btn-primary { transition: all 0.2s; }
        .eye-btn:hover { color: #3B82F6; }
      `}</style>

      {/* Background glow blobs */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "300px",
          height: "300px",
          background: "radial-gradient(circle, #3B82F615 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      ></div>
      <div
        style={{
          position: "absolute",
          bottom: "20%",
          right: "-50px",
          width: "200px",
          height: "200px",
          background: "radial-gradient(circle, #06B6D415 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      ></div>

      {/* Logo */}
      <div
        className="fade-up float-icon"
        style={{ marginBottom: "32px", textAlign: "center" }}
      >
        <div
          style={{
            width: "72px",
            height: "72px",
            background: "linear-gradient(135deg, #3B82F6, #06B6D4)",
            borderRadius: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "36px",
            margin: "0 auto 16px",
            boxShadow: "0 0 40px #3B82F640",
            animation: "pulse-ring 2.5s infinite",
          }}
        >
          🏙️
        </div>
        <h1
          style={{
            color: "#F9FAFB",
            fontSize: "28px",
            fontWeight: "800",
            letterSpacing: "-1px",
            lineHeight: 1,
          }}
        >
          CivicLens
        </h1>
        <p
          style={{
            color: "#6B7280",
            fontSize: "13px",
            marginTop: "6px",
            fontFamily: "'DM Mono', monospace",
            letterSpacing: "1px",
          }}
        >
          ONE PHOTO. ZERO EXCUSES.
        </p>
      </div>

      {/* Card */}
      <div
        className="fade-up"
        style={{
          width: "100%",
          maxWidth: "380px",
          background: "#1A2235",
          border: "1px solid #1E2D45",
          borderRadius: "24px",
          padding: "28px 24px",
          animationDelay: "0.15s",
        }}
      >
        {step === "loading" ? (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                border: "3px solid #1E2D45",
                borderTop: "3px solid #3B82F6",
                borderRadius: "50%",
                margin: "0 auto 16px",
                animation: "spin 0.8s linear infinite",
              }}
            ></div>
            <p style={{ color: "#9CA3AF", fontSize: "14px" }}>
              Signing you in...
            </p>
          </div>
        ) : (
          <>
            <h2
              style={{
                color: "#F9FAFB",
                fontSize: "20px",
                fontWeight: "700",
                marginBottom: "6px",
                letterSpacing: "-0.5px",
              }}
            >
              Welcome back 👋
            </h2>
            <p
              style={{
                color: "#6B7280",
                fontSize: "13px",
                marginBottom: "24px",
              }}
            >
              Sign in to your account to continue
            </p>

            {/* Email */}
            <label
              style={{
                color: "#9CA3AF",
                fontSize: "12px",
                fontFamily: "'DM Mono', monospace",
                letterSpacing: "1px",
                display: "block",
                marginBottom: "8px",
              }}
            >
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="you@example.com"
              style={{
                width: "100%",
                background: "#111827",
                border: "1px solid #1E2D45",
                borderRadius: "12px",
                padding: "14px 16px",
                color: "#F9FAFB",
                fontSize: "15px",
                fontFamily: "'DM Mono', monospace",
                transition: "all 0.2s",
                marginBottom: "16px",
              }}
            />

            {/* Password */}
            <label
              style={{
                color: "#9CA3AF",
                fontSize: "12px",
                fontFamily: "'DM Mono', monospace",
                letterSpacing: "1px",
                display: "block",
                marginBottom: "8px",
              }}
            >
              PASSWORD
            </label>
            <div style={{ position: "relative", marginBottom: "8px" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  background: "#111827",
                  border: "1px solid #1E2D45",
                  borderRadius: "12px",
                  padding: "14px 48px 14px 16px",
                  color: "#F9FAFB",
                  fontSize: "15px",
                  fontFamily: "'DM Mono', monospace",
                  transition: "all 0.2s",
                }}
              />
              <button
                className="eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#6B7280",
                  cursor: "pointer",
                  fontSize: "16px",
                  transition: "color 0.2s",
                  padding: "4px",
                }}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>

            {error && (
              <p
                style={{
                  color: "#EF4444",
                  fontSize: "12px",
                  marginBottom: "12px",
                  marginTop: "4px",
                }}
              >
                ⚠️ {error}
              </p>
            )}

            <button
              className="btn-primary"
              onClick={handleLogin}
              style={{
                width: "100%",
                background: "linear-gradient(135deg, #3B82F6, #2563EB)",
                color: "white",
                border: "none",
                borderRadius: "14px",
                padding: "16px",
                fontSize: "15px",
                fontWeight: "700",
                fontFamily: "'Syne', sans-serif",
                cursor: "pointer",
                marginTop: "8px",
                boxShadow: "0 0 24px #3B82F630",
              }}
            >
              Sign In →
            </button>

            {/* Create Account */}
            <p
              style={{
                color: "#6B7280",
                fontSize: "13px",
                textAlign: "center",
                marginTop: "20px",
              }}
            >
              Don't have an account?{" "}
              <span
                style={{
                  color: "#3B82F6",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
                onClick={() => navigate("/signup")}
              >
                Create Account
              </span>
            </p>

            <div
              style={{
                marginTop: "16px",
                padding: "14px",
                background: "#111827",
                borderRadius: "12px",
                border: "1px solid #1E2D45",
              }}
            >
              <p
                style={{
                  color: "#6B7280",
                  fontSize: "11px",
                  textAlign: "center",
                  lineHeight: "1.6",
                }}
              >
                🔒 Your data is safe. Secured with Firebase Authentication. No
                spam, ever.
              </p>
            </div>
          </>
        )}
      </div>

      <p
        className="fade-up"
        style={{
          color: "#4B5563",
          fontSize: "11px",
          marginTop: "24px",
          textAlign: "center",
          animationDelay: "0.3s",
          lineHeight: "1.6",
        }}
      >
        By continuing you agree to our Terms of Service.
        <br />
        CivicLens · Making cities accountable.
      </p>
    </div>
  );
}