import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Map from "../components/Map";

// ─── Styles (injected once) ───────────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@400;500;600&display=swap');

  .adm-root {
    --clr-bg:        #0d1117;
    --clr-surface:   #161b22;
    --clr-surface2:  #1c2230;
    --clr-border:    #2a3444;
    --clr-accent:    #2dd4a0;
    --clr-accent2:   #1aa87e;
    --clr-muted:     #8b98b0;
    --clr-text:      #e6edf3;
    --clr-red:       #f87272;
    --clr-amber:     #f0b429;
    --clr-green:     #2dd4a0;
    --clr-blue:      #58a6ff;
    --font-mono:     'Space Mono', monospace;
    --font-body:     'DM Sans', sans-serif;
    --radius:        8px;
    --radius-lg:     12px;

    font-family: var(--font-body);
    background: var(--clr-bg);
    min-height: 100vh;
    color: var(--clr-text);
    padding: 0 0 3rem;
  }

  /* ── Header ── */
  .adm-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.25rem 2rem;
    background: var(--clr-surface);
    border-bottom: 1px solid var(--clr-border);
    position: sticky;
    top: 0;
    z-index: 10;
  }
  .adm-header-left {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .adm-logo-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--clr-accent);
    box-shadow: 0 0 8px var(--clr-accent);
    flex-shrink: 0;
  }
  .adm-title {
    font-family: var(--font-mono);
    font-size: 0.95rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: var(--clr-text);
    margin: 0;
    text-transform: uppercase;
  }
  .adm-subtitle {
    font-size: 0.75rem;
    color: var(--clr-muted);
    margin: 0;
  }
  .adm-btn-logout {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 0.45rem 1rem;
    background: transparent;
    border: 1px solid var(--clr-red);
    color: var(--clr-red);
    border-radius: var(--radius);
    cursor: pointer;
    transition: background 0.15s, color 0.15s;
  }
  .adm-btn-logout:hover {
    background: var(--clr-red);
    color: #0d1117;
  }

  /* ── Tab nav ── */
  .adm-tabs {
    display: flex;
    gap: 0;
    padding: 0 2rem;
    background: var(--clr-surface);
    border-bottom: 1px solid var(--clr-border);
  }
  .adm-tab {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 0.85rem 1.25rem;
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    color: var(--clr-muted);
    cursor: pointer;
    transition: color 0.15s, border-color 0.15s;
  }
  .adm-tab:hover { color: var(--clr-text); }
  .adm-tab.active {
    color: var(--clr-accent);
    border-bottom-color: var(--clr-accent);
  }

  /* ── Content area ── */
  .adm-content { padding: 2rem; }

  /* ── Card ── */
  .adm-card {
    background: var(--clr-surface);
    border: 1px solid var(--clr-border);
    border-radius: var(--radius-lg);
    padding: 1.5rem;
  }
  .adm-card-title {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--clr-muted);
    margin: 0 0 1.25rem;
  }

  /* ── Filter bar (peta) ── */
  .adm-filter-bar {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
    flex-wrap: wrap;
  }
  .adm-filter-label {
    font-size: 0.78rem;
    color: var(--clr-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .adm-filter-pills { display: flex; gap: 0.35rem; }
  .adm-pill {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    padding: 0.35rem 0.85rem;
    background: transparent;
    border: 1px solid var(--clr-border);
    color: var(--clr-muted);
    border-radius: 100px;
    cursor: pointer;
    transition: all 0.15s;
  }
  .adm-pill:hover { border-color: var(--clr-muted); color: var(--clr-text); }
  .adm-pill.active {
    background: var(--clr-accent);
    border-color: var(--clr-accent);
    color: #0d1117;
  }

  /* ── Table ── */
  .adm-table-wrap { overflow-x: auto; }
  .adm-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85rem;
  }
  .adm-table thead tr {
    border-bottom: 1px solid var(--clr-border);
  }
  .adm-table th {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--clr-muted);
    padding: 0.6rem 0.85rem;
    text-align: left;
    font-weight: 400;
  }
  .adm-table td {
    padding: 0.75rem 0.85rem;
    border-bottom: 1px solid var(--clr-border);
    color: var(--clr-text);
    vertical-align: middle;
  }
  .adm-table tbody tr:last-child td { border-bottom: none; }
  .adm-table tbody tr:hover td { background: var(--clr-surface2); }
  .adm-table .adm-name { font-weight: 600; }
  .adm-table .adm-muted { color: var(--clr-muted); }
  .adm-table .adm-empty {
    text-align: center;
    color: var(--clr-muted);
    padding: 2rem;
    font-size: 0.8rem;
    font-family: var(--font-mono);
    letter-spacing: 0.05em;
  }

  /* ── Badges ── */
  .adm-badge {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: 0.65rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 0.25rem 0.6rem;
    border-radius: 100px;
    font-weight: 700;
  }
  .adm-badge-success { background: rgba(45,212,160,0.12); color: var(--clr-green); border: 1px solid rgba(45,212,160,0.3); }
  .adm-badge-warning { background: rgba(240,180,41,0.12); color: var(--clr-amber); border: 1px solid rgba(240,180,41,0.3); }
  .adm-badge-danger  { background: rgba(248,114,114,0.12); color: var(--clr-red);   border: 1px solid rgba(248,114,114,0.3); }

  /* ── Action buttons (in table) ── */
  .adm-actions { display: flex; gap: 0.4rem; align-items: center; }
  .adm-btn {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    padding: 0.35rem 0.75rem;
    border-radius: var(--radius);
    border: 1px solid;
    cursor: pointer;
    transition: all 0.15s;
    white-space: nowrap;
  }
  .adm-btn-verify {
    background: rgba(45,212,160,0.1);
    border-color: rgba(45,212,160,0.4);
    color: var(--clr-green);
  }
  .adm-btn-verify:hover {
    background: var(--clr-accent);
    border-color: var(--clr-accent);
    color: #0d1117;
  }
  .adm-btn-delete {
    background: transparent;
    border-color: rgba(248,114,114,0.3);
    color: var(--clr-red);
  }
  .adm-btn-delete:hover {
    background: rgba(248,114,114,0.12);
    border-color: var(--clr-red);
  }
