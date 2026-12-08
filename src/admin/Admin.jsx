import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import {
  Users,
  Search,
  UserRound,
  ShieldCheck,
  LogOut,
  MapPin,
  Phone,
  CreditCard,
  Shirt,
  X,
} from "lucide-react";
import "./Admin.css";


const photoCache = new Map();

function PlayerPhoto({ player }) {
  const [photo, setPhoto] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPhoto() {
      try {
        const user = auth.currentUser;

        if (!user || !player.registrationId) {
          throw new Error("Missing user or registration ID");
        }

        const idToken = await user.getIdToken();

        let cachedPhoto = photoCache.get(player.registrationId);

        if (!cachedPhoto) {
          cachedPhoto = (async () => {
            const response = await fetch(SCRIPT_URL, {
              method: "POST",
              headers: {
                "Content-Type": "text/plain;charset=utf-8",
              },
              body: JSON.stringify({
                action: "adminGetPlayerPhoto",
                idToken,
                registrationId: player.registrationId,
              }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
              throw new Error(data.message || "Photo loading failed");
            }

            if (!["image/jpeg", "image/png", "image/webp"].includes(data.mimeType)) {
              throw new Error("Unsupported photo format");
            }

            return `data:${data.mimeType};base64,${data.imageData}`;
          })();

          photoCache.set(player.registrationId, cachedPhoto);
        }

        const imageUrl = await cachedPhoto;

        if (active) {
          setPhoto(imageUrl);
        }
      } catch (error) {
        console.error("Player photo error:", error);
        if (active) setFailed(true);
      }
    }

    loadPhoto();

    return () => {
      active = false;
    };
  }, [player.registrationId]);

  if (!photo || failed) {
    return <UserRound size={27} />;
  }

  return (
    <img
      src={photo}
      alt={`${player.firstName || "Player"} profile`}
      className="admin-player-photo"
    />
  );
}


const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbw1tuk89bCYa84aqHiq1GRKRxxs_dL2AqzrieNXIdKVNNrHGff0HxiNbjVmRJ7L_8FcGg/exec";

