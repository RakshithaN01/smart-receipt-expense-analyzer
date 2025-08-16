from flask import Blueprint, request, jsonify
from receipts import require_auth, make_hash
from models import SessionLocal, Receipt
import re

bp = Blueprint("sms", __name__, url_prefix="/api")

# Very simple Indian bank/UPI style extractors
AMOUNT_RE = re.compile(r'(?i)(inr|rs\.?)\s*([0-9]+(?:\.[0-9]{1,2})?)')
UPI_RE = re.compile(r'(?i)\bupi\b|\bimps\b|\bneft\b|\btxn\b')
VENDOR_RE = re.compile(r'(?i)at\s+([A-Za-z0-9 &._-]{2,50})')
DATE_RE = re.compile(r'(?i)(\d{4}-\d{2}-\d{2})')

@bp.post("/sms")
@require_auth
def parse_sms():
    db = SessionLocal()
    data = request.json or {}
    text = data.get("text","")
    amount = None; vendor = "Unknown"; date = ""
    m = AMOUNT_RE.search(text)
    if m: amount = float(m.group(2))
    v = VENDOR_RE.search(text)
    if v: vendor = v.group(1).strip()
    d = DATE_RE.search(text)
    if d: date = d.group(1)

    category = "Uncategorized"
    tl = text.lower()
    if "swiggy" in tl or "zomato" in tl: category="food"
    if "uber" in tl or "ola" in tl: category="travel"
    if "amazon" in tl or "flipkart" in tl: category="shopping"

    if amount is None:
        return jsonify({"parsed": False, "error":"Could not find amount"}), 400

    h = make_hash(vendor, date, amount)
    dup = db.query(Receipt).filter_by(user_id=request.user_id, hash=h).first()
    if dup:
        return jsonify({"duplicate":True, "hash":h, "id": dup.id})

    rec = Receipt(user_id=request.user_id, vendor=vendor, date=date, category=category,
                  amount=amount, raw_text=text, source="sms", hash=h)
    db.add(rec); db.commit()
    return jsonify({"parsed": True, "id": rec.id, "hash": h, "amount": amount, "vendor": vendor, "date": date, "category": category})
