from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os

from models import init_db
from auth import bp as auth_bp
from receipts import bp as receipts_bp
from nlp import bp as nlp_bp
from sms import bp as sms_bp

load_dotenv()
init_db()

app = Flask(__name__)
CORS(app, supports_credentials=True)

@app.get("/api/health")
def health():
    return jsonify({"ok": True})

app.register_blueprint(auth_bp)
app.register_blueprint(receipts_bp)
app.register_blueprint(nlp_bp)
app.register_blueprint(sms_bp)

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5001"))
    app.run(host="0.0.0.0", port=port, debug=True)