function Admin() {
  const [players, setPlayers] = useState([]);
  const [stats, setStats] = useState({
  paidPlayers: 0,
  pendingPayments: 0,
  totalCollection: 0,
});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loginError, setLoginError] = useState("");

  // Verify the signed-in account through the protected Apps Script API.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsLoggedIn(false);
        setPlayers([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setLoginError("");

      try {
        if (!user.emailVerified) {
          throw new Error("Google account email is not verified.");
        }

        const idToken = await user.getIdToken();

        const response = await fetch(SCRIPT_URL, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8",
          },
          body: JSON.stringify({
            action: "adminGetPlayers",
            idToken,
          }),
        });

        const responseText = await response.text();

        let data;

        try {
          data = JSON.parse(responseText);
        } catch {
          console.error(
            "Admin API returned a non-JSON response:",
            response.status,
            responseText.slice(0, 500),
          );
          throw new Error("Server returned an invalid response.");
        }

        if (!response.ok || !data.success) {
          console.error("Admin API response:", response.status, data);
          throw new Error(data.message || "Admin authorization failed.");
        }

        setPlayers(data.players || []);
        setStats(
  data.stats || {
    paidPlayers: 0,
    pendingPayments: 0,
    totalCollection: 0,
  }
);
        setIsLoggedIn(true);
      } catch (error) {
        console.error("Admin authentication/API error:", error);
        setIsLoggedIn(false);
        setPlayers([]);
        setStats({
  paidPlayers: 0,
  pendingPayments: 0,
  totalCollection: 0,
});
        setLoginError(
          error.message || "Unable to load player data. Please try again.",
        );

        await signOut(auth);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  async function handleGoogleLogin() {
    try {
      setLoginError("");
      setIsLoading(true);
      await signInWithPopup(auth, googleProvider);
      // onAuthStateChanged will verify the account and load the players.
    } catch (error) {
      console.error("Google sign-in error:", error);
      setLoginError(
        error.code === "auth/popup-closed-by-user"
          ? "Sign-in window was closed. Please try again."
          : "Google sign-in failed. Please try again.",
      );
      setIsLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
      setSelectedPlayer(null);
      setSearchTerm("");
      setSelectedRole("All");
      setLoginError("");
    } catch (error) {
      console.error("Logout error:", error);
      setLoginError("Logout failed. Please try again.");
    }
  }


async function handlePaymentStatusUpdate(player, newStatus) {
  try {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("Admin session expired. Please login again.");
    }

    const idToken = await user.getIdToken();

    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "adminUpdatePaymentStatus",
        idToken,
        registrationId: player.registrationId,
        paymentStatus: newStatus,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Payment update failed.");
    }

    setStats((prevStats) => {
  const wasPaid =
    String(player.paymentStatus).trim().toLowerCase() === "paid";

  const isPaid =
    String(newStatus).trim().toLowerCase() === "paid";

  const difference = Number(isPaid) - Number(wasPaid);

  return {
    paidPlayers: prevStats.paidPlayers + difference,
    pendingPayments: prevStats.pendingPayments - difference,
    totalCollection: (prevStats.paidPlayers + difference) * 300,
  };
});

    setSelectedPlayer((prev) =>
      prev?.registrationId === player.registrationId
        ? { ...prev, paymentStatus: newStatus }
        : prev
    );

    alert(`Payment status updated to ${newStatus}.`);

  } catch (error) {
    console.error("Payment status update error:", error);
    alert(error.message || "Unable to update payment status.");
  }
}


  const roles = ["All", "All Rounder", "Batsman", "Bowler", "Wicket Keeper"];

  const filteredPlayers = players.filter((player) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !search ||
      [
        player.firstName,
        player.lastName,
        player.paymentReference,
        player.registrationId,
        player.townVillage,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search),
      );

    const matchesRole =
      selectedRole === "All" || player.playerRole === selectedRole;

    return matchesSearch && matchesRole;
  });

  if (isLoading && !isLoggedIn) {
    return (
      <main className="admin-page admin-auth-page">
        <div className="admin-login-card">
          <ShieldCheck className="login-shield" size={48} />
          <h1>RNPL SEASON 2</h1>
          <p>Checking secure access...</p>
          <div className="admin-spinner" />
        </div>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="admin-page admin-auth-page">
        <section className="admin-login-card">
          <div className="login-icon">
            <ShieldCheck size={34} />
          </div>

          <p className="login-eyebrow">REHMAT NAGAR PREMIER LEAGUE</p>
          <h1>Owner Login</h1>
          <p className="login-description">
            Sign in with the authorized tournament owner Google account to
            access player registrations.
          </p>

          <button
            className="admin-login-button"
            onClick={handleGoogleLogin}
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign in with Google"}
          </button>

          {loginError && <p className="admin-login-error">{loginError}</p>}

          <p className="login-security">
            <ShieldCheck size={14} />
            Private access · Authorized owner only
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div className="admin-brand">
          <ShieldCheck size={27} />
          <div>
            <h1>RNPL SEASON 2</h1>
            <p>Owner Dashboard</p>
          </div>
        </div>

        <button className="admin-logout" onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <section className="admin-content">
        <div className="admin-welcome">
          <div>
            <p className="admin-eyebrow">PLAYER MANAGEMENT</p>
            <h2>Registered Players</h2>
            <p>View tournament player registrations.</p>
          </div>

          <div className="admin-total">
            <Users size={25} />
            <div>
              <strong>{players.length}</strong>
              <span>Total Players</span>
            </div>
          </div>
        </div>

        <section className="admin-stats">
  <div className="stat-card stat-total">
    <div className="stat-card-top">
      <span>Total Players</span>
      <span className="stat-symbol">♟</span>
    </div>
    <strong>{players.length}</strong>
    <p>Registered players</p>
  </div>

  <div className="stat-card stat-paid">
    <div className="stat-card-top">
      <span>Paid Players</span>
      <span className="stat-symbol">✓</span>
    </div>
    <strong>{stats.paidPlayers}</strong>
    <p>Payment verified</p>
  </div>

  <div className="stat-card stat-pending">
    <div className="stat-card-top">
      <span>Pending Payments</span>
      <span className="stat-symbol">◷</span>
    </div>
    <strong>{stats.pendingPayments}</strong>
    <p>Awaiting verification</p>
  </div>

  <div className="stat-card stat-collection">
    <div className="stat-card-top">
      <span>Total Collection</span>
      <span className="stat-symbol">₹</span>
    </div>
    <strong>
      ₹{Number(stats.totalCollection || 0).toLocaleString("en-IN")}
    </strong>
    <p>Verified payments × ₹300</p>
  </div>
</section>

        <section className="player-toolbar">
          <div className="player-search">
            <Search size={19} />
            <input
              type="search"
              placeholder="Search name, UTR, registration ID or town..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="role-filters">
            {roles.map((role) => (
              <button
                key={role}
                className={selectedRole === role ? "active" : ""}
                onClick={() => setSelectedRole(role)}
              >
                {role}
              </button>
            ))}
          </div>
        </section>

        <section className="players-section">
          <div className="players-heading">
            <div>
              <h3>Player List</h3>
              <p>{filteredPlayers.length} players found</p>
            </div>
          </div>

          {filteredPlayers.length === 0 ? (
            <div className="players-empty">
              <UserRound size={42} />
              <h3>
                {players.length === 0
                  ? "No registrations yet"
                  : "No matching players"}
              </h3>
              <p>
                {players.length === 0
                  ? "Player registrations will appear here when available."
                  : "Try changing your search or role filter."}
              </p>
            </div>
          ) : (
            <div className="players-grid">
              {filteredPlayers.map((player) => (
                <button
                  className="player-card"
                  key={player.registrationId}
                  onClick={() => setSelectedPlayer(player)}
                >
                  <div className="player-avatar">
  <PlayerPhoto player={player} />
</div>

                  <div className="player-card-info">
                    <h3>
                      {player.firstName} {player.lastName}
                    </h3>
                    <span>{player.playerRole}</span>
                    <p>
                      <MapPin size={14} />
                      {player.townVillage || "Town not provided"}
                    </p>
                  </div>

                  <span
                    className={`payment-status ${
                      String(player.paymentStatus).toLowerCase() === "paid"
                        ? "paid"
                        : "pending"
                    }`}
                  >
                    {player.paymentStatus || "Pending"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </section>

      {selectedPlayer && (
        <div
          className="player-modal-backdrop"
          onClick={() => setSelectedPlayer(null)}
        >
          <section
            className="player-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p>PLAYER DETAILS</p>
                <h2>
                  {selectedPlayer.firstName} {selectedPlayer.lastName}
                </h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelectedPlayer(null)}
                aria-label="Close player details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="player-modal-photo">
  <PlayerPhoto player={selectedPlayer} />
</div>

            <div className="modal-details">
              <p>
                <strong>Registration ID:</strong>{" "}
                {selectedPlayer.registrationId}
              </p>
              <p>
                <strong>Role:</strong> {selectedPlayer.playerRole}
              </p>
              <p>
                <strong>Town / Village:</strong> {selectedPlayer.townVillage}
              </p>
              <p>
                <strong>Contact:</strong> <Phone size={15} />{" "}
                {selectedPlayer.contactNumber}
              </p>
              <p>
                <strong>Batting:</strong> {selectedPlayer.battingStyle}
              </p>
              <p>
                <strong>Bowling:</strong> {selectedPlayer.bowlingStyle}
              </p>
              <p>
                <strong>T-shirt Name:</strong> {selectedPlayer.tshirtName}
              </p>
              <p>
                <strong>T-shirt Number:</strong> {selectedPlayer.tshirtNumber}
              </p>
              <p>
                <strong>T-shirt Size:</strong> <Shirt size={15} />{" "}
                {selectedPlayer.tshirtSize}
              </p>
              <p>
                <strong>Payment Reference:</strong> <CreditCard size={15} />{" "}
                {selectedPlayer.paymentReference}
              </p>
              <p>
                <p>
  <strong>Payment Status:</strong>{" "}
  <span
    className={`payment-status ${
      selectedPlayer.paymentStatus?.toLowerCase() === "paid"
        ? "paid"
        : "pending"
    }`}
  >
    {selectedPlayer.paymentStatus}
  </span>
</p>

<div className="payment-update-actions">
  <button
    type="button"
    className="mark-paid-btn"
    disabled={selectedPlayer.paymentStatus?.toLowerCase() === "paid"}
    onClick={() =>
      handlePaymentStatusUpdate(selectedPlayer, "Paid")
    }
  >
    Mark as Paid
  </button>

  <button
    type="button"
    className="mark-pending-btn"
    disabled={selectedPlayer.paymentStatus?.toLowerCase() === "pending"}
    onClick={() =>
      handlePaymentStatusUpdate(selectedPlayer, "Pending")
    }
  >
    Mark as Pending
  </button>
</div>
              </p>
              <p>
                <strong>Registration Date:</strong>{" "}
                {selectedPlayer.registrationDate}
              </p>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default Admin;
