from flask import Blueprint, request, jsonify
from functools import wraps
import jwt, os, hashlib
from models import SessionLocal, Receipt
from sqlalchemy import func

bp = Blueprint("receipts", __name__, url_prefix="/api")
SECRET = os.getenv("SECRET_KEY", "devsecret")

def require_auth(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        auth = request.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return jsonify({"error":"Missing token"}), 401
        token = auth.split(" ", 1)[1]
        try:
            payload = jwt.decode(token, SECRET, algorithms=["HS256"])
            request.user_id = int(payload["sub"])
        except Exception as e:
            return jsonify({"error":"Invalid token"}), 401
        return f(*args, **kwargs)
    return wrapper

def make_hash(vendor, date, amount):
    s = f"{vendor}|{date}|{amount}"
    return hashlib.sha256(s.encode()).hexdigest()

@bp.post("/receipts")
@require_auth
def create_receipt():
    import re

    db = SessionLocal()
    data = request.json or {}
    raw_text = data.get("raw_text") or ""
    source = data.get("source") or "ocr"

    # 🧠 BASIC PARSE FROM RAW TEXT
    # 1) Merchant - first line
    vendor = raw_text.split('\n')[0][:30] if raw_text else "Unknown"

    # 2) Amount - last number like 54.50
    numbers = re.findall(r"\d+\.\d{2}", raw_text)
    amount = float(numbers[-1]) if numbers else 0.0

    # 3) Date
    date_match = re.search(r"\d{2}[/-]\d{2}[/-]\d{4}", raw_text)
    date = date_match.group() if date_match else ""

    category = data.get("category") or "Uncategorized"
    currency = data.get("currency") or "INR"

    # --- Make the hash from parsed values ---
    h = data.get("hash") or make_hash(vendor, date, amount)

    # Duplicate logic
    exists = db.query(Receipt).filter_by(user_id=request.user_id, hash=h).first()
    is_duplicate = exists is not None

    # Save receipt
    rec = Receipt(
        user_id=request.user_id,
        vendor=vendor,
        date=date,
        category=category,
        amount=amount,
        currency=currency,
        raw_text=raw_text,
        source=source,
        hash=h
    )
    db.add(rec)
    db.commit()

    return jsonify({"id": rec.id, "duplicate": is_duplicate}), 200

@bp.get("/receipts")
@require_auth
def list_receipts():
    db = SessionLocal()
    rows = db.query(Receipt).filter_by(user_id=request.user_id).order_by(Receipt.created_at.desc()).all()
    return jsonify([{
        "id": r.id, "vendor": r.vendor, "date": r.date, "category": r.category,
        "amount": r.amount, "currency": r.currency, "raw_text": r.raw_text,
        "source": r.source, "hash": r.hash
    } for r in rows])

@bp.delete("/receipts/<int:rid>")
@require_auth
def delete_receipt(rid):
    db = SessionLocal()
    r = db.query(Receipt).filter_by(id=rid, user_id=request.user_id).first()
    if not r:
        return jsonify({"error":"Not found"}), 404
    db.delete(r)
    db.commit()
    return jsonify({"ok": True})

@bp.get("/summary")
@require_auth
def summary():
    db = SessionLocal()
    # category totals
    totals = db.query(Receipt.category, func.sum(Receipt.amount))\
        .filter(Receipt.user_id == request.user_id)\
        .group_by(Receipt.category).all()
    total_by_cat = {c: float(v) for c, v in totals}
    # monthly totals (YYYY-MM)
    monthly = {}
    rows = db.query(Receipt).filter_by(user_id=request.user_id).all()
    for r in rows:
        ym = (r.date[:7] if r.date else "unknown")
        monthly[ym] = monthly.get(ym, 0.0) + float(r.amount or 0)
    return jsonify({"byCategory": total_by_cat, "byMonth": monthly})
