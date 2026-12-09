import json
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Item, Kategori

data = json.loads((Path(__file__).parent.parent / "app" / "public" / "data" / "koleksi.json").read_text(encoding="utf-8"))

with Session(engine) as db:
    if db.scalar(select(Item).limit(1)) is None:
        for d in data:
            kat = db.scalar(select(Kategori).where(Kategori.nama == d["kategori"]))
            if kat is None:
                kat = Kategori(nama=d["kategori"])
                db.add(kat)
                db.flush()
            db.add(Item(judul=d["judul"], kategori=kat, teknologi=d["teknologi"], tahun=d["tahun"], tautan=d["tautan"]))
        db.commit()
    for i in db.scalars(select(Item).order_by(Item.id)):
        print(i.id, i.judul, i.kategori.nama)