`;

// ─── Badge helper (same logic as original getBadgeClass) ─────────────────────
function StatusBadge({ status }) {
  let cls = "adm-badge adm-badge-danger";
  if (status) {
    const s = status.toLowerCase();
    if (s === "sudah" || s === "selesai") cls = "adm-badge adm-badge-success";
    else if (s === "proses" || s === "menunggu") cls = "adm-badge adm-badge-warning";
  }
  return <span className={cls}>{status || "belum"}</span>;
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Admin() {
  const [tab, setTab] = useState("peta");
  const [wargaList, setWargaList] = useState([]);
  const [pembayaranList, setPembayaranList] = useState([]);
  const [pengangkutanList, setPengangkutanList] = useState([]);
  const [filterBayar, setFilterBayar] = useState("semua");

  // ── all original logic preserved ──────────────────────────────────────────

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const fetchAll = async () => {
    try {
      const { data: w, error: ew } = await supabase
        .from("warga")
        .select("*, pembayaran(status), pengangkutan(status)");
      console.log("Fetched Warga:", w);
      if (ew) {
        console.error("Warga error:", ew);
        alert("Gagal ambil warga: " + ew.message);
      } else {
        setWargaList(w || []);
      }

      const { data: b, error: eb } = await supabase
        .from("pembayaran")
        .select("*, warga(nama)")
        .order("tanggal", { ascending: false });
      if (eb) {
        console.error("Pembayaran error:", eb);
        alert("Gagal ambil pembayaran: " + eb.message);
      } else {
        setPembayaranList(b || []);
      }

      const { data: a, error: ea } = await supabase
        .from("pengangkutan")
        .select("*, warga(nama), profiles(nama)")
        .order("id", { ascending: false });
      if (ea) {
        console.error("Pengangkutan error:", ea);
        alert("Gagal ambil pengangkutan: " + ea.message + "\n\nTip: Cek kebijakan RLS di tabel 'profiles' agar tidak rekursif.");
      } else {
        setPengangkutanList(a || []);
      }
    } catch (err) {
      console.error("General error:", err);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const verifikasi = async (table, id, status) => {
    const { error } = await supabase.from(table).update({ status }).eq("id", id);
    if (error) alert(error.message);
    else fetchAll();
  };

  const hapusData = async (table, id) => {
    if (!confirm("Apakah Anda yakin ingin menghapus data ini?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) alert(error.message);
    else fetchAll();
  };

  const dataPeta = wargaList.filter(w => {
    if (filterBayar === "semua") return true;
    const isSudah = (w.pembayaran || []).some(p => p.status === "sudah");
    return filterBayar === "sudah" ? isSudah : !isSudah;
  });

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div className="adm-root">
      <style>{STYLES}</style>

      {/* Header */}
      <header className="adm-header">
        <div className="adm-header-left">
          <div className="adm-logo-dot" />
          <div>
            <p className="adm-title">Admin Dashboard</p>
            <p className="adm-subtitle">Sistem Pengangkutan Sampah</p>
          </div>
        </div>
        <button onClick={logout} className="adm-btn-logout">
          Keluar
        </button>
      </header>

      {/* Tab Nav */}
      <nav className="adm-tabs">
        {[
          { key: "peta",        label: "Peta" },
          { key: "warga",       label: "Data Warga" },
          { key: "pembayaran",  label: "Pembayaran" },
          { key: "pengangkutan",label: "Pengangkutan" },
        ].map(t => (
          <button
            key={t.key}
            className={`adm-tab ${tab === t.key ? "active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="adm-content">

        {/* ── Peta ── */}
        {tab === "peta" && (
          <div className="adm-card">
            <p className="adm-card-title">Peta Pemantauan</p>
            <div className="adm-filter-bar">
              <span className="adm-filter-label">Filter pembayaran:</span>
              <div className="adm-filter-pills">
                {["semua", "sudah", "belum"].map(f => (
                  <button
                    key={f}
                    className={`adm-pill ${filterBayar === f ? "active" : ""}`}
                    onClick={() => setFilterBayar(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <Map data={dataPeta} />
          </div>
        )}

        {/* ── Warga ── */}
        {tab === "warga" && (
          <div className="adm-card">
            <p className="adm-card-title">Registrasi Warga</p>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>Alamat</th>
                    <th>Status Pembayaran</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {wargaList.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="adm-empty">— Tidak ada data warga —</td>
                    </tr>
                  ) : (
                    wargaList.map(w => (
                      <tr key={w.id}>
                        <td className="adm-name">{w.nama}</td>
                        <td className="adm-muted">{w.alamat || "—"}</td>
                        <td>
                          <StatusBadge status={w.pembayaran?.[0]?.status} />
                        </td>
                        <td>
                          <div className="adm-actions">
                            <button
                              onClick={() => hapusData("warga", w.id)}
                              className="adm-btn adm-btn-delete"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Pembayaran ── */}
        {tab === "pembayaran" && (
          <div className="adm-card">
            <p className="adm-card-title">Verifikasi Pembayaran Iuran</p>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Warga</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pembayaranList.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="adm-empty">— Belum ada transaksi masuk —</td>
                    </tr>
                  ) : (
                    pembayaranList.map(p => (
                      <tr key={p.id}>
                        <td className="adm-name">{p.warga?.nama || "Tidak Dikenal"}</td>
                        <td className="adm-muted">
                          {new Date(p.tanggal).toLocaleDateString("id-ID")}
                        </td>
                        <td><StatusBadge status={p.status} /></td>
                        <td>
                          <div className="adm-actions">
                            {p.status !== "sudah" && (
                              <button
                                onClick={() => verifikasi("pembayaran", p.id, "sudah")}
                                className="adm-btn adm-btn-verify"
                              >
                                Verifikasi
                              </button>
                            )}
                            <button
                              onClick={() => hapusData("pembayaran", p.id)}
                              className="adm-btn adm-btn-delete"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Pengangkutan ── */}
        {tab === "pengangkutan" && (
          <div className="adm-card">
            <p className="adm-card-title">Data Pengangkutan Sampah</p>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Warga</th>
                    <th>Petugas (Driver)</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pengangkutanList.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="adm-empty">— Belum ada pengajuan pengangkutan —</td>
                    </tr>
                  ) : (
                    pengangkutanList.map(p => (
                      <tr key={p.id}>
                        <td className="adm-name">{p.warga?.nama || "Tidak Dikenal"}</td>
                        <td className="adm-muted">{p.profiles?.nama || "Belum Ditugaskan"}</td>
                        <td><StatusBadge status={p.status} /></td>
                        <td>
                          <div className="adm-actions">
                            {p.status !== "selesai" && (
                              <button
                                onClick={() => verifikasi("pengangkutan", p.id, "selesai")}
                                className="adm-btn adm-btn-verify"
                              >
                                Set Selesai
                              </button>
                            )}
                            <button
                              onClick={() => hapusData("pengangkutan", p.id)}
                              className="adm-btn adm-btn-delete"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
