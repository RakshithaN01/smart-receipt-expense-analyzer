from flask import Blueprint, request, jsonify
from passlib.hash import bcrypt
import jwt, os
from datetime import datetime, timedelta
from models import SessionLocal, User

bp = Blueprint("auth", __name__, url_prefix="/api")
SECRET = os.getenv("SECRET_KEY", "devsecret")
JWT_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "12"))

def make_token(uid, email):
    payload = {
        "sub": uid,
        "email": email,
        "exp": datetime.utcnow() + timedelta(hours=JWT_HOURS),
        "iat": datetime.utcnow()
    }
    return jwt.encode(payload, SECRET, algorithm="HS256")

@bp.post("/register")
def register():
    db = SessionLocal()
    data = request.json or {}
    name = data.get("name","").strip()
    email = data.get("email","").lower().strip()
    password = data.get("password","")
    if not (name and email and password):
        return jsonify({"error":"Name, email, password required"}), 400
    if db.query(User).filter_by(email=email).first():
        return jsonify({"error":"Email already registered"}), 409
    user = User(name=name, email=email, password_hash=bcrypt.hash(password))
    db.add(user)
    db.commit()
    token = make_token(user.id, email)
    return jsonify({"token": token, "user":{"id":user.id,"name":user.name,"email":user.email}})

@bp.post("/login")
def login():
    db = SessionLocal()
    data = request.json or {}
    email = data.get("email","").lower().strip()
    password = data.get("password","")
    user = db.query(User).filter_by(email=email).first()
    if not user or not bcrypt.verify(password, user.password_hash):
        return jsonify({"error":"Invalid credentials"}), 401
    token = make_token(user.id, email)
    return jsonify({"token": token, "user":{"id":user.id,"name":user.name,"email":user.email}})
