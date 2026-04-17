# Insurly 🛡️
**Parametric Income Protection Platform for Gig Workers**

Insurly is an automated, AI-powered parametric insurance platform specifically designed for food delivery and gig workers. It provides weekly income replacement when extreme weather, civic disruptions, or severe air quality events make it unsafe or impossible to work.

## ✨ Features

- **Premium Glassmorphic UI**: A sleek, modern interface with vibrant dark mode styling, custom micro-animations, and dynamic visual interactions.
- **Dynamic Premium Calculator**: Live integration allowing workers to see exactly how their specific zone risk and earnings adjust their weekly insurance premium.
- **Automated Claim Simulation**: Features an AI Validator sequence that checks and validates geo-location data for instant claim approval.
- **Dedicated Admin Portal**: A secure, high-level control center designed for Insurers to monitor total liabilities, active policies, and flag fraudulent geo-spoofing attempts.

## 🚀 Getting Started

The platform runs as a complete microservices stack via Docker Compose.

### Prerequisites
Make sure you have [Docker](https://www.docker.com/) and Docker Compose installed on your system.

### Running the Application

There is a provided batch script, or you can run docker-compose directly:

```bash
docker-compose up --build -d
```
*(Or simply double-click `run.bat` on Windows)*

### Available Environments

Once started, the services are bound to the following local ports:

- **Main Web App / Frontend**: [http://localhost:3000](http://localhost:3000)
- **Node.js API Backend**: http://localhost:5000
- **Python ML/Fraud Service**: http://localhost:8000
- **PostgreSQL Database**: localhost:5432

## 🔐 Platform Access

By default, the platform uses a unified Login gateway:

- **Standard User Flow**: Enter any generic credentials (e.g., Username: `rahul`, Password: `password`) to access the main worker Dashboard, Onboarding, and Claims features.
- **Admin Command Center**: To access the Insurer analytics and fraud-review dashboard, enter:
  - **Username**: `admin`
  - **Password**: `admin123`

## 🛠️ Technology Stack
- **Frontend**: React.js + Vite (Custom Vanilla CSS Design System)
- **Backend**: Node.js + Express
- **Database**: PostgreSQL (Auto-seeded)
- **ML Service**: Python
