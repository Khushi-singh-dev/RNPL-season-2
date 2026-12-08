import { ClockFading, Calendar, Hammer, CreditCard } from "lucide-react";
import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Registration from "./Registration";
import Admin from "./admin/Admin";
import "./App.css";

function Home() {
  const [showRegistration, setShowRegistration] = useState(false);

  return (
    <>
      {showRegistration ? (
        <Registration onBack={() => setShowRegistration(false)} />
      ) : (
        <main className="website">
          <section className="poster-section">
            <img
              src="/images/tournament-poster.jpg"
              alt="Rehmat Nagar Premier League Season 2"
              className="tournament-poster"
            />
          </section>

          <section className="registration-section">
            <h1>REHMAT NAGAR PREMIER LEAGUE</h1>

            <div className="info-list">
              <div className="info-card">
                <span className="field-title">
                  <div className="icon-space">
                    <Calendar className="icon" />
                  </div>
                  TOURNAMENT
                </span>
                <span className="coming-soon">COMING SOON</span>
              </div>

              <div className="info-card">
                <span className="field-title">
                  <div className="icon-space">
                    <ClockFading className="icon" />
                  </div>
                  LAST DATE
                </span>
                <span className="date-badge">15-December-2026</span>
              </div>

              <div className="info-card">
                <span className="field-title">
                  <div className="icon-space">
                    <Hammer className="icon" />
                  </div>
                  AUCTION DATE
                </span>
                <span className="date-badge">20-December-2026</span>
              </div>

              <div className="info-card">
                <span className="field-title">
                  <div className="icon-space">
                    <CreditCard className="icon" />
                  </div>
                  FORM FEE
                </span>
                <span className="fee-badge">300 ₹</span>
              </div>
            </div>

            <button
              className="register-button"
              onClick={() => setShowRegistration(true)}
            >
              REGISTER NOW →
            </button>

            <p className="footer-text">
              Rehmat Nagar Premier League · Season 2
            </p>
          </section>
        </main>
      )}
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}

export default App;
