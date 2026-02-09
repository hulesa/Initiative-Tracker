import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <main style={{ padding: "2rem" }}>
      {user ? (
        <h1>Vítej, {user.displayName}! 👋</h1>
      ) : (
        <h1>Vítej na naší aplikaci</h1>
      )}
    </main>
  );
}
