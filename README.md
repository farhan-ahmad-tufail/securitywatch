# SecurityWatch 🛡️
> **Intelligent Web Application Firewall & Traffic Forensics System**

**SecurityWatch** is a full-stack security dashboard that monitors HTTP traffic in real-time, detects attacks using both rule-based signatures and Machine Learning, and provides a powerful forensic replay interface for analyzing threats.

> [!IMPORTANT]
> **Disclaimer**: This tool is designed for **educational, research, and monitoring purposes**. While it detects real-world attacks, it is not a direct replacement for enterprise-grade WAFs (like Cloudflare or AWS WAF) in mission-critical production environments without further hardening.

---

## 📸 Dashboard Overview

> **Live Traffic Monitor**  
> Real-time visualization of incoming requests with immediate threat scoring and geolocation.
>
> ![SecurityWatch Dashboard Main View](docs/images/dashboard-main.png)

---

## 🧠 How SecurityWatch Works

SecurityWatch operates as a **WAF-style monitoring and detection layer** that analyzes HTTP traffic flowing to a web application.

### Request Flow
1.  **Traffic Interception**: Incoming HTTP requests are intercepted by the backend filter layer.
2.  **Analysis Engine**: Each request is analyzed in real-time:
    *   **Rule-Based Engine**: Matches regex signatures for known attacks (SQLi, XSS, Path Traversal).
    *   **ML Engine**: Asynchronously checks for statistical anomalies using an Isolation Forest model (Python).
3.  **Scoring & Classification**: Requests are assigned a risk score and classified (Normal / Suspicious / Attack).
4.  **Forensic Storage**: Events are stored in MongoDB for replay and deep analysis.
5.  **Visualization**: High-confidence threats are escalated to the Live Dashboard.

> ⚠️ **Operating Mode**: By default, SecurityWatch runs in **passive monitoring mode**, meaning it detects and logs threats but does not block traffic. This is ideal for active reconnaissance without risking false positives blocking legitimate users.

---

## 🚀 Key Features

### 1. Hybrid Detection Engine
Combines the speed of signature matching with the adaptability of Machine Learning.
*   **Signature Based**: Instantly catches known vectors like `UNION SELECT` (SQLi) or `<script>` (XSS).
*   **Anomaly Based (ML)**: Uses an **Isolation Forest** (Python/Scikit-Learn) to detect novel deviation patterns, ideal for catching zero-days or "low-and-slow" probing.

> **Forensic Evidence: SQL Injection**  
> Instant detection of `UNION`-based injection signatures.
>
> ![Forensic Replay UI - SQLi](docs/images/forensic-sqli.png)

### 2. Smart Visualization & UX
*   **Dynamic Color Coding**: Instant visual context (Purple=XSS, Pink=ML Anomaly, Red=Critical).
*   **Intelligent Payload Expansion**: Truncates long vectors for readability, expanding on click for deep inspection.
*   **Rate Limit Tracking**: Visualizes request bursts using Redis counters.

> **Forensic Evidence: ML Anomaly & Deep Inspection**  
> Detecting irregular traffic patterns using Unsupervised Learning (Isolation Forest).
>
> ![Forensic Replay UI - ML](docs/images/forensic-ml.png)
>
> *Detailed Payload Inspection (Click to Expand)*  
> ![Payload Inspection](docs/images/forensic-payload.png)

---

## 🌐 Real-World Integration

In a real-world deployment, SecurityWatch sits **behind** your load balancer or as a **sidecar** to your main application gateway:

1.  **Gateway/Filter**: The Java component acts as a reverse proxy or filter chain.
2.  **Analysis**: It asynchronously processes logs without adding significant latency to the main request.
3.  **Alerting**: The dashboard serves as the Security Operations Center (SOC) view for analysts.

---

## 🛠️ Technology Stack

*   **Backend**: Java 21 (Spring Boot), MongoDB (Logs), Redis (Rate Limiting).
*   **Frontend**: React (Vite), TailwindCSS v4, Lucide Icons.
*   **ML Service**: Python 3.10 (Flask, Scikit-learn, Pandas).
*   **Infrastructure**: Docker Compose.

---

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
