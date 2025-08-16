from flask import Blueprint, request, jsonify
from receipts import require_auth
from models import SessionLocal, Receipt
import re
from datetime import datetime, timedelta

bp = Blueprint("nlp", __name__, url_prefix="/api")

def parse_timeframe(q):
    ql = q.lower()
    today = datetime.today()
    if "last month" in ql:
        first = (today.replace(day=1) - timedelta(days=1)).replace(day=1)
        last = (today.replace(day=1) - timedelta(days=1))
        return first.strftime("%Y-%m-%d"), last.strftime("%Y-%m-%d")
    if "this month" in ql:
        first = today.replace(day=1).strftime("%Y-%m-%d")
        last = today.strftime("%Y-%m-%d")
        return first, last
    if "last week" in ql:
        start = today - timedelta(days=today.weekday()+7)
        end = start + timedelta(days=6)
        return start.strftime("%Y-%m-%d"), end.strftime("%Y-%m-%d")
    if "this week" in ql:
        start = today - timedelta(days=today.weekday())
        end = start + timedelta(days=6)
        return start.strftime("%Y-%m-%d"), end.strftime("%Y-%m-%d")
    # default: all time
    return "0000-01-01", "9999-12-31"

def detect_category(q):
    cats = {
        "food": ["food","restaurant","dining","grocer","grocery","swiggy","zomato"],
        "travel": ["travel","uber","ola","flight","train","bus","fuel","petrol","diesel"],
        "shopping": ["shopping","amazon","flipkart","myntra","store"],
        "utilities": ["electric","water","gas","internet","recharge","mobile"],
        "health": ["medical","pharmacy","hospital","clinic"],
    }
    ql = q.lower()
    for cat, kws in cats.items():
        if any(k in ql for k in kws):
            return cat
    return None

@bp.post("/query")
@require_auth
def query():
    db = SessionLocal()
    data = request.json or {}
    q = data.get("q","")
    start, end = parse_timeframe(q)
    cat = detect_category(q)
    rows = db.query(Receipt).filter(Receipt.user_id==request.user_id).all()

    def in_range(d):
        if not d: return True
        try:
            return start <= d <= end
        except:
            return True

    total = 0.0
    matches = []
    for r in rows:
        if not in_range(r.date): continue
        if cat and r.category.lower() != cat: 
            continue
        matches.append(r)
        total += float(r.amount or 0)

    if re.search(r"how\s+much|total|sum", q.lower()):
        return jsonify({"answer": f"{total:.2f}", "currency":"INR", "count": len(matches)})
    if re.search(r"highest|biggest|largest", q.lower()):
        if not matches:
            return jsonify({"answer":"No receipts found"})
        mx = sorted(matches, key=lambda x: x.amount or 0, reverse=True)[0]
        return jsonify({"answer": f"Highest was {mx.amount} at {mx.vendor} on {mx.date}", "id": mx.id})
    # default: list
    return jsonify({"answer": f"{len(matches)} receipts matched", "items":[{"vendor":m.vendor,"amount":m.amount,"date":m.date,"category":m.category} for m in matches]})
