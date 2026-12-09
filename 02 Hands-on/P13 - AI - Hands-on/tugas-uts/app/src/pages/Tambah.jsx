import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useKoleksi from "../hooks/useKoleksi.js";
import "./Tambah.css";

const API = "http://localhost:8000";

const AWAL = {
  judul: "",
  kategori: "Website",
  teknologi: "",
  tahun: "",
  tautan: "",
};

export default function Tambah() {
  const { tambah } = useKoleksi();
  const navigate = useNavigate();
  const [form, setForm] = useState(AWAL);
  const [galat, setGalat] = useState("");
  const [memuatAI, setMemuatAI] = useState(false);
  const [saranAI, setSaranAI] = useState(null);
  const [galatAI, setGalatAI] = useState("");
  const kendali = useRef(null);

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const sarankan = async () => {
    kendali.current = new AbortController();
    setMemuatAI(true);
    setGalatAI("");
    setSaranAI(null);
    try {
      const r = await fetch(`${API}/saran-kategori`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ judul: form.judul, teknologi: form.teknologi }),
        signal: kendali.current.signal,
      });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      setSaranAI(data);
      if (data.yakin >= 0.6) setForm((f) => ({ ...f, kategori: data.kategori }));
    } catch (e) {
      if (e.name === "AbortError") return;
      if (e.message === "422") setGalatAI("Isi judul minimal 3 karakter dulu.");
      else if (e.message === "502") setGalatAI("Jawaban AI tidak sesuai format. Coba lagi.");
      else if (e.message === "503") setGalatAI("Layanan AI sedang tidak tersedia. Pilih kategori sendiri.");
      else setGalatAI("Gagal menghubungi server. Coba lagi.");
    } finally {
      setMemuatAI(false);
    }
  };

  const batal = () => kendali.current?.abort();

  const simpan = (e) => {
    e.preventDefault();
    if (form.judul.trim().length < 3) {
      setGalat("Judul wajib diisi, minimal 3 karakter.");
      return;
    }
    tambah({ ...form, judul: form.judul.trim() });
    navigate("/koleksi");
  };

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1 className="judul-tambah">Tambah Portofolio</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="teknologi">Teknologi</label>
      <input
        id="teknologi" name="teknologi" value={form.teknologi} onChange={ubah}/>

      <label htmlFor="kategori">Kategori</label>
      <select
        id="kategori"
        name="kategori"
        value={form.kategori}
        onChange={ubah}
      >
        <option>Website</option>
        <option>Desain</option>
        <option>Aplikasi</option>
      </select>

      <div className="saran-ai">
        <button type="button" onClick={sarankan} disabled={memuatAI || form.judul.trim().length < 3}>
          Sarankan kategori (AI)
        </button>
        {memuatAI && (
          <button type="button" className="tombol-batal" onClick={batal}>
            Batal
          </button>
        )}
      </div>
      {memuatAI && <p role="status">Meminta saran AI, biasanya 5 sampai 60 detik...</p>}
      {galatAI && <p role="alert">{galatAI}</p>}
      {saranAI && saranAI.yakin >= 0.6 && (
        <p className="label-ai">
          Dibuat AI: <strong>{saranAI.kategori}</strong> (yakin {Math.round(saranAI.yakin * 100)}%). Periksa dan ubah bila keliru.
        </p>
      )}
      {saranAI && saranAI.yakin < 0.6 && (
        <p className="label-ai">
          AI kurang yakin (tebakan {saranAI.kategori}, {Math.round(saranAI.yakin * 100)}%). Silakan pilih kategori sendiri.
        </p>
      )}

      <label htmlFor="tahun">Tahun</label>
      <input
        id="tahun" name="tahun" type="number" value={form.tahun} onChange={ubah}/>
      <label htmlFor="tautan">Tautan</label>
      <input
        id="tautan" name="tautan" type="url" value={form.tautan} onChange={ubah}/>

      <button type="submit">Simpan</button>
    </form>
  );
}
