import React, { useState } from "react";
import axios from "axios";
const styles = {
  page: {
    background: "#f4f6fb",
    minHeight: "100vh",
    padding: "50px",
    fontFamily: "Inter, sans-serif",
  },
  container: {
    maxWidth: "700px",
    margin: "auto",
  },
  heading: {
    fontSize: "32px",
    fontWeight: "700",
    marginBottom: "5px",
  },
  subText: {
    marginBottom: "30px",
    color: "#555",
  },
  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "14px",
    marginBottom: "25px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
  },
  cardTitle: {
    fontSize: "20px",
    marginBottom: "15px",
  },
  row: {
    display: "flex",
    gap: "10px",
  },
  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #ccc",
    outline: "none",
    fontSize: "15px",
  },
  primaryBtn: {
    padding: "12px 18px",
    background: "#007bff",
    border: "none",
    borderRadius: "10px",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
  },
  secondaryBtn: {
    padding: "12px 18px",
    background: "#222",
    border: "none",
    borderRadius: "10px",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
  },
  migrateBox: {
    marginTop: "20px",
    padding: "15px",
    borderRadius: "12px",
    background: "#f0f8ff",
  },
  statusBox: {
    padding: "15px",
    borderRadius: "12px",
    fontWeight: "600",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  },
};
export default function App() {
  const [newDb, setNewDb] = useState("");
  const [sourceDb, setSourceDb] = useState("");
  const [targetDb, setTargetDb] = useState("");
  const [status, setStatus] = useState("");
  const [isVerified, setIsVerified] = useState(false);

  const API = "http://localhost:5000";

  // Helper Function
  const showStatus = (msg) => setStatus(msg);

  const getErrorMessage = (err) =>
    err.response?.data?.error || err.message || "Server Connection Failed";

  // 1. Create Database
  const handleCreateDb = async () => {
    if (!newDb.trim()) return showStatus("❌ Please enter database name");

    try {
      showStatus("⏳ Creating database...");
      const res = await axios.post(`${API}/api/create`, { name: newDb });
      showStatus(`✅ ${res.data.message}`);
      setNewDb("");
    } catch (err) {
      showStatus("❌ " + getErrorMessage(err));
    }
  };

  // 2. Verify Database
  const handleVerifyDb = async () => {
    if (!sourceDb.trim()) return showStatus("❌ Enter source database name");

    try {
      showStatus("🔍 Checking database...");
      const res = await axios.get(
        `${API}/check-database?name=${sourceDb}`
      );

      if (res.data.exists) {
        setIsVerified(true);
        showStatus(`✅ "${sourceDb}" exists. Ready to migrate.`);
      } else {
        setIsVerified(false);
        showStatus("❌ Database not found.");
      }
    } catch (err) {
      setIsVerified(false);
      showStatus("❌ " + getErrorMessage(err));
    }
  };

  // 3. Migration
  const handleMigration = async () => {
    if (!targetDb.trim()) return showStatus("❌ Enter target database name");

    try {
      showStatus("🚀 Migration started...");
      const res = await axios.post(`${API}/api/migrate`, {
        source: sourceDb,
        target: targetDb,
      });

      showStatus(`✅ ${res.data.message}`);
      setIsVerified(false);
      setTargetDb("");
    } catch (err) {
      showStatus("❌ Migration Failed: " + getErrorMessage(err));
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.heading}>🚀 PostgreSQL Database Manager</h1>
        <p style={styles.subText}>
          Create, Verify and Clone your PostgreSQL databases easily.
        </p>

        {/* CREATE CARD */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Create New Database</h2>

          <div style={styles.row}>
            <input
              style={styles.input}
              value={newDb}
              onChange={(e) => setNewDb(e.target.value)}
              placeholder="Enter new database name..."
            />
            <button style={styles.primaryBtn} onClick={handleCreateDb}>
              Create
            </button>
          </div>
        </div>

        {/* VERIFY + MIGRATE CARD */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Existing Database Migration</h2>

          <div style={styles.row}>
            <input
              style={styles.input}
              value={sourceDb}
              onChange={(e) => {
                setSourceDb(e.target.value);
                setIsVerified(false);
              }}
              placeholder="Enter existing database..."
            />
            <button style={styles.secondaryBtn} onClick={handleVerifyDb}>
              Verify
            </button>
          </div>

          {/* Migration Section */}
          {isVerified && (
            <div style={styles.migrateBox}>
              <p style={{ marginBottom: "10px" }}>
                ✅ Clone <b>{sourceDb}</b> into:
              </p>

              <div style={styles.row}>
                <input
                  style={styles.input}
                  value={targetDb}
                  onChange={(e) => setTargetDb(e.target.value)}
                  placeholder="Enter target database name..."
                />
                <button style={styles.primaryBtn} onClick={handleMigration}>
                  Start Migration
                </button>
              </div>
            </div>
          )}
        </div>

        {/* STATUS */}
        {status && (
          <div
            style={{
              ...styles.statusBox,
              backgroundColor: status.includes("❌")
                ? "#ffe6e6"
                : "#e6fff2",
              color: status.includes("❌") ? "#cc0000" : "#006633",
            }}
          >
            {status}
          </div>
        )}
      </div>
    </div>
  );
}