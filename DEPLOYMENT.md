# Deployment & Systems Architecture 🚀

> **Context**: This project is designed as a **Portfolio Masterpiece** to demonstrate advanced Backend, Security, and Microservices architecture. While currently configured for local orchestration (Docker Compose), it is architected with **Production Scalability** in mind.

---

## 1. Current Architecture (Local / Demo)

For demonstration and development, the system uses **Docker Compose** to orchestrate the entire microservices stack on a single host.

### Service Map
*   **Edge/WAF**: `security-watch-backend` (Java/Spring) intercepts all traffic on port `8080`.
*   **Analysis**: Offloads anomaly detection asynchronously to `ml-service` (Python/Flask) on port `5000`.
*   **Persistence**:
    *   **Hot Data**: Redis (Rate Limiting counters, <1ms latency).
    *   **Cold Data**: MongoDB (Forensic logs, persistent evidence).
*   **Visualization**: `security-watch-frontend` (React/Vite) consumes API data on port `5173`.

### Why this setup?
*   **Portability**: "Works on my machine" guarantees. One command (`docker-compose up`) starts the universe.
*   **Isolation**: Python ML dependencies never conflict with Java Backend environment.

---

## 2. Hypothetical Production Strategy (The "Real World" Plan)

If deploying to a production environment (AWS/GCP), I would transition from **Docker Compose** to **Kubernetes (K8s)** or Managed Services.

### 🏗️ Proposed Cloud Architecture

1.  **Ingress Layer (Load Balancer)**:
    *   AWS ALB or Nginx Ingress Controller terminates SSL/HTTPS.
    *   Routes traffic to the Java Backend Service.

2.  **WAF Layer (Scaling)**:
    *   The **Java Backend** is stateless. It can be horizontally scaled (ReplicaSet: 3+) behind the internal load balancer.
    *   **Why?**: Identifying attacks is CPU intensive; scaling replicas handles traffic spikes (DDoS).

3.  **Data Layer (Managed)**:
    *   **Redis**: Switch to **AWS ElastiCache** (Cluster Mode) for high-availability rate limiting.
    *   **MongoDB**: Switch to **MongoDB Atlas** for sharded log storage.

4.  **ML Sidecar Pattern**:
    *   The Python ML service can be deployed as a **Sidecar Container** in the same Pod as the Java WAF, or as a standalone Deployment.
    *   **Sidecar Benefit**: Ultra-low latency (localhost communication) for real-time inference.

---

## 3. Production Readiness Checklist

To take this from "Demo" to "Enterprise WAF", the following **Security & Ops** hardening steps would be required:

### 🛡️ Security Hardening
- [ ] **TLS Everywhere**: Enable mTLS between Microservices (Java <-> Python).
- [ ] **Secrets Management**: Replace `.env` files with **HashiCorp Vault** or **AWS Secrets Manager**.
- [ ] **Authentication**: Add OAuth2/OIDC (Keycloak or Auth0) to protect the Dashboard (currently public).

### ⚙️ Operational Excellence
- [ ] **Message Queues**: Decouple the ML Analysis using **Kafka** or **RabbitMQ**.
    *   *Current*: Synchronous HTTP calls.
    *   *Prod*: Fire-and-forget events to prevent the WAF from slowing down if ML is backed up.
- [ ] **CI/CD**: GitHub Actions pipeline to run `mvn test` and `npm test` before building Docker images.

---

## 4. How to Talk About This Project (Interview Tips)

**"Is this production ready?"**
> *"The logic and architecture are production-grade, but the infrastructure is optimized for portability. In a real-world scenario, I would decouple the ML service via a message queue like Kafka to ensure the WAF never adds latency to user requests, and offload the database to a managed provider."*

**"Why separate Java and Python?"**
> *"I used 'The Right Tool for the Job'. Java Spring Boot offers the best throughput and thread management for handling high-concurrency WAF traffic. Python has the richest ML ecosystem (Scikit-Learn). Docker allows them to coexist seamlessly."*
