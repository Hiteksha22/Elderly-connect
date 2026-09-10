# 💊 Elderly Connect

> **A simple, elderly-friendly medicine reminder and caregiver escalation safety system.**  
> *"We don't just remind them. We make sure someone knows when the reminder hasn't been acknowledged."*

---

## 📌 Problem Statement

During field visits and observations in home-care and elderly living situations, we noted that elderly people often need regular reminders to take prescribed medicines.

**The bigger problem is not only forgetting the medicine.**

If an elderly person ignores a reminder, forgets to respond, falls asleep, or is unable to respond due to medical distress, existing reminder apps simply stay silent. There is nobody immediately aware that the medicine was not confirmed.

This is especially concerning for elderly individuals who:
- Live alone
- Have complex multi-dose schedules
- Need assistance from family members or home attendants
- Live in old-age homes or assisted living facilities

---

## 💡 The Solution: REMEMBER → CONFIRM → ESCALATE

Elderly Connect introduces a continuous safety verification workflow:

1. **REMEMBER**:
   The elderly person receives a scheduled medicine reminder with large visuals and a natural voice prompt in their preferred language.
2. **CONFIRM**:
   The elderly person has two simple, high-contrast options:
   - 🟢 **"I took it"** (Confirms medicine ingestion and updates the adherence log)
   - 🟡 **"Remind me later"** (Snoozes the reminder for 10 minutes)
3. **ESCALATE**:
   If the reminder is not acknowledged within the waiting period (30s in demo mode, 10–15m in real-world use), the system automatically creates a real-time safety alert on the caregiver's dashboard:
   > ⚠️ **Medicine not confirmed**  
   > *Medicine: Paracetamol (500 mg) • Scheduled: 08:00 AM • Status: No confirmation received*

### ⚖️ Important Medical & Ethical Nuance
The system does **NOT** diagnose or assume that no response means the medicine was definitely missed or skipped.  
Instead, it accurately states: **"Medicine not confirmed"**, alerting the caregiver to check in with the resident without making false clinical claims.

---

## 🌟 Key Features

### 1. 👵 Elderly View (Accessibility-First)
- **High Readability & Calm UI**: Large 24–40px typography, high color contrast, soothing teal/sage palette, and zero visual clutter.
- **Multilingual Support**: Instant toggle between **English**, **हिन्दी (Hindi)**, and **मराठी (Marathi)** across all buttons, labels, and audio prompts.
- **Voice Text-to-Speech**: Built-in browser `SpeechSynthesis` speaks: *"It is time to take your medicine: Paracetamol, 500 mg, After Food."*
- **Emergency "I NEED HELP" Button**: A prominent emergency button that instantly alerts the caregiver when assistance is needed.
- **Test Voice Button**: Lets elderly users and evaluators test audio functionality at any time.

### 2. 👩‍⚕️ Caregiver Command Center
- **Summary Metrics**: Real-time counters for Confirmed Today, Unconfirmed, Active Alerts, and Total Prescriptions.
- **Real-Time Push Alerts (Server-Sent Events)**: When an unconfirmed reminder escalates or an elderly user presses "I NEED HELP", the caregiver dashboard immediately chimes and shows the alert banner without refreshing.
- **Medication Schedule Manager**: Easily add, view, or delete medications (Name, Dosage, 24-hour time, Food timing, Notes).
- **Medication Adherence Timeline**: A chronological history log of daily confirmations, snoozes, escalations, and emergencies (e.g. `08:05 AM — Paracetamol taken ✓`, `08:00 PM — Amlodipine not confirmed ⚠️`).
- **Direct Resident Calling**: Tap to instantly dial the resident's emergency phone number.

### 3. ⚡ College Presentation & Viva Demo Mode
- **Accelerated Demo Timer**: Switch between a 30-second countdown for live college presentations and a 10-minute real-world timer.
- **"Trigger Demo Reminder Now"**: Evaluators don't need to wait for a clock time to see the system in action—one click launches the full simulation.
- **"Reset Demo Data"**: Restores clean sample data instantly.

---

## 🏗️ System Architecture

