import { useState } from "react";

const API_URL = "http://localhost:3000/auth";

function AuthForm({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = isRegister ? "register" : "login";

    const body = isRegister
      ? { name: name.trim(), email: email.trim(), password }
      : { email: email.trim(), password };

    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Terjadi kesalahan.",
        );
      }

      if (isRegister) {
        setIsRegister(false);
        setPassword("");
        setError("");
        alert("Registrasi berhasil. Silakan login.");
      } else {
        onLoginSuccess(data);
      }
    } catch (err) {
      setError(err.message || "Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="job-form-section">
      <h2>{isRegister ? "Buat Akun SkillBridge" : "Login SkillBridge"}</h2>

      <p>
        {isRegister
          ? "Daftar untuk mulai menggunakan SkillBridge."
          : "Login untuk mengelola lowongan pekerjaan."}
      </p>

      <form onSubmit={handleSubmit} className="job-form">
        {isRegister && (
          <div className="form-group">
            <label htmlFor="auth-name">Nama</label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              required
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={isRegister ? 8 : undefined}
            maxLength={isRegister ? 72 : undefined}
            required
          />
        </div>

        {error && <p className="error-message">{error}</p>}

        <button
          type="submit"
          className="submit-button"
          disabled={loading}
        >
          {loading
            ? "Memproses..."
            : isRegister
              ? "Daftar"
              : "Login"}
        </button>
      </form>

      <p>
        {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
        <button
          type="button"
          className="cancel-button"
          onClick={() => {
            setIsRegister(!isRegister);
            setError("");
            setPassword("");
          }}
        >
          {isRegister ? "Login" : "Daftar"}
        </button>
      </p>
    </section>
  );
}

export default AuthForm;
