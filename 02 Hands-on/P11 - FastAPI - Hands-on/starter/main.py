from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"id": 1, "kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"id": 2, "kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"id": 3, "kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"id": 4, "kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]

@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}

@app.get("/halo/{nama}")
def halo(nama: str):
    return {"pesan": f"Halo, {nama}!"}

# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A)
@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: int = 14):
    hasil = [m for m in DATA if sks is None or m["sks"] == sks]
    return hasil[:batas]

# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}")
def detail_matkul(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")

# TODO 3: model MatkulIn dan POST /matkul (201, 409 bila kode sudah ada)
class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(MatkulIn):
    id: int


def cari(kode: str) -> dict | None:
    return next((m for m in DATA if m["kode"] == kode), None)


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(m: MatkulIn):
    if cari(m.kode) is not None:
        raise HTTPException(status_code=409, detail="Kode sudah ada")
    id_baru = max((d["id"] for d in DATA), default=0) + 1
    baru = {"id": id_baru, **m.model_dump()}
    DATA.append(baru)
    return baru

# TODO 4: PUT /matkul/{kode} dan DELETE /matkul/{kode} (204)
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, m: MatkulIn):
    lama = cari(kode)
    if lama is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    if m.kode != kode and cari(m.kode) is not None:
        raise HTTPException(status_code=409, detail="Kode sudah ada")
    lama.update(m.model_dump())
    return lama


@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str):
    lama = cari(kode)
    if lama is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    DATA.remove(lama)

# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000
