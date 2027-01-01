# SmartDine OS — Tikka House

A production-hardened **4-App Restaurant Table Ordering & Operations Platform** built with **FastAPI**, **React + Vite + Tailwind CSS + Framer Motion**, **SQLite WAL / PostgreSQL**, **Redis**, **WebSockets**, and **8 AI/ML Modules**.

![Tikka House Dashboard](customer-app/public/assets/royal-table-bg.png)

## 4-App Architecture

```text
samrthotel/
├── backend/         # FastAPI + SQLite WAL / Postgres + Redis + AI/ML + WebSockets (Port 8000)
├── customer-app/    # Guest QR Table Ordering UI (Port 5173)
├── staff-app/       # Staff-only Waiter, Kitchen & Billing Portals (Port 5174)
└── owner-app/       # Standalone Owner Command Center — No GPS Required (Port 5175)
```

## How It Works (End-to-End Flow)

```mermaid
flowchart LR
    A[Guest Scans Table QR] --> B[LocationGate: GPS + Anti-VPN]
    B -->|Verified| C[ORDER FOOD + AI Waiter / Budget Thali]
    C -->|Draft Cart| D[Submit Order: PENDING_WAITER_APPROVAL]
    D -->|WebSocket| E[Waiter Portal: Approve / Reject]
    E -->|Approved| F[Kitchen Display: NEW -> PREPARING -> READY -> SERVED]
    F -->|Live Sync| C
    F --> G[Billing Desk: GST & Settlement]
    H[Owner App: Port 5175] -->|No GPS| I[Menu Prices, Photos, Combos, Staff & AI Insights]
```

## Quick Start

### 1. Backend (Port `8000`)
```powershell
cd backend
pip install -r requirements.txt
python -m ai.trainer --force
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Customer App (Port `5173`)
```powershell
cd customer-app
npm install
npm run dev
```

### 3. Staff App (Port `5174`)
```powershell
cd staff-app
npm install
npm run dev
```

### 4. Owner App (Port `5175`)
```powershell
cd owner-app
npm install
npm run dev
```
