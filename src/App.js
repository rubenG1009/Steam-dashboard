import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000";

const GENRES = ["Action", "RPG", "Strategy", "Adventure", "Simulation", "Survival", "Indie", "Sports", "Racing", "FPS"];

function GameCard({ game }) {
  const approval = Math.round(game.approval_rate * 100);
  const color = approval >= 80 ? "#4ade80" : approval >= 60 ? "#facc15" : "#f87171";

  return (
    <div style={{
      background: "#1e293b",
      border: "1px solid #334155",
      borderRadius: "12px",
      padding: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      transition: "transform 0.2s",
      cursor: "default"
    }}
      onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"}
      onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <h3 style={{ color: "#f1f5f9", fontSize: "16px", margin: 0, flex: 1 }}>{game.name}</h3>
        <span style={{
          background: color + "22",
          color,
          border: `1px solid ${color}`,
          borderRadius: "20px",
          padding: "2px 10px",
          fontSize: "13px",
          fontWeight: "bold",
          whiteSpace: "nowrap",
          marginLeft: "10px"
        }}>{approval}%</span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {game.genres.split(";").map(g => (
          <span key={g} style={{
            background: "#334155",
            color: "#94a3b8",
            borderRadius: "6px",
            padding: "2px 8px",
            fontSize: "12px"
          }}>{g.trim()}</span>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", color: "#64748b", fontSize: "13px" }}>
        <span>👨‍💻 {game.developer}</span>
        <span style={{ color: game.price === 0 ? "#4ade80" : "#94a3b8", fontWeight: "bold" }}>
          {game.price === 0 ? "Free" : `€${game.price}`}
        </span>
      </div>

      <div style={{ fontSize: "12px", color: "#475569" }}>
        AppID: {game.appid} · {game.release_date}
      </div>
    </div>
  );
}

function StatCard({ label, value, color = "#60a5fa" }) {
  return (
    <div style={{
      background: "#1e293b",
      border: "1px solid #334155",
      borderRadius: "12px",
      padding: "20px",
      textAlign: "center"
    }}>
      <div style={{ fontSize: "28px", fontWeight: "bold", color }}>{value}</div>
      <div style={{ fontSize: "13px", color: "#64748b", marginTop: "4px" }}>{label}</div>
    </div>
  );
}

export default function App() {
  const [games, setGames] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("games");

  useEffect(() => {
    fetchStats();
    fetchGames();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API}/stats/overview`);
      setStats(res.data);
    } catch { }
  };

  const fetchGames = async (q = "", g = "") => {
    setLoading(true);
    setError(null);
    try {
      let res;
      if (q) {
        res = await axios.get(`${API}/games/search`, { params: { q, limit: 20 } });
        setGames(res.data.results);
      } else if (g) {
        res = await axios.get(`${API}/recommend/by-genre`, { params: { genre: g, limit: 20, min_approval: 0 } });
        setGames(res.data.results);
      } else {
        res = await axios.get(`${API}/games`, { params: { limit: 25 } });
        setGames(res.data.results);
      }
    } catch (err) {
      setError("Could not fetch games. Make sure the API is running.");
      setGames([]);
    }
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchGames(search, "");
    setGenre("");
  };

  const handleGenre = (g) => {
    setGenre(g);
    setSearch("");
    fetchGames("", g);
  };

  const handleReset = () => {
    setSearch("");
    setGenre("");
    fetchGames();
  };

  const topRated = [...games].sort((a, b) => b.approval_rate - a.approval_rate).slice(0, 5);

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#f1f5f9", fontFamily: "Inter, system-ui, sans-serif" }}>

      {/* Header */}
      <div style={{ background: "#1e293b", borderBottom: "1px solid #334155", padding: "20px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "24px", fontWeight: "bold" }}>
            🎮 <span style={{ color: "#60a5fa" }}>Steam</span> Dashboard
          </h1>
          <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "13px" }}>
            Powered by Steam Recommendation API · Built with React + FastAPI
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          {["games", "top"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              background: activeTab === tab ? "#3b82f6" : "#334155",
              color: "#f1f5f9", border: "none", borderRadius: "8px",
              padding: "8px 18px", cursor: "pointer", fontSize: "14px", fontWeight: "500"
            }}>
              {tab === "games" ? "🎯 All Games" : "⭐ Top Rated"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "30px 20px" }}>

        {/* Stats */}
        {stats && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "30px" }}>
            <StatCard label="Total Games" value={stats.total_games} color="#60a5fa" />
            <StatCard label="Free Games" value={stats.free_games} color="#4ade80" />
            <StatCard label="Avg Price" value={`€${stats.avg_price}`} color="#facc15" />
            <StatCard label="Avg Approval" value={`${Math.round(stats.avg_approval_rate * 100)}%`} color="#a78bfa" />
          </div>
        )}

        {activeTab === "games" && (
          <>
            {/* Search */}
            <form onSubmit={handleSearch} style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search games..."
                style={{
                  flex: 1, background: "#1e293b", border: "1px solid #334155",
                  borderRadius: "8px", padding: "10px 16px", color: "#f1f5f9",
                  fontSize: "14px", outline: "none"
                }}
              />
              <button type="submit" style={{
                background: "#3b82f6", color: "white", border: "none",
                borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontSize: "14px"
              }}>Search</button>
              <button type="button" onClick={handleReset} style={{
                background: "#334155", color: "#94a3b8", border: "none",
                borderRadius: "8px", padding: "10px 16px", cursor: "pointer", fontSize: "14px"
              }}>Reset</button>
            </form>

            {/* Genre filters */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "24px" }}>
              {GENRES.map(g => (
                <button key={g} onClick={() => handleGenre(g)} style={{
                  background: genre === g ? "#3b82f6" : "#1e293b",
                  color: genre === g ? "white" : "#94a3b8",
                  border: `1px solid ${genre === g ? "#3b82f6" : "#334155"}`,
                  borderRadius: "20px", padding: "6px 14px",
                  cursor: "pointer", fontSize: "13px"
                }}>{g}</button>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div style={{ background: "#7f1d1d", border: "1px solid #ef4444", borderRadius: "8px", padding: "16px", marginBottom: "20px", color: "#fca5a5" }}>
                ⚠️ {error}
              </div>
            )}

            {/* Games grid */}
            {loading ? (
              <div style={{ textAlign: "center", color: "#64748b", padding: "60px" }}>Loading...</div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
                {games.map(game => <GameCard key={game.appid} game={game} />)}
              </div>
            )}
          </>
        )}

        {activeTab === "top" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <h2 style={{ color: "#94a3b8", fontSize: "16px", margin: "0 0 10px" }}>⭐ Top 5 Rated Games</h2>
            {topRated.map((game, i) => (
              <div key={game.appid} style={{
                background: "#1e293b", border: "1px solid #334155",
                borderRadius: "12px", padding: "16px 20px",
                display: "flex", alignItems: "center", gap: "16px"
              }}>
                <span style={{ fontSize: "24px", fontWeight: "bold", color: ["#facc15", "#94a3b8", "#cd7c2f", "#60a5fa", "#60a5fa"][i], minWidth: "32px" }}>
                  #{i + 1}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: "bold", color: "#f1f5f9" }}>{game.name}</div>
                  <div style={{ fontSize: "13px", color: "#64748b" }}>{game.developer} · {game.genres}</div>
                </div>
                <span style={{ color: "#4ade80", fontWeight: "bold", fontSize: "18px" }}>
                  {Math.round(game.approval_rate * 100)}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
