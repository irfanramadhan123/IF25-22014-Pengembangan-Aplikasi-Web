from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"], allow_methods=["*"], allow_headers=["*"])


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)


class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)
    id: int


def cari(db: Session, kode: str) -> Matkul | None:
    return db.scalar(select(Matkul).where(Matkul.kode == kode))


# TODO: GET /matkul dan POST /matkul memakai basis data (409 bila kode sudah ada)
@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(sks: int | None = None, batas: int = 14, db: Session = Depends(get_db)):
    q = select(Matkul).order_by(Matkul.id)
    if sks is not None:
        q = q.where(Matkul.sks == sks)
    return db.scalars(q.limit(batas)).all()


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str, db: Session = Depends(get_db)):
    m = cari(db, kode)
    if m is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    return m


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(data: MatkulIn, db: Session = Depends(get_db)):
    if cari(db, data.kode) is not None:
        raise HTTPException(status_code=409, detail="Kode sudah ada")
    m = Matkul(**data.model_dump())
    db.add(m)
    db.commit()
    db.refresh(m)
    return m


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, data: MatkulIn, db: Session = Depends(get_db)):
    m = cari(db, kode)
    if m is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    if data.kode != kode and cari(db, data.kode) is not None:
        raise HTTPException(status_code=409, detail="Kode sudah ada")
    for k, v in data.model_dump().items():
        setattr(m, k, v)
    db.commit()
    db.refresh(m)
    return m


@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    m = cari(db, kode)
    if m is None:
        raise HTTPException(status_code=404, detail="Mata kuliah tidak ditemukan")
    db.delete(m)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Mata kuliah masih dipakai di KRS")
