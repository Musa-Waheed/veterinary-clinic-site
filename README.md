<<<<<<< HEAD
# 🐾 PawCare Veterinary Clinic — Full Stack Website

A fully responsive, production-ready veterinary clinic website with Node.js/Express backend.

---

## Project Structure

```
pawcare/
├── public/
│   ├── index.html        ← Main HTML (all sections)
│   ├── css/
│   │   └── style.css     ← Fully responsive styles
│   └── js/
│       └── main.js       ← Nav, scroll, form validation & API calls
├── data/
│   └── appointments.json ← Auto-created JSON database
├── server.js             ← Express backend
├── package.json
└── README.md
```

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
npm start
# or for auto-reload:
npm run dev
```

### 3. Open in browser
```
http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/appointments` | Book a new appointment |
| GET | `/api/appointments` | List all appointments |
| GET | `/api/appointments/:id` | Get single appointment |
| PATCH | `/api/appointments/:id/status` | Update status |
| DELETE | `/api/appointments/:id` | Delete appointment |
| GET | `/api/stats` | Dashboard statistics |

### POST /api/appointments — Request Body

```json
{
  "name": "Sarah Ahmed",
  "phone": "+92 300 123 4567",
  "email": "sarah@example.com",
  "petName": "Max",
  "petType": "Dog",
  "service": "Wellness Exam",
  "date": "2026-05-01",
  "notes": "Annual checkup needed"
}
```

### PATCH /api/appointments/:id/status — Request Body

```json
{ "status": "confirmed" }
```

Valid statuses: `pending` | `confirmed` | `cancelled` | `completed`

---

## Responsive Breakpoints

| Breakpoint | Layout |
|------------|--------|
| ≥ 1025px | Full desktop — side-by-side hero, 3-col grids |
| 769–1024px | Tablet — stacked hero, 2-col grids |
| 481–768px | Mobile — single column, hamburger menu |
| ≤ 480px | Small mobile — compact typography |

---

## Features

- **Responsive design** — works on all screen sizes
- **Hamburger menu** — animated slide-in drawer on mobile
- **Scroll reveal** — elements animate in as you scroll
- **Active nav links** — highlights current section
- **Form validation** — client-side with clear error messages
- **REST API** — full CRUD for appointments
- **JSON database** — file-based, no setup required
- **SPA routing** — Express serves index.html for all routes

---

## Production Upgrade Path

For a production deployment, swap the JSON database for a real database:

```bash
# PostgreSQL
npm install pg

# MongoDB
npm install mongoose

# SQLite (lightweight)
npm install better-sqlite3
```

Add environment variables:
```env
PORT=3000
DATABASE_URL=your_db_connection_string
NODE_ENV=production
```
