# SecurityWatch 🛡️
> **Intelligent Web Application Firewall & Traffic Forensics System**

**SecurityWatch** is a full-stack security dashboard that monitors HTTP traffic in real-time, detects attacks using both rule-based signatures and Machine Learning, and provides a powerful forensic replay interface for analyzing threats.

![Dashboard Preview](frontend/public/dashboard-preview.png)
*(Note: Add a screenshot here)*

## 🚀 Key Features

*   **Real-Time Traffic Monitoring**: Live visualization of incoming HTTP requests with immediate threat scoring.
*   **Hybrid Detection Engine**:
    *   **Signature Based**: SQL Injection (SQLi), Cross-Site Scripting (XSS), Path Traversal.
    *   **Anomaly Based (ML)**: Uses Python `scikit-learn` (Isolation Forest) to detect novel patterns and "low-and-slow" attacks.
*   **Forensic Replay System**: "DVR-like" timeline to step through attack chains, inspect payloads, and understand attacker velocity.
*   **Smart UX**:
    *   Dynamic Color Coding (Purple for XSS, Pink for ML, Red for Critical).
    *   Intelligent Payload Expansion for analyzing long attack vectors.
    *   Rate Limiting visualization (Redis-backed).

## 🛠️ Technology Stack

*   **Backend**: Java 21 (Spring Boot), MongoDB (Logs), Redis (Rate Limiting).
*   **Frontend**: React (Vite), TailwindCSS v4, Lucide Icons.
*   **ML Service**: Python 3.10 (Flask, Scikit-learn, Pandas).
*   **Infrastructure**: Docker Compose.

## 📦 Installation & Setup

### Prerequisites
*   Docker & Docker Compose
*   Java JDK 21+
*   Node.js 18+
*   Python 3.10+

### 1. Infrastructure (Database)
Start MongoDB and Redis:
```bash
docker-compose up -d
```

### 2. Backend (Spring Boot)
Run the Java API server:
```bash
# Windows
./mvnw.cmd spring-boot:run
# Linux/Mac
./mvnw spring-boot:run
```
*Server runs on: `http://localhost:8080`*

### 3. ML Service (Python)
Install dependencies and start the Flask service:
```bash
cd ml-service
# Create venv (Optional but recommended)
python -m venv venv
./venv/Scripts/activate # Windows
pip install -r requirements.txt
python app.py
```
*Service runs on: `http://localhost:5000`*

### 4. Frontend (React)
Start the dashboard:
```bash
cd frontend
npm install
npm run dev
```
*UI runs on: `http://localhost:5173`*

## 🧪 Simulation
Generate test traffic (Normal + Attacks) using the included script:
```powershell
./simulate_traffic.ps1
```

## 📂 Project Structure

```
security-watch/
├── src/                  # Java Spring Boot Backend
├── frontend/             # React Application
├── ml-service/           # Python Flask Anomaly Detection
├── docker-compose.yml    # Database Config
└── simulate_traffic.ps1  # Traffic Generator
```

## 📝 License
MIT License.
