/**
 * Elderly Connect - Core Application Script
 * Workflow: REMEMBER → CONFIRM → ESCALATE
 */

// Application State
let appState = {
  resident: {
    name: "Sunita Sharma",
    age: 74,
    roomOrHouse: "Flat 302, Shanti Sadan",
    emergencyContactName: "Rajesh Sharma (Son)",
    emergencyContactPhone: "+91 98765 43210"
  },
  medications: [],
  timeline: [],
  alerts: [],
  settings: {
    demoTimeoutSeconds: 30,
    language: "en"
  }
};

let currentRole = 'elderly'; // 'elderly' | 'caregiver'
let currentLang = 'en';
let activeReminder = null;
let reminderTimerInterval = null;
let secondsRemaining = 30;
let isBackendConnected = false;
let sseSource = null;

// ========================================================
// INITIALIZATION
// ========================================================
document.addEventListener('DOMContentLoaded', async () => {
  setupLiveClock();
  setupLanguageSwitcher();
  setupRoleSwitcher();
  setupFormHandlers();
  setupDemoControls();
  
  // Load State from Backend or LocalStorage fallback
  await loadState();
  initSSE();
  
  // Start clock-based reminder checker
  setInterval(checkScheduledReminders, 15000);
});

// ========================================================
// REAL-TIME SYNCHRONIZATION (Server-Sent Events & REST API)
// ========================================================
async function loadState() {
  try {
    const res = await fetch('/api/state');
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        appState = json.data;
        isBackendConnected = true;
        updateConnectionStatus(true);
      }
    } else {
      throw new Error('API unavailable');
    }
  } catch (err) {
    console.warn('Backend not reachable, loading from LocalStorage fallback:', err);
    isBackendConnected = false;
    updateConnectionStatus(false);
    loadFromLocalStorage();
  }

  // Restore saved language preference
  const savedLang = localStorage.getItem('elderly_lang') || appState.settings.language || 'en';
  setLanguage(savedLang);
  renderAll();
}

function initSSE() {
  if (typeof EventSource === 'undefined') return;

  try {
    sseSource = new EventSource('/api/events');

    sseSource.onopen = () => {
      isBackendConnected = true;
      updateConnectionStatus(true);
    };

    sseSource.onmessage = (e) => {
      try {
        const payload = JSON.parse(e.data);
        handleServerEvent(payload);
      } catch (err) {
        console.error('SSE parse error:', err);
      }
    };

    sseSource.onerror = () => {
      isBackendConnected = false;
      updateConnectionStatus(false);
    };
  } catch (err) {
    console.warn('SSE could not be initialized:', err);
  }
}

function handleServerEvent(event) {
  const { type, data } = event;
  console.log('[Realtime Event Received]:', type, data);

  switch (type) {
    case 'medication_added':
      if (data.allMedications) appState.medications = data.allMedications;
      renderAll();
      break;

    case 'medication_deleted':
      if (data.allMedications) appState.medications = data.allMedications;
      renderAll();
      break;

    case 'medicine_confirmed':
      if (data.timeline) appState.timeline = data.timeline;
      if (data.alerts) appState.alerts = data.alerts;
      playAudioChime('success');
      // If current active reminder matches, close it
      if (activeReminder) {
        dismissActiveReminder();
      }
      renderAll();
      break;

    case 'medicine_snoozed':
      if (data.timeline) appState.timeline = data.timeline;
      renderAll();
      break;

    case 'medicine_escalated':
      if (data.alerts) appState.alerts = data.alerts;
      if (data.timeline) appState.timeline = data.timeline;
      playAudioChime('warning');
      renderAll();
      break;

    case 'emergency_help':
      if (data.alerts) appState.alerts = data.alerts;
      if (data.timeline) appState.timeline = data.timeline;
      playAudioChime('urgent');
      renderAll();
      break;

    case 'alert_resolved':
      if (data.alerts) appState.alerts = data.alerts;
      renderAll();
      break;

    case 'state_reset':
      appState = data;
      dismissActiveReminder();
      renderAll();
      break;

    case 'settings_updated':
      appState.settings = data;
      break;
  }
}

