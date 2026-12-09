"use client";
// TODO 3: textarea, tombol Ringkas (mati saat memuat), teks status dengan perkiraan waktu,
//         tombol Batalkan (AbortController), hasil berlabel "Dibuat AI" yang bisa diedit, pesan galat untuk 502
import { useRef, useState } from "react";

const API = "http://localhost:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [hasil, setHasil] = useState("");
  const [kategori, setKategori] = useState("");
  const [galat, setGalat] = useState("");
  const kendali = useRef(null);

  async function ringkas() {
    kendali.current = new AbortController();
    setMemuat(true);
    setGalat("");
    setHasil("");
    setKategori("");
    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kendali.current.signal,
      });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      setHasil(data.poin.map((p) => "- " + p).join("\n"));
      setKategori(data.kategori);
    } catch (e) {
      if (e.name === "AbortError") return;
      if (e.message === "422") setGalat("Teks harus 50 sampai 4900 karakter.");
      else if (e.message === "502") setGalat("Jawaban AI tidak sesuai format. Coba lagi.");
      else if (e.message === "503") setGalat("Layanan AI sedang tidak tersedia. Coba lagi nanti.");
      else setGalat("Gagal meringkas, server tidak bisa dihubungi. Coba lagi.");
    } finally {
      setMemuat(false);
    }
  }

  function batal() {
    kendali.current?.abort();
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>

      <textarea
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        rows={8}
        style={{ width: "100%" }}
        placeholder="Tempel pengumuman di sini, minimal 50 karakter"
      />
      <p>{teks.length} / 4900 karakter</p>

      <button onClick={ringkas} disabled={memuat || teks.length < 50}>
        Ringkas
      </button>{" "}
      {memuat && <button onClick={batal}>Batal</button>}

      {memuat && <p role="status">Meringkas, biasanya 5 sampai 60 detik...</p>}

      {galat && (
        <p role="alert" style={{ color: "crimson" }}>
          {galat}
        </p>
      )}

      {kategori && (
        <section style={{ marginTop: 16 }}>
          <p>
            <strong style={{ background: "#fde68a", padding: "2px 8px", borderRadius: 4 }}>
              Dibuat AI, periksa sebelum dipakai
            </strong>{" "}
            Kategori: <strong>{kategori}</strong>
          </p>
          <textarea
            value={hasil}
            onChange={(e) => setHasil(e.target.value)}
            rows={5}
            style={{ width: "100%" }}
          />
        </section>
      )}
    </main>
  );
}