```
                                  [ Browser / Mobile Client ]
                                               │
                        ┌──────────────────────┴──────────────────────┐
                        ▼                                             ▼
                 👵 Elderly View                             👩‍⚕️ Caregiver View
          (Voice TTS, Reminders, Help)               (Live Alerts, Schedule, Timeline)
                        │                                             │
                        └──────────────────────┬──────────────────────┘
                                               │ HTTP REST & SSE Stream
                                               ▼
                                    [ Node.js Backend Server ]
                                        (server.js - Express)
                                               │
                     ┌─────────────────────────┴─────────────────────────┐
                     ▼                                                   ▼
            [ REST API Endpoints ]                             [ Server-Sent Events ]
       /api/confirm, /api/snooze,                        Real-time Push to Caregivers
       /api/escalate, /api/help,                          on unconfirmed medicines &
       /api/medications, /api/state                         emergency help requests
                     │
                     ▼
          [ Persistent JSON Store ]
          (data/database.json)
```

---

## 📂 Project Structure

```
elderly-connect/
├── public/
│   ├── index.html        # Unified accessible page with Elderly & Caregiver views
│   ├── styles.css        # Clean, high-contrast, responsive styles
│   ├── app.js            # Client application logic, TTS speech, countdown, SSE
│   ├── translations.js   # Complete English, Hindi, and Marathi dictionaries
│   └── manifest.json     # PWA manifest
├── data/
│   ├── defaultData.json  # Initial seed data (Grandma Sunita Sharma, medicines)
│   └── database.json     # Persisted application state
├── server.js             # Lightweight Node.js Express server + Server-Sent Events
├── package.json          # Node dependencies and npm scripts
├── vercel.json           # Vercel deployment configuration
└── README.md             # Project documentation & presentation guide
```

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher) installed on your system.

### Installation & Run

1. Open your terminal in the project directory:
   ```powershell
   cd C:\Users\HITEKSHA\.gemini\antigravity\scratch\elderly-connect
   ```

2. Install dependencies (only Express and CORS):
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open your browser:
   ```
   http://localhost:3000
   ```

---

## 🎓 How to Demonstrate in a College Viva / Project Review

For the most impressive presentation, **open two browser windows side-by-side**:

1. **Window 1 (Left)**: Set to `👵 Elderly View`.
2. **Window 2 (Right)**: Set to `👩‍⚕️ Caregiver Dashboard`.

### Test Scenarios to Show:

- **Scenario 1: Happy Path (Confirm)**
  - Click **"Trigger Demo Reminder Now"** at the bottom.
  - Notice the natural voice speaking the reminder and the 30-second countdown timer ticking.
  - Click **"I Took It"**.
  - Notice the pleasant success chime, the confirmation timeline entry (`Taken ✓`), and the adherence counter increasing.

- **Scenario 2: The Safety Escalation Layer (USP)**
  - Click **"Trigger Demo Reminder Now"**.
  - **Do nothing** and let the 30-second demo countdown reach zero.
  - Watch the Caregiver dashboard on the right:
    - An audible warning chime plays.
    - A yellow/amber alert appears: **"⚠️ Medicine not confirmed: Paracetamol (500 mg) — No confirmation received"**.
    - The adherence timeline logs: `Not confirmed within waiting period — Caregiver alert created ⚠️`.

- **Scenario 3: Emergency Assistance**
  - Click the big red **"🚨 I NEED HELP"** button on the Elderly screen.
  - Watch the Caregiver dashboard immediately flash a critical red emergency card with a direct call button.

- **Scenario 4: Multilingual Accessibility**
  - Switch to **हिन्दी** or **मराठी**.
  - Click "Test Voice Reminder" or trigger a reminder to show the Indian voice pronunciation and fully localized UI.

---

## 🔮 Future Scope & Roadmap

1. **Prescription OCR**: Camera scanning to read doctor prescriptions as editable draft schedules.
2. **Multi-Resident Dashboard**: Facility view for old-age homes managing 20+ elderly residents simultaneously.
3. **SMS / WhatsApp Integration**: Direct Twilio/Meta WhatsApp API alerts to family members' mobile phones.
4. **Voice-First AI Assistant**: Conversational queries like *"Did I take my morning medicine?"*.