function updateConnectionStatus(connected) {
  const badge = document.getElementById('connBadge');
  const dot = document.getElementById('connDot');
  const text = document.getElementById('connText');
  if (!badge) return;

  if (connected) {
    dot.style.background = '#22c55e';
    text.textContent = 'Live Cloud Sync';
    badge.style.background = '#ccfbf1';
    badge.style.color = '#115e59';
  } else {
    dot.style.background = '#f59e0b';
    text.textContent = 'Local Standalone Mode';
    badge.style.background = '#fef3c7';
    badge.style.color = '#b45309';
  }
}

// Fallback LocalStorage Sync
function saveToLocalStorage() {
  try {
    localStorage.setItem('elderly_connect_state', JSON.stringify(appState));
  } catch (e) {}
}

function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem('elderly_connect_state');
    if (raw) {
      appState = JSON.parse(raw);
    }
  } catch (e) {}
}

// ========================================================
// MULTILINGUAL & TRANSLATION ENGINE
// ========================================================
function setupLanguageSwitcher() {
  const buttons = document.querySelectorAll('.lang-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      setLanguage(lang);
    });
  });
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) lang = 'en';
  currentLang = lang;
  localStorage.setItem('elderly_lang', lang);

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
  });

  applyTranslations();
  renderAll();
}

function t(key, replacements = {}) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
  let text = dict[key] || TRANSLATIONS['en'][key] || key;

  Object.keys(replacements).forEach(placeholder => {
    text = text.replace(new RegExp(`\\{${placeholder}\\}`, 'g'), replacements[placeholder]);
  });

  return text;
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });
}

// ========================================================
// ROLE NAVIGATION (Elderly vs Caregiver)
// ========================================================
function setupRoleSwitcher() {
  const elderlyBtn = document.getElementById('roleElderlyBtn');
  const caregiverBtn = document.getElementById('roleCaregiverBtn');
  const elderlyView = document.getElementById('elderlyView');
  const caregiverView = document.getElementById('caregiverView');

  elderlyBtn.addEventListener('click', () => {
    currentRole = 'elderly';
    elderlyBtn.classList.add('active');
    caregiverBtn.classList.remove('active');
    elderlyView.classList.add('active');
    caregiverView.classList.remove('active');
  });

  caregiverBtn.addEventListener('click', () => {
    currentRole = 'caregiver';
    caregiverBtn.classList.add('active');
    elderlyBtn.classList.remove('active');
    caregiverView.classList.add('active');
    elderlyView.classList.remove('active');
    renderCaregiverView();
  });
}

