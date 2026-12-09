from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    if db.scalar(select(Matkul).where(Matkul.kode == "IF25-22099")) is None:
        db.add(Matkul(kode="IF25-22099", nama="Pemrograman Berbasis Objek", sks=3))
        db.commit()

    for m in db.scalars(select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)):
        print(m.kode, m.nama, m.sks)
