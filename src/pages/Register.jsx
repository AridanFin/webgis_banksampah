import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, Link } from "react-router-dom";

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@400;500;600&display=swap');

.register-root{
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

.register-card{
  width:100%;
  max-width:500px;
  background:var(--surface);
  border:1px solid var(--border);
  border-radius:12px;
  padding:2rem;
}

.register-header{
  margin-bottom:2rem;
}

.register-dot{
  width:10px;
  height:10px;
  border-radius:50%;
  background:var(--accent);
  box-shadow:0 0 8px var(--accent);
  margin-bottom:1rem;
}

.register-title{
  font-family:'Space Mono',monospace;
  font-size:1rem;
  text-transform:uppercase;
  letter-spacing:.08em;
  color:var(--text);
  margin:0;
}

.register-subtitle{
  color:var(--muted);
  margin-top:.5rem;
  font-size:.85rem;
}

.register-group{
  margin-bottom:1rem;
}

.register-label{
  display:block;
  margin-bottom:.5rem;
  color:var(--muted);
  font-size:.75rem;
  font-family:'Space Mono',monospace;
  text-transform:uppercase;
  letter-spacing:.05em;
}

.register-input,
.register-select{
  width:100%;
  padding:.85rem 1rem;
  background:#0d1117;
  border:1px solid var(--border);
  border-radius:8px;
  color:var(--text);
  outline:none;
}

.register-input:focus,
.register-select:focus{
  border-color:var(--accent);
}

.register-btn{
  width:100%;
  padding:.9rem;
  border:none;
  border-radius:8px;
  background:var(--accent);
  color:#0d1117;
  font-family:'Space Mono',monospace;
  text-transform:uppercase;
  letter-spacing:.05em;
  font-weight:700;
  cursor:pointer;
  margin-top:1rem;
}

.register-btn:hover{
  opacity:.9;
}

.register-btn:disabled{
  opacity:.5;
  cursor:not-allowed;
}

.register-footer{
  margin-top:1.5rem;
  text-align:center;
  color:var(--muted);
  font-size:.85rem;
}

.register-footer a{
  color:var(--accent);
  text-decoration:none;
}

.register-footer a:hover{
  text-decoration:underline;
}
`;

export default function Register() {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("warga");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const register = async (e) => {
    e.preventDefault();

    if (!nama || !email || !password) {
      return alert("Nama, email, dan password wajib diisi!");
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      return alert(error.message);
    }

    if (!data.user) {
      setLoading(false);
      return alert("User tidak ditemukan setelah register");
    }

    const { error: insertError } = await supabase
      .from("profiles")
      .insert([
        {
          id: data.user.id,
          nama: nama,
          role: role,
        },
      ]);

    setLoading(false);

    if (insertError) {
      console.error(insertError);
      return alert("Gagal simpan profil");
    }

    alert("Pendaftaran berhasil!");
    navigate("/login");
  };

  return (
    <div className="register-root">
      <style>{STYLES}</style>

      <div className="register-card">
        <div className="register-header">
          <div className="register-dot"></div>

          <h1 className="register-title">
            Registrasi Pengguna
          </h1>

          <p className="register-subtitle">
            Buat akun baru untuk mengakses sistem pengangkutan sampah.
          </p>
        </div>

        <form onSubmit={register}>
          <div className="register-group">
            <label className="register-label">
              Nama Lengkap
            </label>

            <input
              type="text"
              className="register-input"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Masukkan nama lengkap"
              required
            />
          </div>

          <div className="register-group">
            <label className="register-label">
              Email
            </label>

            <input
              type="email"
              className="register-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
            />
          </div>

          <div className="register-group">
            <label className="register-label">
              Password
            </label>

            <input
              type="password"
              className="register-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              required
            />
          </div>

          <div className="register-group">
            <label className="register-label">
              Peran
            </label>

            <select
              className="register-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="warga">Warga</option>
              <option value="transporter">Transporter / Petugas</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            className="register-btn"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>

        <div className="register-footer">
          Sudah memiliki akun?{" "}
          <Link to="/login">
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
}