// ========================================================
// LIVE CLOCK & GREETING
// ========================================================
function setupLiveClock() {
  function update() {
    const now = new Date();
    const timeEl = document.getElementById('elderlyClock');
    const dateEl = document.getElementById('elderlyDate');
    const greetingEl = document.getElementById('greetingTitle');

    if (timeEl) {
      timeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    if (dateEl) {
      const options = { weekday: 'long', month: 'short', day: 'numeric' };
      dateEl.textContent = now.toLocaleDateString(currentLang === 'hi' ? 'hi-IN' : currentLang === 'mr' ? 'mr-IN' : 'en-US', options);
    }

    if (greetingEl) {
      const hour = now.getHours();
      let greetingKey = 'greetingMorning';
      if (hour >= 12 && hour < 17) greetingKey = 'greetingAfternoon';
      else if (hour >= 17) greetingKey = 'greetingEvening';

      greetingEl.textContent = `${t(greetingKey)} ${appState.resident.name}`;
    }
  }

  update();
  setInterval(update, 1000);
}

// ========================================================
// AUDIO SYNTHESIS (Web Speech API & Web Audio Chimes)
// ========================================================
function speakText(text, lang = currentLang) {
  if (!('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis is not supported on this device.');
    return;
  }

  window.speechSynthesis.cancel(); // cancel any previous utterance
  const utterance = new SpeechSynthesisUtterance(text);
  
  // Set appropriate language tag
  if (lang === 'hi') utterance.lang = 'hi-IN';
  else if (lang === 'mr') utterance.lang = 'mr-IN';
  else utterance.lang = 'en-IN';

  utterance.rate = 0.88; // Slightly slower pace for elderly clarity
  utterance.pitch = 1.05;

  window.speechSynthesis.speak(utterance);
}

// Zero-dependency sound effects using Web Audio API
function playAudioChime(type = 'chime') {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      // Pleasant double bell (C5 -> G5)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.15); // G5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } else if (type === 'warning') {
      // Amber reminder beep
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setValueAtTime(370, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } else if (type === 'urgent') {
      // Rapid urgent siren chime
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.setValueAtTime(600, ctx.currentTime + 0.15);
      osc.frequency.setValueAtTime(800, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.35, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    }
  } catch (e) {
    // Audio context may be restricted before user gesture
  }
}

// ========================================================
// CORE ESCALATION WORKFLOW: REMEMBER → CONFIRM → ESCALATE
// ========================================================

/**
 * 1. REMEMBER
 * Launches an active medicine reminder for the elderly user.
 */
function triggerMedicineReminder(medication) {
  activeReminder = medication;
  secondsRemaining = appState.settings.demoTimeoutSeconds || 30;

  // Render the Active Reminder Card
  const reminderCard = document.getElementById('activeReminderCard');
  const peacefulCard = document.getElementById('peacefulStateCard');
  const medTitle = document.getElementById('reminderMedName');
  const dosageBadge = document.getElementById('reminderDosage');
  const foodBadge = document.getElementById('reminderFoodTag');
  const timerLabel = document.getElementById('escalationTimerSeconds');
  const progressBar = document.getElementById('escalationProgressBar');

  medTitle.textContent = medication.name;
  dosageBadge.textContent = medication.dosage || '';
  foodBadge.textContent = `🍽️ ${t(medication.mealInstruction || 'after_food')}`;
  timerLabel.textContent = `${secondsRemaining} ${t('seconds')}`;
  progressBar.style.width = '100%';

  peacefulCard.style.display = 'none';
  reminderCard.style.display = 'block';

  // Voice Reminder (SpeechSynthesis)
  const voiceText = t('voicePromptReminder', {
    medName: medication.name,
    dosage: medication.dosage || '',
    food: t(medication.mealInstruction || 'after_food')
  });

  speakText(voiceText);
  playAudioChime('warning');

  // Start Escalation Countdown
  clearInterval(reminderTimerInterval);
  const totalSeconds = secondsRemaining;

  reminderTimerInterval = setInterval(() => {
    secondsRemaining--;
    timerLabel.textContent = `${secondsRemaining} ${t('seconds')}`;
    const pct = Math.max(0, (secondsRemaining / totalSeconds) * 100);
    progressBar.style.width = `${pct}%`;

    if (secondsRemaining <= 0) {
      clearInterval(reminderTimerInterval);
      escalateUnconfirmedMedicine(medication);
    }
  }, 1000);
}

/**
 * 2. CONFIRM: "I took it"
 * Elderly confirms medicine ingestion.
 */
async function handleTookIt() {
  if (!activeReminder) return;
  const med = activeReminder;
  clearInterval(reminderTimerInterval);

  speakText(t('voicePromptTookIt'));
  playAudioChime('success');

  dismissActiveReminder();

  if (isBackendConnected) {
    try {
      await fetch('/api/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicationId: med.id, medicineName: `${med.name} (${med.dosage || ''})` })
      });
    } catch (e) {
      console.warn('Could not post confirm to backend:', e);
    }
  } else {
    // Local fallback
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    appState.timeline.unshift({
      id: 'log-' + Date.now(),
      timestamp: `Today, ${timeStr}`,
      medicineName: `${med.name} (${med.dosage || ''})`,
      status: 'confirmed',
      detail: `Confirmed taken by resident at ${timeStr} ✓`
    });
    // Remove any active unconfirmed alert for this med
    appState.alerts = appState.alerts.filter(a => a.medicationId !== med.id);
    saveToLocalStorage();
    renderAll();
  }
}

/**
 * 2. SNOOZE: "Remind me later"
 * Elderly postpones reminder.
 */
