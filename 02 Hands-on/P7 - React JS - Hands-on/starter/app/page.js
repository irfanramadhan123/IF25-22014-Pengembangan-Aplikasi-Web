// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API = "http://localhost:8000/matkul";
const FORM_KOSONG = { kode: "", nama: "", sks: "" };

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [gagal, setGagal] = useState("");
  const [form, setForm] = useState(FORM_KOSONG);
  const [galat, setGalat] = useState({});
  const [pesan, setPesan] = useState("");

  async function muat() {
    setMemuat(true);
    setGagal("");
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error(`Status ${res.status}`);
      setMatkul(await res.json());
    } catch (e) {
      console.error("Gagal mengambil data:", e);
      setGagal("Gagal memuat data dari API.");
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muat();
  }, []);

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setGalat({});
    setPesan("");

    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sks: form.sks === "" ? "" : Number(form.sks) }),
    });
    const data = await res.json().catch(() => ({}));

    if (res.status === 201) {
      setPesan("Mata kuliah tersimpan");
      setForm(FORM_KOSONG);
      muat();
    } else if (res.status === 422) {
      const g = {};
      for (const item of data.detail) g[item.loc[1]] = item.msg;
      setGalat(g);
    } else {
      setPesan(typeof data.detail === "string" ? data.detail : `Gagal (status ${res.status})`);
    }
  }

  function kolom(nama, label, type = "text") {
    return (
      <div>
        <label>
          {label}
          <br />
          <input name={nama} type={type} value={form[nama]} onChange={ubah} />
        </label>
        {galat[nama] && <p style={{ color: "crimson", margin: "4px 0 0" }}>{galat[nama]}</p>}
      </div>
    );
  }

  return (
    <main>
      <h1>Mata kuliah</h1>

      {memuat && <p>Memuat...</p>}
      {gagal && <p>{gagal}</p>}
      {matkul.map((m) => (
        <KartuMatkul key={m.kode} kode={m.kode} nama={m.nama} sks={m.sks} />
      ))}

      <h2>Tambah mata kuliah</h2>
      <form onSubmit={kirim} noValidate>
        {kolom("kode", "Kode (IF00-00000)")}
        {kolom("nama", "Nama")}
        {kolom("sks", "SKS", "number")}
        <button type="submit">Simpan</button>
      </form>
      {pesan && <p>{pesan}</p>}
    </main>
  );
}
