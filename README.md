# SmartDine OS — Tikka House

A full-stack **Restaurant Table Ordering & Operations Platform** built with **FastAPI**, **React + Vite + Tailwind CSS + Framer Motion**, **SQLite**, **WebSockets**, and **AIML** (prank/anomaly detection & kitchen wait-time prediction).

![Tikka House Dashboard](customer-app/public/assets/royal-table-bg.png)

## Architecture

```text
samrthotel/
├── backend/         # FastAPI + SQLite + WebSockets + AIML + JWT Auth + Geofencing
├── customer-app/    # Guest-only QR Ordering UI (Port 5173)
└── staff-app/       # Staff-only Waiter, Kitchen, Billing & Owner Portals (Port 5174)
```

## Key Features

- **Location-First QR Gate:** High-precision `watchPosition` GPS verification, anti-VPN/proxy & spoof detection, 7-language switcher (`EN`, `ಕನ್ನಡ`, `हिन्दी`, `தமிழ்`, `తెలుగు`, `മലയാളം`, `मराठी`), and 4-digit table PIN fallback.
- **KOT-Only Customer Ordering:** Strict `ALL` / `VEG` / `NON-VEG` diet isolation with shared Beverages, Ice Cream & Desserts, interactive platter, 5-stage live KOT tracker, Call a Waiter, Free WiFi copy card, and post-meal 5-star review modal.
- **Waiter Approval Gate:** Orders route to the assigned waiter (`PENDING_WAITER_APPROVAL`) before releasing to the Kitchen Display System (`NEW` → `COOKING` → `READY`).
- **Owner Command Portal:** No-GPS login, live KPIs, table–waiter assignment, dynamic hotel location & geofence editor, menu stock control, and blocked VPN/spoof security alerts.

## Quick Start

### 1. Backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

### 2. Customer App (Port 5173)
```bash
cd customer-app
npm install
npm run dev
```

### 3. Staff App (Port 5174)
```bash
cd staff-app
npm install
npm run dev
```