async function handleRemindMeLater() {
  if (!activeReminder) return;
  const med = activeReminder;
  clearInterval(reminderTimerInterval);

  speakText(t('voicePromptSnooze'));
  dismissActiveReminder();

  if (isBackendConnected) {
    try {
      await fetch('/api/snooze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicationId: med.id, medicineName: med.name, snoozeMinutes: 10 })
      });
    } catch (e) {
      console.warn('Could not post snooze to backend:', e);
    }
  } else {
    // Local fallback
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    appState.timeline.unshift({
      id: 'log-' + Date.now(),
      timestamp: `Today, ${timeStr}`,
      medicineName: `${med.name} (${med.dosage || ''})`,
      status: 'snoozed',
      detail: `Reminder snoozed for 10 minutes`
    });
    saveToLocalStorage();
    renderAll();
  }

  // Reschedule reminder after 10 seconds in demo mode, or 10 mins in normal
  const snoozeDelay = appState.settings.demoTimeoutSeconds <= 30 ? 15000 : 10 * 60 * 1000;
  setTimeout(() => {
    triggerMedicineReminder(med);
  }, snoozeDelay);
}

/**
 * 3. ESCALATE: "Medicine not confirmed"
 * Unacknowledged reminder is escalated to the caregiver.
 */
async function escalateUnconfirmedMedicine(med) {
  dismissActiveReminder();
  playAudioChime('urgent');

  if (isBackendConnected) {
    try {
      await fetch('/api/escalate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId: med.id,
          medicineName: `${med.name} (${med.dosage || ''})`,
          scheduledTime: med.time,
          waitPeriod: `${appState.settings.demoTimeoutSeconds}s`
        })
      });
    } catch (e) {
      console.warn('Could not post escalate to backend:', e);
    }
  } else {
    // Local fallback
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    const newAlert = {
      id: 'alert-' + Date.now(),
      type: 'unconfirmed_medicine',
      severity: 'warning',
      title: 'Medicine not confirmed',
      message: `No confirmation received for ${med.name} (${med.dosage || ''}) scheduled at ${med.time || timeStr}.`,
      statusDescription: 'No confirmation received',
      medicationId: med.id,
      medicineName: med.name,
      scheduledTime: med.time,
      createdAt: now.toISOString(),
      createdTimeFormatted: timeStr,
      resolved: false
    };

    appState.alerts.unshift(newAlert);
    appState.timeline.unshift({
      id: 'log-' + Date.now(),
      timestamp: `Today, ${timeStr}`,
      medicineName: `${med.name} (${med.dosage || ''})`,
      status: 'unconfirmed',
      detail: `Reminder expired without confirmation — Caregiver alert created ⚠️`
    });

    saveToLocalStorage();
    renderAll();
  }
}

/**
 * EMERGENCY: "I NEED HELP"
 */
async function handleEmergencyHelp() {
  speakText(t('voicePromptHelp'));
  playAudioChime('urgent');

  const helpSentBanner = document.getElementById('helpSentBanner');
  if (helpSentBanner) {
    helpSentBanner.style.display = 'block';
    setTimeout(() => {
      helpSentBanner.style.display = 'none';
    }, 6000);
  }

  if (isBackendConnected) {
    try {
      await fetch('/api/help', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Resident pressed "I NEED HELP" button' })
      });
    } catch (e) {
      console.warn('Could not post help to backend:', e);
    }
  } else {
    // Local fallback
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    const emergencyAlert = {
      id: 'alert-help-' + Date.now(),
      type: 'emergency_help',
      severity: 'critical',
      title: 'I NEED HELP',
      message: `${appState.resident.name} pressed the "I NEED HELP" button!`,
      createdAt: now.toISOString(),
      createdTimeFormatted: timeStr,
      resolved: false
    };

    appState.alerts.unshift(emergencyAlert);
    appState.timeline.unshift({
      id: 'log-' + Date.now(),
      timestamp: `Today, ${timeStr}`,
      medicineName: 'EMERGENCY REQUEST',
      status: 'emergency',
      detail: `Resident requested assistance at ${timeStr} 🚨`
    });

    saveToLocalStorage();
    renderAll();
  }
}

function dismissActiveReminder() {
  activeReminder = null;
  clearInterval(reminderTimerInterval);
  const reminderCard = document.getElementById('activeReminderCard');
  const peacefulCard = document.getElementById('peacefulStateCard');

  if (reminderCard) reminderCard.style.display = 'none';
  if (peacefulCard) peacefulCard.style.display = 'block';
}

function checkScheduledReminders() {
  if (activeReminder) return; // one active reminder at a time

  const now = new Date();
  const currentHHMM = now.toTimeString().substring(0, 5); // "08:00"

  const dueMed = appState.medications.find(m => m.active && m.time === currentHHMM);
  if (dueMed) {
    triggerMedicineReminder(dueMed);
  }
}

