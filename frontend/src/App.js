import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Pages
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import ReportPage from "./pages/ReportPage";
import ResultPage from "./pages/ResultPage";
import TrackingPage from "./pages/TrackingPage";
import IssueDetailPage from "./pages/IssueDetailPage";
import MapPage from "./pages/MapPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import AdminDashboard from "./pages/AdminDashboard";
import AnalyticsPage from "./pages/AnalyticsPage";
import SignupPage from "./pages/SignupPage";

function App() {
  const isLoggedIn = localStorage.getItem("user");

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0A0F1E] text-white">
        <Routes>

          {/* Core Flow */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={!isLoggedIn ? <LoginPage /> : <Navigate to="/home" />} />
          <Route path="/home" element={isLoggedIn ? <HomePage /> : <Navigate to="/login" />} />

          <Route path="/report" element={<ReportPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/result" element={<ResultPage />} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/issue/:id" element={<IssueDetailPage />} />

          {/* Feature Pages */}
          <Route path="/map" element={<MapPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/analytics" element={<AnalyticsPage />} />

          {/* Fallback */}
          <Route path="*" element={<h1 style={{ padding: 20 }}>404 Page Not Found</h1>} />

        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;