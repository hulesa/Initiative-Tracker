import React from "react";

export default function Header({ user, onSignOut, onLogin }) {
  return (
    <header style={styles.header}>
      <div style={styles.inner}>
        <h1 style={styles.title}>Iniciativa</h1>

        <div style={styles.userInfo}>
          {user ? (
            <>
              <span style={styles.userName}>
                {user.displayName || "Uživatel"}
              </span>
              <button style={styles.signOut} onClick={onSignOut}>
                Odhlásit
              </button>
            </>
          ) : (
            <button style={styles.signIn} onClick={onLogin}>
              Přihlásit
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

const styles = {
  header: {
    borderBottom: "1px solid #e5e7eb",
    backgroundColor: "#f9fafb",
  },
  inner: {
    padding: "1rem",
    marginLeft: "1rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    margin: 0,
    fontSize: "1.5rem",
    whiteSpace: "nowrap",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "1rem", // tady už je dostatečná mezera mezi jménem a tlačítkem
  },
  userName: {
    fontWeight: 500,
    whiteSpace: "nowrap",
  },
  signOut: {
    cursor: "pointer",
    padding: "0.3rem 0.7rem",
    borderRadius: "4px",
    border: "1px solid #ccc",
    backgroundColor: "#fff",
  },
  signIn: {
    cursor: "pointer",
    padding: "0.3rem 0.7rem",
    borderRadius: "4px",
    border: "1px solid #ccc",
    backgroundColor: "#fff",
  },
};