// ========================================================
// RENDERING FUNCTIONS
// ========================================================
function renderAll() {
  renderElderlyView();
  renderCaregiverView();
  applyTranslations();
}

function renderElderlyView() {
  const scheduleContainer = document.getElementById('elderlyMedList');
  if (!scheduleContainer) return;

  scheduleContainer.innerHTML = '';

  if (appState.medications.length === 0) {
    scheduleContainer.innerHTML = `<p style="padding: 16px; color: var(--text-muted); font-size: 16px;">No medicines scheduled yet.</p>`;
    return;
  }

  appState.medications.forEach(med => {
    const isDue = activeReminder && activeReminder.id === med.id;
    const item = document.createElement('div');
    item.className = `elderly-med-item ${isDue ? 'active-due' : ''}`;
    item.innerHTML = `
      <div class="elderly-med-item-left">
        <span class="med-pill-icon">💊</span>
        <div class="elderly-med-item-details">
          <h4>${escapeHtml(med.name)} ${med.dosage ? `<span style="font-weight: 600; color: var(--text-muted); font-size: 18px;">(${escapeHtml(med.dosage)})</span>` : ''}</h4>
          <p>🍽️ ${t(med.mealInstruction || 'after_food')} ${med.notes ? `• ${escapeHtml(med.notes)}` : ''}</p>
        </div>
      </div>
      <div class="med-time-tag">
        ⏰ ${escapeHtml(med.time)}
      </div>
    `;
    scheduleContainer.appendChild(item);
  });
}

function renderCaregiverView() {
  // Metrics Calculation
  const totalMeds = appState.medications.length;
  const confirmedCount = appState.timeline.filter(t => t.status === 'confirmed').length;
  const unconfirmedAlerts = appState.alerts.filter(a => !a.resolved);
  const unconfirmedTimelineCount = appState.timeline.filter(t => t.status === 'unconfirmed').length;

  const statTotal = document.getElementById('statTotalMeds');
  const statConfirmed = document.getElementById('statConfirmed');
  const statUnconfirmed = document.getElementById('statUnconfirmed');
  const statAlerts = document.getElementById('statActiveAlerts');

  if (statTotal) statTotal.textContent = totalMeds;
  if (statConfirmed) statConfirmed.textContent = confirmedCount;
  if (statUnconfirmed) statUnconfirmed.textContent = unconfirmedTimelineCount;
  if (statAlerts) statAlerts.textContent = unconfirmedAlerts.length;

  // Render Alerts Feed
  renderAlertsFeed();

  // Render Caregiver Schedule List
  renderCaregiverSchedule();

  // Render Adherence Timeline
  renderAdherenceTimeline();
}

function renderAlertsFeed() {
  const container = document.getElementById('alertsFeed');
  if (!container) return;

  const activeAlerts = appState.alerts.filter(a => !a.resolved);

  if (activeAlerts.length === 0) {
    container.innerHTML = `
      <div class="empty-alerts-placeholder">
        <span style="font-size: 24px; display: block; margin-bottom: 6px;">✓</span>
        ${t('noAlertsNow')}
      </div>
    `;
    return;
  }

  container.innerHTML = '';
  activeAlerts.forEach(alert => {
    const isCritical = alert.severity === 'critical' || alert.type === 'emergency_help';
    const alertBox = document.createElement('div');
    alertBox.className = `alert-item-box ${isCritical ? 'critical' : 'warning'}`;

    alertBox.innerHTML = `
      <div class="alert-content-left">
        <span class="alert-type-icon">${isCritical ? '🚨' : '⚠️'}</span>
        <div class="alert-text-body">
          <h4 style="color: ${isCritical ? '#b91c1c' : '#92400e'}">${escapeHtml(alert.title)}</h4>
          <p>${escapeHtml(alert.message)}</p>
          <div class="alert-timestamp">Status: <strong>${escapeHtml(alert.statusDescription || 'Pending Action')}</strong> • Logged: ${escapeHtml(alert.createdTimeFormatted || 'Just now')}</div>
        </div>
      </div>
      <div class="alert-actions-right">
        <a href="tel:${escapeHtml(appState.resident.emergencyContactPhone || '')}" class="btn-call">
          📞 ${t('callResidentBtn')}
        </a>
        <button class="btn-resolve" onclick="resolveAlert('${escapeHtml(alert.id)}')">
          ✓ ${t('resolveAlertBtn')}
        </button>
      </div>
    `;
    container.appendChild(alertBox);
  });
}

