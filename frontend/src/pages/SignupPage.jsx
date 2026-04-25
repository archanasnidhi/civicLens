import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

export default function SignupPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async () => {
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
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      localStorage.setItem("token", await user.getIdToken());
      localStorage.setItem(
        "user",
        JSON.stringify({
          uid: user.uid,
          email: user.email,
        })
      );

      navigate("/home");

    } catch (err) {
      const messages = {
        "auth/email-already-in-use": "Email already exists.",
        "auth/invalid-email": "Invalid email address.",
        "auth/weak-password": "Password should be at least 6 characters.",
      };

      console.log("FIREBASE ERROR:", err.code, err.message);
      setError(messages[err.code] || err.message);
      setStep("form");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSignup();
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0A0F1E",
      fontFamily: "'Syne', sans-serif",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px"
    }}>
      
      <div style={{
        width: "100%",
        maxWidth: "380px",
        background: "#1A2235",
        border: "1px solid #1E2D45",
        borderRadius: "24px",
        padding: "28px 24px"
      }}>

        {step === "loading" ? (
          <p style={{ color: "#9CA3AF", textAlign: "center" }}>
            Creating account...
          </p>
        ) : (
          <>
            <h2 style={{ color: "#F9FAFB", marginBottom: "8px" }}>
              Create Account
            </h2>

            <p style={{ color: "#6B7280", fontSize: "13px", marginBottom: "20px" }}>
              Sign up to start reporting issues
            </p>

            {/* Email */}
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{
                width: "100%",
                marginBottom: "12px",
                padding: "14px",
                borderRadius: "12px",
                background: "#111827",
                border: "1px solid #1E2D45",
                color: "#F9FAFB"
              }}
            />

            {/* Password */}
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: "12px",
                  background: "#111827",
                  border: "1px solid #1E2D45",
                  color: "#F9FAFB"
                }}
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#6B7280",
                  cursor: "pointer"
                }}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <p style={{ color: "#EF4444", fontSize: "12px", marginTop: "8px" }}>
                {error}
              </p>
            )}

            {/* Signup Button */}
            <button
              onClick={handleSignup}
              style={{
                width: "100%",
                marginTop: "16px",
                padding: "16px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, #3B82F6, #2563EB)",
                color: "white",
                border: "none",
                cursor: "pointer",
                fontWeight: "600"
              }}
            >
              Create Account →
            </button>

            {/* Login Link */}
            <p style={{
              textAlign: "center",
              marginTop: "16px",
              color: "#6B7280"
            }}>
              Already have an account?{" "}
              <span
                style={{ color: "#3B82F6", cursor: "pointer" }}
                onClick={() => navigate("/login")}
              >
                Login
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}