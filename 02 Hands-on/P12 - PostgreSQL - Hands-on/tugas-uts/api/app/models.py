from sqlalchemy import CheckConstraint, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(30), unique=True)

    items: Mapped[list["Item"]] = relationship(back_populates="kategori")


class Item(Base):
    __tablename__ = "item"
    __table_args__ = (CheckConstraint("tahun BETWEEN 2000 AND 2100", name="cek_tahun"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(100))
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id"))
    teknologi: Mapped[str] = mapped_column(String(100))
    tahun: Mapped[int]
    tautan: Mapped[str] = mapped_column(Text)

    kategori: Mapped[Kategori] = relationship(back_populates="items")