function renderCaregiverSchedule() {
  const container = document.getElementById('caregiverMedList');
  if (!container) return;

  container.innerHTML = '';
  if (appState.medications.length === 0) {
    container.innerHTML = `<p style="padding: 12px; color: var(--text-muted); font-size: 14px;">No medications added yet.</p>`;
    return;
  }

  appState.medications.forEach(med => {
    const row = document.createElement('div');
    row.className = 'caregiver-med-item';
    row.innerHTML = `
      <div>
        <div class="med-name-bold">💊 ${escapeHtml(med.name)} ${med.dosage ? `(${escapeHtml(med.dosage)})` : ''}</div>
        <div class="med-detail-text">⏰ ${escapeHtml(med.time)} • 🍽️ ${t(med.mealInstruction || 'after_food')} ${med.notes ? `• <em>${escapeHtml(med.notes)}</em>` : ''}</div>
      </div>
      <button class="btn-delete-med" title="Delete prescription" onclick="deleteMedication('${escapeHtml(med.id)}')">
        🗑️
      </button>
    `;
    container.appendChild(row);
  });
}

function renderAdherenceTimeline() {
  const container = document.getElementById('adherenceTimelineFeed');
  if (!container) return;

  container.innerHTML = '';
  if (appState.timeline.length === 0) {
    container.innerHTML = `<p style="padding: 12px; color: var(--text-muted); font-size: 14px;">No history records today.</p>`;
    return;
  }

  appState.timeline.slice(0, 15).forEach(log => {
    const item = document.createElement('div');
    item.className = 'timeline-item';

    let badgeClass = 'confirmed';
    let badgeText = t('statusConfirmedBadge');

    if (log.status === 'unconfirmed') {
      badgeClass = 'unconfirmed';
      badgeText = t('statusUnconfirmedBadge');
    } else if (log.status === 'snoozed') {
      badgeClass = 'snoozed';
      badgeText = t('statusSnoozedBadge');
    } else if (log.status === 'emergency' || log.status === 'help_requested') {
      badgeClass = 'emergency';
      badgeText = t('statusEmergencyBadge');
    }

    item.innerHTML = `
      <div class="timeline-bullet ${badgeClass}"></div>
      <div class="timeline-content">
        <div class="timeline-title-row">
          <span class="timeline-med-title">${escapeHtml(log.medicineName)}</span>
          <span class="timeline-time-str">${escapeHtml(log.timestamp)}</span>
        </div>
        <div class="timeline-detail-str">${escapeHtml(log.detail)}</div>
        <span class="badge-tag ${badgeClass}">${badgeText}</span>
      </div>
    `;
    container.appendChild(item);
  });
}

// ========================================================
// CAREGIVER ACTIONS (Add, Delete, Resolve)
// ========================================================
async function resolveAlert(alertId) {
  if (isBackendConnected) {
    try {
      await fetch(`/api/alerts/${alertId}/resolve`, { method: 'POST' });
    } catch (e) {
      console.warn('Could not resolve alert on backend:', e);
    }
  } else {
    appState.alerts = appState.alerts.filter(a => a.id !== alertId);
    saveToLocalStorage();
    renderAll();
  }
}

