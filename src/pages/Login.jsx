import { useState } from "react";
import { supabase } from "../lib/supabase";
import { Link } from "react-router-dom";

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@400;500;600&display=swap');

.login-root{
  --bg:#0d1117;
  --surface:#161b22;
  --border:#2a3444;
  --accent:#2dd4a0;
  --text:#e6edf3;
  --muted:#8b98b0;

  min-height:100vh;
  background:var(--bg);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:2rem;
  font-family:'DM Sans',sans-serif;
}

.login-card{
  width:100%;
  max-width:420px;
  background:var(--surface);
  border:1px solid var(--border);
  border-radius:12px;
  padding:2rem;
}

.login-header{
  margin-bottom:2rem;
}

.login-dot{
  width:10px;
  height:10px;
  border-radius:50%;
  background:var(--accent);
  box-shadow:0 0 8px var(--accent);
  margin-bottom:1rem;
}

.login-title{
  font-family:'Space Mono',monospace;
  font-size:1rem;
  letter-spacing:.08em;
  text-transform:uppercase;
  color:var(--text);
  margin:0;
}

.login-subtitle{
  color:var(--muted);
  font-size:.85rem;
  margin-top:.5rem;
}

.login-group{
  margin-bottom:1rem;
}

.login-label{
  display:block;
  margin-bottom:.5rem;
  color:var(--muted);
  font-size:.75rem;
  text-transform:uppercase;
  letter-spacing:.05em;
  font-family:'Space Mono',monospace;
}

.login-input{
  width:100%;
  padding:.85rem 1rem;
  background:#0d1117;
  border:1px solid var(--border);
  border-radius:8px;
  color:var(--text);
  outline:none;
}

.login-input:focus{
  border-color:var(--accent);
}

.login-btn{
  width:100%;
  padding:.9rem;
  border:none;
  border-radius:8px;
  background:var(--accent);
  color:#0d1117;
  font-family:'Space Mono',monospace;
  text-transform:uppercase;
  letter-spacing:.05em;
  cursor:pointer;
  font-weight:700;
  margin-top:1rem;
}

.login-btn:hover{
  opacity:.9;
}

.login-btn:disabled{
  opacity:.5;
  cursor:not-allowed;
}

.login-footer{
  margin-top:1.5rem;
  text-align:center;
  color:var(--muted);
  font-size:.85rem;
}

.login-footer a{
  color:var(--accent);
  text-decoration:none;
}

.login-footer a:hover{
  text-decoration:underline;
}
`;

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      return alert("Email dan password wajib diisi!");
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      alert(error.message);
    } else {
      window.location.href = "/";
    }
  };

  return (
    <div className="login-root">
      <style>{STYLES}</style>

      <div className="login-card">
        <div className="login-header">
          <div className="login-dot"></div>

          <h1 className="login-title">
            Sistem Pengangkutan Sampah
          </h1>

          <p className="login-subtitle">
            Masuk ke dashboard untuk mengelola data pengangkutan dan pembayaran.
          </p>
        </div>

        <form onSubmit={login}>
          <div className="login-group">
            <label className="login-label">
              Email
            </label>

            <input
              type="email"
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
            />
          </div>

          <div className="login-group">
            <label className="login-label">
              Password
            </label>

            <input
              type="password"
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              required
            />
          </div>

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="login-footer">
          Belum punya akun?{" "}
          <Link to="/register">
            Daftar di sini
          </Link>
        </div>
      </div>
    </div>
  );
}