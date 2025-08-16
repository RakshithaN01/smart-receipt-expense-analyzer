# Smart Receipt & Expense Analyzer 🧾💡

An AI-Driven expense tracking system that scans receipts using OCR, digitizes & organizes expenses, and intelligently interprets your spendings. Built for individuals, students and small businesses – with a focus on Indian users (support for regional languages and bank SMS).

---

## 🚀 Project Overview

Smart Receipt & Expense Analyzer helps users:

✔ Scan paper receipts using OCR  
✔ Auto-extract Vendor, Amount, Date  
✔ Save to a digital vault (SQLite / MongoDB)  
✔ Categorize the expenses  
✔ Compare with Bank SMS to check validity  
✔ Generate PDF summaries of monthly expenses  
✔ NLP-based query system (e.g., “How much did I spend on food last month?”) (in-progress)  
✔ Offline-first PWA support

---

## ✅ Core Features

| Feature                     | Description |
|----------------------------|-------------|
| 🧾 OCR Receipt Scanning     | Extracts text from receipt images using Tesseract.js/EasyOCR |
| 📂 Digital Receipt Storage | Stores OCR results + meta in DB |
| 🔍 SMS/UPI Matching (AIML) | Parses bank SMS and cross-verifies with receipts |
| 📊 Expense Summary         | Generates PDF report of monthly/weekly spendings |
| 🧠 NLP Query System        | Users can ask natural-language questions (feature in progress) |
| 🌐 Multilingual OCR        | Regional language receipt parsing (Kannada, Hindi etc.) |
| 🔊 Voice Summary           | Text-to-speech summary (planned) |
| 📴 Offline Mode            | Progressive Web App (PWA) with offline support |

---

## 🧰 Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | HTML, CSS, JS (React + Vite) |
| Backend    | Flask (Python REST API) |
| OCR Engine | Tesseract.js / EasyOCR |
| DB         | SQLite (local) or MongoDB (optional) |
| Auth       | JWT (Token-based) |
| AI/NLP     | Regex parsing, spaCy / BERT planned |
| Export     | jsPDF (frontend) / ReportLab (backend) |
| Deployment | Vercel / Netlify (Frontend) & Render / Railway (Backend) |

---

## 🖼 Folder Structure
smart-receipt-expense-analyzer/ ├── backend/ │   ├── app.py │   ├── receipts.py │   ├── sms.py │   ├── nlp.py │   ├── models.py │   └── requirements.txt └── frontend/ ├── src/ │   ├── App.jsx │   ├── components/ │   │    ├── Uploader.jsx │   │    ├── Summary.jsx │   │    ├── SMS.jsx │   │    └── Query.jsx │   └── main.jsx ├── package.json └── public/

---

## 📦 How to Run (Development)

### Backend (Flask API)
```bash
cd backend
python3 -m venv venv
venv\Scripts\activate  # or source venv/bin/activate
pip install -r requirements.txt
python app.py 

Frontend (React + Vite)

cd frontend
npm install
npm run dev


---

Future Improvements

✅ Loyalty Points Tracker
✅ ML-based Category Prediction
✅ Voice-Based Report Playback
✅ Hindi/Kannada OCR Model Integration
✅ Deploy as Mobile App using React Native


---

🙋‍♂ Developers / Contributors

Your Name (Lead Developer, CSE Student)

Guided by: ChatGPT (Technical Guidance Bot 😉)



---

🏁 Final Note

This system combines OCR, NLP, and receipt matching with bank SMS — specially built for Indian financial habits & multi-language receipts. It also works offline-first for rural areas. Perfect solution for Innovex AIML demonstration. 🚀


---

> 💬 Feel free to explore, fork, or contribute!



---

