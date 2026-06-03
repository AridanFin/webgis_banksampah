import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import Map from "../components/Map";

function StatusBadge({ status }) {
  let cls = "tr-badge tr-badge-danger";

  if (status) {
    const s = status.toLowerCase();

    if (s === "selesai" || s === "sudah")
      cls = "tr-badge tr-badge-success";
    else if (s === "proses" || s === "menunggu")
      cls = "tr-badge tr-badge-warning";
  }

  return <span className={cls}>{status || "belum"}</span>;
}

export default function Transporter() {
  const [tab, setTab] = useState("peta");
  const [wargaList, setWargaList] = useState([]);
  const [pengangkutanList, setPengangkutanList] = useState([]);
  const [myId, setMyId] = useState(null);

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const fetchData = async (tid) => {
    try {
      // 1. Ambil semua warga untuk peta
      const { data: warga, error: ew } = await supabase
        .from("warga")
        .select("*, pembayaran(status), pengangkutan(status)");
      if (ew) {
        console.error("Warga error:", ew);
        alert("Gagal ambil warga: " + ew.message);
      } else {
        setWargaList(warga || []);
      }

      // 2. Ambil tugas pengangkutan milik saya
      const { data: angkut, error: ea } = await supabase
        .from("pengangkutan")
        .select("*, warga(*)")
        .eq("transporter_id", tid || myId)
        .order("id", { ascending: false });
      if (ea) {
        console.error("Tugas error:", ea);
        alert("Gagal ambil tugas: " + ea.message);
      } else {
        setPengangkutanList(angkut || []);
      }
    } catch (err) {
      console.error("General error:", err);
    }
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setMyId(user.id);
        fetchData(user.id);
      }
    });
  }, []);

  const updateStatus = async (id, status) => {
    const { error } = await supabase.from("pengangkutan").update({ status }).eq("id", id);
    if (error) alert(error.message);
    else fetchData();
  };

  // Fungsi untuk buka rute di Google Maps
  const bukaRute = (loc) => {
    if (!loc) return alert("Lokasi tidak tersedia");
    let lat, lng;

    // Jika formatnya Hex (WKB)
    if (typeof loc === "string" && /^[0-9A-F]{30,}$/i.test(loc)) {
      try {
        const hex = loc;
        const bytes = new Uint8Array(hex.match(/.{1,2}/g).map(b => parseInt(b, 16)));
        const view = new DataView(bytes.buffer);
        // Cek prefix SRID 4326 (0101000020E6100000)
        if (hex.startsWith("0101000020E6100000")) {
          lng = view.getFloat64(9, true);
          lat = view.getFloat64(17, true);
        } else if (hex.startsWith("0101000000")) {
          lng = view.getFloat64(5, true);
          lat = view.getFloat64(13, true);
        }
      } catch (e) {
        console.error(e);
      }
    } 
    // Jika formatnya String (WKT)
    else if (typeof loc === "string") {
      const m = loc.match(/POINT\s*\(\s*([^ ]+)\s+([^ )]+)\s*\)/i);
      if (m) {
        lng = m[1];
        lat = m[2];
      }
    } 
    // Jika formatnya GeoJSON
    else if (loc.coordinates) {
      lng = loc.coordinates[0];
      lat = loc.coordinates[1];
    }
    
    if (lat && lng) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, "_blank");
    } else {
      alert("Format lokasi tidak dikenali");
    }
  };

  const getBadgeClass = (status) => {
    if (!status) return "badge badge-danger";
    const sLower = status.toLowerCase();
    if (sLower === "selesai" || sLower === "sudah") return "badge badge-success";
    if (sLower === "proses" || sLower === "menunggu") return "badge badge-warning";
    return "badge badge-danger";
  };

  return (
  <div className="adm-root">

    <header className="adm-header">
      <div className="adm-header-left">
        <div className="adm-logo-dot" />
        <div>
          <p className="adm-title">Transporter Dashboard</p>
          <p className="adm-subtitle">Sistem Pengangkutan Sampah</p>
        </div>
      </div>

      <button onClick={logout} className="adm-btn-logout">
        Keluar
      </button>
    </header>

    <nav className="adm-tabs">
      <button
        className={`adm-tab ${tab === "peta" ? "active" : ""}`}
        onClick={() => setTab("peta")}
      >
        Peta
      </button>

      <button
        className={`adm-tab ${tab === "warga" ? "active" : ""}`}
        onClick={() => setTab("warga")}
      >
        Data Warga
      </button>

      <button
        className={`adm-tab ${tab === "tugas" ? "active" : ""}`}
        onClick={() => setTab("tugas")}
      >
        Tugas Saya
      </button>
    </nav>

    <main className="adm-content">

      {tab === "peta" && (
        <div className="adm-card">
          <p className="adm-card-title">
            Peta Lokasi Warga
          </p>

          <Map data={wargaList} />
        </div>
      )}

      {tab === "warga" && (
        <div className="adm-card">

          <p className="adm-card-title">
            Daftar Warga Untuk Pengangkutan
          </p>

          <div className="adm-table-wrap">
            <table className="adm-table">

              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Alamat</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {wargaList.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="adm-empty">
                      — Tidak ada data warga —
                    </td>
                  </tr>
                ) : (
                  wargaList.map((w) => (
                    <tr key={w.id}>

                      <td className="adm-name">
                        {w.nama}
                      </td>

                      <td className="adm-muted">
                        {w.alamat || "-"}
                      </td>

                      <td>
                        <div className="adm-actions">

                          <button
                            className="adm-btn adm-btn-verify"
                            onClick={() => {
                              supabase
                                .from("pengangkutan")
                                .insert({
                                  warga_id: w.id,
                                  transporter_id: myId,
                                  status: "proses",
                                })
                                .then(() => fetchData());
                            }}
                          >
                            Ambil Tugas
                          </button>

                          <button
                            className="adm-btn adm-btn-delete"
                            onClick={() => bukaRute(w.location)}
                          >
                            Google Maps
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

      {tab === "tugas" && (
        <div className="adm-card">

          <p className="adm-card-title">
            Tugas Saya
          </p>

          <div className="adm-table-wrap">
            <table className="adm-table">

              <thead>
                <tr>
                  <th>Warga</th>
                  <th>Alamat</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {pengangkutanList.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="adm-empty">
                      — Belum ada tugas —
                    </td>
                  </tr>
                ) : (
                  pengangkutanList.map((p) => (
                    <tr key={p.id}>

                      <td className="adm-name">
                        {p.warga?.nama}
                      </td>

                      <td className="adm-muted">
                        {p.warga?.alamat || "-"}
                      </td>

                      <td>
                        <StatusBadge status={p.status} />
                      </td>

                      <td>
                        <div className="adm-actions">

                          {p.status === "proses" && (
                            <button
                              className="adm-btn adm-btn-verify"
                              onClick={() =>
                                updateStatus(
                                  p.id,
                                  "selesai"
                                )
                              }
                            >
                              Selesai
                            </button>
                          )}

                          <button
                            className="adm-btn adm-btn-delete"
                            onClick={() =>
                              bukaRute(
                                p.warga?.location
                              )
                            }
                          >
                            Peta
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