const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database storage paths
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');
const SEED_FILE = path.join(DATA_DIR, 'defaultData.json');

// Initialize state
let appState = null;

function loadState() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      appState = JSON.parse(raw);
    } else if (fs.existsSync(SEED_FILE)) {
      const raw = fs.readFileSync(SEED_FILE, 'utf8');
      appState = JSON.parse(raw);
      saveState();
    } else {
      appState = getInitialFallback();
    }
  } catch (err) {
    console.error('Error loading database, falling back to default:', err);
    appState = getInitialFallback();
  }
}

function saveState() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(appState, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving state to database:', err);
  }
}

function getInitialFallback() {
  return {
    resident: {
      name: "Sunita Sharma",
      age: 74,
      roomOrHouse: "Flat 302, Shanti Sadan",
      emergencyContactName: "Rajesh Sharma (Son)",
      emergencyContactPhone: "+91 98765 43210"
    },
    medications: [
      {
        id: "med-1",
        name: "Paracetamol",
        dosage: "500 mg",
        time: "08:00",
        mealInstruction: "after_food",
        notes: "For morning joint ache",
        active: true
      },
      {
        id: "med-2",
        name: "Metformin",
        dosage: "500 mg",
        time: "13:00",
        mealInstruction: "after_food",
        notes: "Post lunch blood sugar management",
        active: true
      },
      {
        id: "med-3",
        name: "Amlodipine",
        dosage: "5 mg",
        time: "20:00",
        mealInstruction: "after_food",
        notes: "Daily blood pressure tablet",
        active: true
      }
    ],
    timeline: [
      {
        id: "log-1",
        timestamp: "Today, 08:05 AM",
        medicineName: "Paracetamol (500 mg)",
        status: "confirmed",
        detail: "Confirmed by resident at 08:05 AM"
      },
      {
        id: "log-2",
        timestamp: "Today, 01:12 PM",
        medicineName: "Metformin (500 mg)",
        status: "confirmed",
        detail: "Confirmed by resident at 01:12 PM"
      }
    ],
    alerts: [],
    settings: {
      demoTimeoutSeconds: 30,
      language: "en"
    }
  };
}

function formatTimeString(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
}

loadState();

// Server-Sent Events (SSE) for Real-Time Cross-Device Alerts
let sseClients = [];

function broadcastEvent(type, data) {
  const payload = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
  sseClients.forEach(client => {
    try {
      client.res.write(`data: ${payload}\n\n`);
    } catch (err) {
      // client may have dropped
    }
  });
}

// SSE Subscription Endpoint
app.get('/api/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  res.write(`data: ${JSON.stringify({ type: 'connected', message: 'SSE stream established' })}\n\n`);

  const clientId = Date.now() + Math.random();
  const newClient = { id: clientId, res };
  sseClients.push(newClient);

  req.on('close', () => {
    sseClients = sseClients.filter(c => c.id !== clientId);
  });
});

// REST Endpoints
// 1. Get entire state
app.get('/api/state', (req, res) => {
  res.json({ success: true, data: appState });
});

// 2. Add medication
app.post('/api/medications', (req, res) => {
  const { name, dosage, time, mealInstruction, notes } = req.body;
  if (!name || !time) {
    return res.status(400).json({ success: false, error: 'Name and time are required' });
  }

  const newMed = {
    id: 'med-' + Date.now(),
    name: name.trim(),
    dosage: (dosage || '').trim(),
    time: time.trim(),
    mealInstruction: mealInstruction || 'after_food',
    notes: (notes || '').trim(),
    active: true
  };

  appState.medications.push(newMed);
  saveState();
  broadcastEvent('medication_added', { medication: newMed, allMedications: appState.medications });

  res.status(201).json({ success: true, data: newMed });
});

// 3. Delete medication
app.delete('/api/medications/:id', (req, res) => {
  const { id } = req.params;
  const initialLength = appState.medications.length;
  appState.medications = appState.medications.filter(m => m.id !== id);

  if (appState.medications.length === initialLength) {
    return res.status(404).json({ success: false, error: 'Medication not found' });
  }

  saveState();
  broadcastEvent('medication_deleted', { id, allMedications: appState.medications });
  res.json({ success: true, message: 'Medication removed' });
});

// 4. Confirm medicine ("I took it")
app.post('/api/confirm', (req, res) => {
  const { medicationId, medicineName } = req.body;
  const now = new Date();
  const timeFormatted = formatTimeString(now);

  const newLog = {
    id: 'log-' + Date.now(),
    timestamp: `Today, ${timeFormatted}`,
    medicineName: medicineName || 'Scheduled Medicine',
    status: 'confirmed',
    detail: `Confirmed taken by resident at ${timeFormatted} ✓`
  };

  appState.timeline.unshift(newLog);

  // If there was an active unconfirmed alert for this medicine, mark it resolved
  if (medicationId) {
    appState.alerts = appState.alerts.filter(a => !(a.medicationId === medicationId && a.type === 'unconfirmed_medicine'));
  }

  saveState();
  broadcastEvent('medicine_confirmed', { log: newLog, timeline: appState.timeline, alerts: appState.alerts });

  res.json({ success: true, message: 'Medicine confirmed as taken', log: newLog });
});