async function deleteMedication(medId) {
  if (!confirm('Are you sure you want to remove this scheduled medication?')) return;

  if (isBackendConnected) {
    try {
      await fetch(`/api/medications/${medId}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('Could not delete medication on backend:', e);
    }
  } else {
    appState.medications = appState.medications.filter(m => m.id !== medId);
    saveToLocalStorage();
    renderAll();
  }
}

function setupFormHandlers() {
  const toggleBtn = document.getElementById('btnOpenAddMed');
  const cancelBtn = document.getElementById('btnCancelMed');
  const formCard = document.getElementById('medFormCard');
  const medForm = document.getElementById('addMedForm');

  if (toggleBtn && formCard) {
    toggleBtn.addEventListener('click', () => {
      formCard.classList.toggle('open');
    });
  }

  if (cancelBtn && formCard) {
    cancelBtn.addEventListener('click', () => {
      formCard.classList.remove('open');
    });
  }

  if (medForm) {
    medForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('inputMedName').value;
      const dosage = document.getElementById('inputMedDosage').value;
      const time = document.getElementById('inputMedTime').value;
      const mealInstruction = document.getElementById('selectMealInstruction').value;
      const notes = document.getElementById('inputMedNotes').value;

      if (!name || !time) {
        alert('Please provide medication name and scheduled time');
        return;
      }

      const payload = { name, dosage, time, mealInstruction, notes };

      if (isBackendConnected) {
        try {
          await fetch('/api/medications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
        } catch (err) {
          console.warn('Could not add medication to backend:', err);
        }
      } else {
        const newMed = {
          id: 'med-' + Date.now(),
          name,
          dosage,
          time,
          mealInstruction,
          notes,
          active: true
        };
        appState.medications.push(newMed);
        saveToLocalStorage();
        renderAll();
      }

      medForm.reset();
      formCard.classList.remove('open');
    });
  }

  // Elderly Button Listeners
  const tookItBtn = document.getElementById('btnTookIt');
  const snoozeBtn = document.getElementById('btnSnooze');
  const helpBtn = document.getElementById('btnEmergencyHelp');
  const testVoiceBtn = document.getElementById('btnTestVoice');
  const listenAgainBtn = document.getElementById('btnListenAgain');

  if (tookItBtn) tookItBtn.addEventListener('click', handleTookIt);
  if (snoozeBtn) snoozeBtn.addEventListener('click', handleRemindMeLater);
  if (helpBtn) helpBtn.addEventListener('click', handleEmergencyHelp);

  if (testVoiceBtn) {
    testVoiceBtn.addEventListener('click', () => {
      speakText(t('voicePromptTest'));
    });
  }

  if (listenAgainBtn) {
    listenAgainBtn.addEventListener('click', () => {
      if (activeReminder) {
        speakText(t('voicePromptReminder', {
          medName: activeReminder.name,
          dosage: activeReminder.dosage || '',
          food: t(activeReminder.mealInstruction || 'after_food')
        }));
      } else {
        speakText(t('voicePromptTest'));
      }
    });
  }
}

// ========================================================
// DEMO / VIVA ACCELERATION CONTROLS
// ========================================================
function setupDemoControls() {
  const triggerDemoBtn = document.getElementById('btnTriggerDemo');
  const resetDemoBtn = document.getElementById('btnResetDemo');
  const speedToggleBtn = document.getElementById('btnToggleDemoSpeed');

  if (triggerDemoBtn) {
    triggerDemoBtn.addEventListener('click', () => {
      // Pick first medication or a default one
      const sampleMed = appState.medications[0] || {
        id: 'med-demo-' + Date.now(),
        name: 'Paracetamol',
        dosage: '500 mg',
        time: new Date().toTimeString().substring(0, 5),
        mealInstruction: 'after_food',
        notes: 'Demo college presentation pill'
      };

      // Switch to elderly view so evaluators see it trigger immediately
      const elderlyBtn = document.getElementById('roleElderlyBtn');
      if (elderlyBtn) elderlyBtn.click();

      triggerMedicineReminder(sampleMed);
    });
  }

  if (resetDemoBtn) {
    resetDemoBtn.addEventListener('click', async () => {
      if (isBackendConnected) {
        try {
          await fetch('/api/reset', { method: 'POST' });
        } catch (e) {
          console.warn('Could not reset via backend:', e);
        }
      } else {
        localStorage.removeItem('elderly_connect_state');
        location.reload();
      }
    });
  }

  if (speedToggleBtn) {
    speedToggleBtn.addEventListener('click', () => {
      if (appState.settings.demoTimeoutSeconds === 30) {
        appState.settings.demoTimeoutSeconds = 600;
        speedToggleBtn.textContent = '⏱️ Real-World Timer (10 mins)';
      } else {
        appState.settings.demoTimeoutSeconds = 30;
        speedToggleBtn.textContent = '⚡ Demo Timer (30 secs)';
      }

      if (isBackendConnected) {
        fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ demoTimeoutSeconds: appState.settings.demoTimeoutSeconds })
        });
      }
    });
  }
}

// Helper utility
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
