from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import declarative_base, sessionmaker, relationship
from datetime import datetime
import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///app.db")
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String(120))
    email = Column(String(255), unique=True, index=True)
    password_hash = Column(String(255))
    receipts = relationship("Receipt", back_populates="user", cascade="all, delete-orphan")

class Receipt(Base):
    __tablename__ = "receipts"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    vendor = Column(String(255))
    date = Column(String(40))  # store ISO date string for simplicity
    category = Column(String(100))
    amount = Column(Float)
    currency = Column(String(10), default="INR")
    raw_text = Column(Text)
    source = Column(String(50), default="ocr")  # ocr|sms|manual
    hash = Column(String(64), index=True)       # for dedupe against SMS/UPI
    created_at = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", back_populates="receipts")

def init_db():
    Base.metadata.create_all(engine)