// 5. Snooze medicine ("Remind me later")
app.post('/api/snooze', (req, res) => {
  const { medicationId, medicineName, snoozeMinutes = 10 } = req.body;
  const now = new Date();
  const timeFormatted = formatTimeString(now);

  const newLog = {
    id: 'log-' + Date.now(),
    timestamp: `Today, ${timeFormatted}`,
    medicineName: medicineName || 'Scheduled Medicine',
    status: 'snoozed',
    detail: `Reminder snoozed for ${snoozeMinutes} minutes`
  };

  appState.timeline.unshift(newLog);
  saveState();
  broadcastEvent('medicine_snoozed', { log: newLog, timeline: appState.timeline, snoozeMinutes });

  res.json({ success: true, message: 'Reminder snoozed', snoozeMinutes });
});

// 6. Escalate unacknowledged medicine ("Medicine not confirmed")
app.post('/api/escalate', (req, res) => {
  const { medicationId, medicineName, scheduledTime, waitPeriod } = req.body;
  const now = new Date();
  const timeFormatted = formatTimeString(now);

  const alert = {
    id: 'alert-' + Date.now(),
    type: 'unconfirmed_medicine',
    severity: 'warning',
    title: 'Medicine not confirmed',
    message: `No confirmation received for ${medicineName || 'medicine'} scheduled at ${scheduledTime || timeFormatted}.`,
    statusDescription: 'No confirmation received',
    medicationId: medicationId || null,
    medicineName: medicineName || 'Medication',
    scheduledTime: scheduledTime || timeFormatted,
    createdAt: now.toISOString(),
    createdTimeFormatted: timeFormatted,
    resolved: false
  };

  // Avoid duplicate identical active alert
  const exists = appState.alerts.some(a => a.medicationId === medicationId && !a.resolved);
  if (!exists) {
    appState.alerts.unshift(alert);
  }

  const newLog = {
    id: 'log-' + Date.now(),
    timestamp: `Today, ${timeFormatted}`,
    medicineName: medicineName || 'Scheduled Medicine',
    status: 'unconfirmed',
    detail: `Not confirmed within waiting period — Caregiver alert created ⚠️`
  };

  appState.timeline.unshift(newLog);
  saveState();

  broadcastEvent('medicine_escalated', { alert, alerts: appState.alerts, timeline: appState.timeline });
  res.status(201).json({ success: true, alert, log: newLog });
});

// 7. Elderly "I NEED HELP" Emergency button
app.post('/api/help', (req, res) => {
  const { reason = 'Elderly resident requested immediate assistance' } = req.body;
  const now = new Date();
  const timeFormatted = formatTimeString(now);

  const emergencyAlert = {
    id: 'alert-help-' + Date.now(),
    type: 'emergency_help',
    severity: 'critical',
    title: 'I NEED HELP',
    message: `${appState.resident.name} pressed the "I NEED HELP" button (${reason})`,
    createdAt: now.toISOString(),
    createdTimeFormatted: timeFormatted,
    resolved: false
  };

  appState.alerts.unshift(emergencyAlert);

  const newLog = {
    id: 'log-' + Date.now(),
    timestamp: `Today, ${timeFormatted}`,
    medicineName: 'EMERGENCY REQUEST',
    status: 'emergency',
    detail: `Resident requested help at ${timeFormatted} 🚨`
  };

  appState.timeline.unshift(newLog);
  saveState();

  broadcastEvent('emergency_help', { alert: emergencyAlert, alerts: appState.alerts, timeline: appState.timeline });
  res.status(201).json({ success: true, alert: emergencyAlert });
});

// 8. Caregiver acknowledges/resolves alert
app.post('/api/alerts/:id/resolve', (req, res) => {
  const { id } = req.params;
  const alert = appState.alerts.find(a => a.id === id);
  if (!alert) {
    return res.status(404).json({ success: false, error: 'Alert not found' });
  }

  alert.resolved = true;
  appState.alerts = appState.alerts.filter(a => a.id !== id);
  saveState();

  broadcastEvent('alert_resolved', { id, alerts: appState.alerts });
  res.json({ success: true, message: 'Alert resolved' });
});

// 9. Update settings
app.post('/api/settings', (req, res) => {
  const { demoTimeoutSeconds, language } = req.body;
  if (demoTimeoutSeconds !== undefined) {
    appState.settings.demoTimeoutSeconds = Number(demoTimeoutSeconds);
  }
  if (language) {
    appState.settings.language = language;
  }
  saveState();
  broadcastEvent('settings_updated', appState.settings);
  res.json({ success: true, settings: appState.settings });
});

// 10. Reset demo data back to clean seed
app.post('/api/reset', (req, res) => {
  if (fs.existsSync(SEED_FILE)) {
    const raw = fs.readFileSync(SEED_FILE, 'utf8');
    appState = JSON.parse(raw);
  } else {
    appState = getInitialFallback();
  }
  saveState();
  broadcastEvent('state_reset', appState);
  res.json({ success: true, message: 'Data reset to initial state', data: appState });
});

// Fallback to index.html for SPA routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n==============================================`);
  console.log(`Elderly Connect System is running!`);
  console.log(`Local Access: http://localhost:${PORT}`);
  console.log(`==============================================\n`);
});
