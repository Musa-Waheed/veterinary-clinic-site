/**
 * PawCare Veterinary Clinic — Express Backend
 * Run: npm install && node server.js
 * Visit: http://localhost:3000
 */

const express    = require('express');
const path       = require('path');
const fs         = require('fs');
const { v4: uuid } = require('uuid');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Simple request logger
app.use((req, res, next) => {
  const ts = new Date().toISOString();
  console.log(`[${ts}] ${req.method} ${req.url}`);
  next();
});

// ── DATA FILE (JSON "database") ───────────────────────────────────────────────
const DB_FILE = path.join(__dirname, 'data', 'appointments.json');
function readDB() {
  if (!fs.existsSync(DB_FILE)) { fs.writeFileSync(DB_FILE, '[]'); return []; }
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch { return []; }
}
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ── VALIDATION HELPERS ────────────────────────────────────────────────────────
const VALID_PET_TYPES = ['Dog','Cat','Bird','Rabbit','Reptile','Other'];
const VALID_SERVICES  = ['Wellness Exam','Diagnostics','Dental Care','Surgery','Emergency','Rehabilitation'];

function validateAppointment(body) {
  const errors = [];
  const { name, phone, email, petType, service, date } = body;

  if (!name || name.trim().length < 2)
    errors.push('Name must be at least 2 characters.');
  if (!phone || !/^[\d\s\+\-\(\)]{7,}$/.test(phone.trim()))
    errors.push('Invalid phone number.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.push('Invalid email address.');
  if (!petType || !VALID_PET_TYPES.includes(petType))
    errors.push('Invalid pet type.');
  if (!service || !VALID_SERVICES.includes(service))
    errors.push('Invalid service.');
  if (!date)
    errors.push('Appointment date is required.');
  else {
    const chosen = new Date(date);
    const today  = new Date(); today.setHours(0,0,0,0);
    if (isNaN(chosen) || chosen <= today)
      errors.push('Please choose a future date.');
  }
  return errors;
}

// ── ROUTES ───────────────────────────────────────────────────────────────────

// GET /api/health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), service: 'PawCare API' });
});

// POST /api/appointments — book a new appointment
app.post('/api/appointments', (req, res) => {
  const errors = validateAppointment(req.body);
  if (errors.length) {
    return res.status(400).json({ success: false, errors });
  }

  const appt = {
    id:        uuid(),
    createdAt: new Date().toISOString(),
    status:    'pending',
    name:      req.body.name.trim(),
    phone:     req.body.phone.trim(),
    email:     req.body.email.trim().toLowerCase(),
    petName:   (req.body.petName || '').trim(),
    petType:   req.body.petType,
    service:   req.body.service,
    date:      req.body.date,
    notes:     (req.body.notes || '').trim(),
  };

  const db = readDB();
  db.push(appt);
  writeDB(db);

  console.log(`[APPT] New booking: ${appt.name} — ${appt.service} on ${appt.date}`);

  res.status(201).json({
    success: true,
    message: 'Appointment booked successfully.',
    appointment: { id: appt.id, date: appt.date, service: appt.service },
  });
});

// GET /api/appointments — list all (admin)
app.get('/api/appointments', (req, res) => {
  const db = readDB();
  // Optional filter by date or status
  let result = [...db];
  if (req.query.status) result = result.filter(a => a.status === req.query.status);
  if (req.query.date)   result = result.filter(a => a.date === req.query.date);
  res.json({ success: true, count: result.length, appointments: result });
});

// GET /api/appointments/:id — single appointment
app.get('/api/appointments/:id', (req, res) => {
  const appt = readDB().find(a => a.id === req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Not found.' });
  res.json({ success: true, appointment: appt });
});

// PATCH /api/appointments/:id/status — update status (confirm/cancel)
app.patch('/api/appointments/:id/status', (req, res) => {
  const { status } = req.body;
  const allowed = ['pending','confirmed','cancelled','completed'];
  if (!allowed.includes(status))
    return res.status(400).json({ success: false, message: 'Invalid status.' });

  const db  = readDB();
  const idx = db.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Not found.' });

  db[idx].status    = status;
  db[idx].updatedAt = new Date().toISOString();
  writeDB(db);

  res.json({ success: true, appointment: db[idx] });
});

// DELETE /api/appointments/:id — remove appointment
app.delete('/api/appointments/:id', (req, res) => {
  let db  = readDB();
  const before = db.length;
  db = db.filter(a => a.id !== req.params.id);
  if (db.length === before)
    return res.status(404).json({ success: false, message: 'Not found.' });
  writeDB(db);
  res.json({ success: true, message: 'Appointment deleted.' });
});

// GET /api/stats — simple dashboard stats
app.get('/api/stats', (req, res) => {
  const db = readDB();
  const stats = {
    total:     db.length,
    pending:   db.filter(a => a.status === 'pending').length,
    confirmed: db.filter(a => a.status === 'confirmed').length,
    cancelled: db.filter(a => a.status === 'cancelled').length,
    completed: db.filter(a => a.status === 'completed').length,
    byService: {},
    byPetType: {},
  };
  db.forEach(a => {
    stats.byService[a.service]  = (stats.byService[a.service]  || 0) + 1;
    stats.byPetType[a.petType]  = (stats.byPetType[a.petType]  || 0) + 1;
  });
  res.json({ success: true, stats });
});

// Serve index.html for any unmatched routes (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── ERROR HANDLER ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ── START ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🐾 PawCare server running at http://localhost:${PORT}`);
  console.log(`   API endpoints:`);
  console.log(`   POST   /api/appointments`);
  console.log(`   GET    /api/appointments`);
  console.log(`   PATCH  /api/appointments/:id/status`);
  console.log(`   DELETE /api/appointments/:id`);
  console.log(`   GET    /api/stats\n`);
});
