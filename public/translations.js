// Multilingual Translation Dictionary for Elderly Connect
// Supports English (en), Hindi (hi), and Marathi (mr)

const TRANSLATIONS = {
  en: {
    appName: "Elderly Connect",
    appTagline: "Remember → Confirm → Escalate",
    elderlyMode: "👵 Elderly View",
    caregiverMode: "👩‍⚕️ Caregiver Dashboard",
    liveDemoMode: "⚡ Demo Timer",
    liveDemoDesc: "Accelerated 30s timeout for live presentation",
    
    // Greetings & Status
    greetingMorning: "Good Morning,",
    greetingAfternoon: "Good Afternoon,",
    greetingEvening: "Good Evening,",
    residentSubtitle: "Your daily medicine safety companion",
    allPillsDone: "Great job! All scheduled medicines for now are up to date.",
    nextMedicineDue: "Next Medicine Due",
    todaySchedule: "Today's Schedule",
    
    // Elderly Actions
    activeReminderTitle: "Medicine Time!",
    activeReminderSub: "Please take your prescribed medicine now",
    iTookIt: "I Took It",
    iTookItSub: "Confirm medicine taken",
    remindMeLater: "Remind Me Later",
    remindMeLaterSub: "Snooze for 10 minutes",
    testVoiceBtn: "🔊 Test Voice Reminder",
    listenAgainBtn: "🔊 Speak Reminder Again",
    needHelpBtn: "🚨 I NEED HELP",
    needHelpSub: "Alerts caregiver immediately",
    helpSentMsg: "Help request sent to caregiver! Please stay calm.",

    // Escalation & Warnings
    medicineNotConfirmed: "Medicine not confirmed",
    noConfirmationReceived: "No confirmation received from resident",
    escalationWarning: "Caregiver alerted: Medicine was not confirmed in time.",
    timerSecondsRemaining: "Auto-escalation in",
    seconds: "seconds",
    
    // Meal instructions
    after_food: "After Food (Post-meal)",
    before_food: "Before Food (Empty stomach)",
    with_food: "With Food",
    dosage: "Dosage",
    time: "Time",

    // Voice Prompts (Text-to-Speech)
    voicePromptReminder: "It is time to take your medicine: {medName}, {dosage}, {food}.",
    voicePromptHelp: "Help alert has been sent to your caregiver. Please stay calm.",
    voicePromptTookIt: "Thank you. Your medicine confirmation has been recorded.",
    voicePromptSnooze: "Reminder snoozed. We will remind you again.",
    voicePromptTest: "Hello Sunita Ji. Elderly Connect voice reminder is working clearly.",

    // Caregiver Dashboard
    caregiverTitle: "Caregiver Monitoring Center",
    caregiverSubtitle: "Real-time safety escalation & adherence tracking",
    patientProfile: "Patient Profile",
    room: "Location",
    emergencyContact: "Emergency Contact",
    statConfirmed: "Confirmed Today",
    statUnconfirmed: "Not Confirmed",
    statActiveAlerts: "Active Urgent Alerts",
    statTotalMeds: "Prescriptions",
    activeAlertsSection: "🚨 Urgent Real-Time Alerts",
    noAlertsNow: "All quiet. No unconfirmed alerts or help requests at this moment.",
    resolveAlertBtn: "Mark Resolved",
    callResidentBtn: "Call Resident",
    scheduleSection: "Medication Schedule",
    addNewMedication: "+ Add New Medicine",
    medNamePlaceholder: "Medicine Name (e.g. Paracetamol)",
    dosagePlaceholder: "Dosage (e.g. 500 mg)",
    notesPlaceholder: "Special notes or doctor advice",
    mealInstructionLabel: "Food Timing",
    saveMedBtn: "Save Schedule",
    cancelBtn: "Cancel",
    deleteMedBtn: "Delete",
    timelineSection: "Medication Adherence Timeline",
    statusConfirmedBadge: "Confirmed ✓",
    statusUnconfirmedBadge: "Not Confirmed ⚠️",
    statusSnoozedBadge: "Snoozed ⏰",
    statusEmergencyBadge: "Emergency 🚨",
    resetDemoBtn: "🔄 Reset Demo Data",
    triggerDemoReminderBtn: "🔔 Trigger Demo Reminder Now"
  },

  hi: {
    appName: "एल्डरली कनेक्ट",
    appTagline: "याद दिलाएं → पुष्टि करें → सूचित करें",
    elderlyMode: "👵 बुजुर्ग मोड",
    caregiverMode: "👩‍⚕️ केयरगिवर डैशबोर्ड",
    liveDemoMode: "⚡ डेमो टाइमर",
    liveDemoDesc: "कॉलेज प्रेजेंटेशन के लिए 30 सेकंड का डेमो टाइमर",
    
    // Greetings & Status
    greetingMorning: "शुभ प्रभात,",
    greetingAfternoon: "शुभ दोपहर,",
    greetingEvening: "शुभ संध्या,",
    residentSubtitle: "आपकी दैनिक दवा सुरक्षा साथी",
    allPillsDone: "बहुत बढ़िया! इस समय की सभी निर्धारित दवाएं पूरी हो गई हैं।",
    nextMedicineDue: "अगली दवा का समय",
    todaySchedule: "आज का शेड्यूल",
    
    // Elderly Actions
    activeReminderTitle: "दवा का समय हो गया!",
    activeReminderSub: "कृपया अपनी निर्धारित दवा अभी लें",
    iTookIt: "मैंने ले ली",
    iTookItSub: "दवा लेने की पुष्टि करें",
    remindMeLater: "बाद में याद दिलाएं",
    remindMeLaterSub: "10 मिनट के लिए रोकें",
    testVoiceBtn: "🔊 आवाज़ टेस्ट करें",
    listenAgainBtn: "🔊 रिमाइंडर दोबारा सुनें",
    needHelpBtn: "🚨 मुझे मदद चाहिए",
    needHelpSub: "तुरंत केयरगिवर को अलर्ट भेजता है",
    helpSentMsg: "केयरगिवर को मदद का संदेश भेज दिया गया है! कृपया शांत रहें।",

    // Escalation & Warnings
    medicineNotConfirmed: "दवा की पुष्टि नहीं हुई",
    noConfirmationReceived: "बुजुर्ग सदस्य से कोई पुष्टि प्राप्त नहीं हुई",
    escalationWarning: "केयरगिवर को अलर्ट भेजा गया: समय पर दवा की पुष्टि नहीं हुई।",
    timerSecondsRemaining: "केयरगिवर अलर्ट में शेष",
    seconds: "सेकंड",
    
    // Meal instructions
    after_food: "भोजन के बाद",
    before_food: "भोजन से पहले (खाली पेट)",
    with_food: "भोजन के साथ",
    dosage: "खुराक",
    time: "समय",

    // Voice Prompts (Text-to-Speech)
    voicePromptReminder: "आपकी दवा लेने का समय हो गया है: {medName}, {dosage}, {food}।",
    voicePromptHelp: "आपके केयरगिवर को मदद का अलर्ट भेज दिया गया है। कृपया घबराएं नहीं।",
    voicePromptTookIt: "धन्यवाद। आपकी दवा की पुष्टि दर्ज कर ली गई है।",
    voicePromptSnooze: "रिमाइंडर आगे बढ़ा दिया गया है। हम आपको फिर से याद दिलाएंगे।",
    voicePromptTest: "नमस्ते सुनीता जी। एल्डरली कनेक्ट का आवाज़ रिमाइंडर ठीक से काम कर रहा है।",

    // Caregiver Dashboard
    caregiverTitle: "केयरगिवर मॉनिटरिंग सेंटर",
    caregiverSubtitle: "सुरक्षा अलर्ट और दवा लेने की रियल-टाइम ट्रैकिंग",
    patientProfile: "मरीज की जानकारी",
    room: "स्थान",
    emergencyContact: "आपातकालीन संपर्क",
    statConfirmed: "आज ली गई दवाएं",
    statUnconfirmed: "अपुष्ट दवाएं",
    statActiveAlerts: "सक्रिय जरूरी अलर्ट",
    statTotalMeds: "कुल दवाएं",
    activeAlertsSection: "🚨 तत्काल लाइव अलर्ट",
    noAlertsNow: "सब ठीक है। इस समय कोई लंबित अलर्ट या मदद का अनुरोध नहीं है।",
    resolveAlertBtn: "हल हुआ चिह्नित करें",
    callResidentBtn: "कॉल करें",
    scheduleSection: "दवा का शेड्यूल",
    addNewMedication: "+ नई दवा जोड़ें",
    medNamePlaceholder: "दवा का नाम (उदा. पैरासिटामोल)",
    dosagePlaceholder: "खुराक (उदा. 500 मिलीग्राम)",
    notesPlaceholder: "विशेष निर्देश या डॉक्टर की सलाह",
    mealInstructionLabel: "भोजन का समय",
    saveMedBtn: "शेड्यूल सेव करें",
    cancelBtn: "रद्द करें",
    deleteMedBtn: "हटाएं",
    timelineSection: "दवा समय-रेखा (टाइमलाइन)",
    statusConfirmedBadge: "पुष्टि हुई ✓",
    statusUnconfirmedBadge: "पुष्टि नहीं हुई ⚠️",
    statusSnoozedBadge: "स्थगित ⏰",
    statusEmergencyBadge: "इमरजेंसी 🚨",
    resetDemoBtn: "🔄 डेमो रीसेट करें",
    triggerDemoReminderBtn: "🔔 तुरंत डेमो रिमाइंडर चलाएं"
  },

  mr: {
    appName: "एल्डरली कनेक्ट",
    appTagline: "आठवण करा → खात्री करा → सावध करा",
    elderlyMode: "👵 आजी/आजोबा मोड",
    caregiverMode: "👩‍⚕️ काळजीवाहक (केअरगिव्हर) डॅशबोर्ड",
    liveDemoMode: "⚡ डेमो टाइमर",
    liveDemoDesc: "कॉलेज सादरीकरणासाठी ३० सेकंदांचा डेमो टाइमर",
    
    // Greetings & Status
    greetingMorning: "शुभ प्रभात,",
    greetingAfternoon: "शुभ दुपार,",
    greetingEvening: "शुभ संध्याकाळ,",
    residentSubtitle: "तुमचा औषध सुरक्षिततेचा विश्वासू साथीदार",
    allPillsDone: "उत्तम! या वेळेची सर्व ठरलेली औषधे पूर्ण झाली आहेत.",
    nextMedicineDue: "पुढील औषधाची वेळ",
    todaySchedule: "आजचे औषध वेळापत्रक",
    
    // Elderly Actions
    activeReminderTitle: "औषधाची वेळ झाली!",
    activeReminderSub: "कृपया तुमचे नेमून दिलेले औषध आता घ्या",
    iTookIt: "मी औषध घेतले",
    iTookItSub: "औषध घेतल्याची खात्री करा",
    remindMeLater: "मला नंतर आठवण करा",
    remindMeLaterSub: "१० मिनिटांसाठी पुढे ढकला",
    testVoiceBtn: "🔊 आवाज तपासा",
    listenAgainBtn: "🔊 रिमाइंडर पुन्हा ऐका",
    needHelpBtn: "🚨 मला मदतीची गरज आहे",
    needHelpSub: "तातडीने केअरगिव्हरला सावध करते",
    helpSentMsg: "केअरगिव्हरकडे मदतीचा संदेश पाठवला आहे! कृपया शांत राहा.",

    // Escalation & Warnings
    medicineNotConfirmed: "औषधाची पुष्टी झाली नाही",
    noConfirmationReceived: "ज्येष्ठ नागरिकाकडून कोणतीही पुष्टी मिळाली नाही",
    escalationWarning: "केअरगिव्हरला संदेश: औषधाची वेळेवर पुष्टी झाली नाही.",
    timerSecondsRemaining: "केअरगिव्हर सतर्क होण्यास उरले",
    seconds: "सेकंद",
    
    // Meal instructions
    after_food: "जेवणानंतर",
    before_food: "जेवणापूर्वी (उपाशीपोटी)",
    with_food: "जेवणासोबत",
    dosage: "डोस",
    time: "वेळ",

    // Voice Prompts (Text-to-Speech)
    voicePromptReminder: "तुमचे औषध घेण्याची वेळ झाली आहे: {medName}, {dosage}, {food}.",
    voicePromptHelp: "तुमच्या काळजीवाहकाकडे मदतीचा संदेश पाठवला आहे. काळजी करू नका.",
    voicePromptTookIt: "धन्यवाद. औषध घेतल्याची नोंद झाली आहे.",
    voicePromptSnooze: "रिमाइंडर पुढे ढकलला आहे. आम्ही तुम्हाला पुन्हा आठवण करू.",
    voicePromptTest: "नमस्कार सुनिताजी. एल्डरली कनेक्टचा आवाज स्पष्टपणे काम करत आहे.",

    // Caregiver Dashboard
    caregiverTitle: "केअरगिव्हर नियंत्रण केंद्र",
    caregiverSubtitle: "सुरक्षा सूचना आणि औषध घेण्याचा रीअल-टाइम मागोवा",
    patientProfile: "रुग्णाची माहिती",
    room: "स्थान",
    emergencyContact: "तातडीचा संपर्क",
    statConfirmed: "आज घेतलेली औषधे",
    statUnconfirmed: "अपुष्ट औषधे",
    statActiveAlerts: "तातडीच्या सूचना",
    statTotalMeds: "एकूण औषधे",
    activeAlertsSection: "🚨 तत्काळ रीअल-टाइम सूचना",
    noAlertsNow: "सर्व सुरळीत आहे. या क्षणी कोणतीही प्रलंबित सूचना किंवा मदतीची विनंती नाही.",
    resolveAlertBtn: "निराकरण झाले",
    callResidentBtn: "कॉल करा",
    scheduleSection: "औषध वेळापत्रक",
    addNewMedication: "+ नवीन औषध जोडा",
    medNamePlaceholder: "औषधाचे नाव (उदा. पॅरासिटामॉल)",
    dosagePlaceholder: "डोस (उदा. ५०० मि.ग्रॅ.)",
    notesPlaceholder: "विशेष सूचना किंवा डॉक्टरांचा सल्ला",
    mealInstructionLabel: "जेवणाची वेळ",
    saveMedBtn: "वेळापत्रक जतन करा",
    cancelBtn: "रद्द करा",
    deleteMedBtn: "हटवा",
    timelineSection: "औषध वेळ-नोंद (टाइमलाइन)",
    statusConfirmedBadge: "पुष्टी झाली ✓",
    statusUnconfirmedBadge: "पुष्टी झाली नाही ⚠️",
    statusSnoozedBadge: "पुढे ढकलले ⏰",
    statusEmergencyBadge: "इमर्जन्सी 🚨",
    resetDemoBtn: "🔄 डेमो रीसेट करा",
    triggerDemoReminderBtn: "🔔 आता डेमो रिमाइंडर सुरू करा"
  }
};

// Export for browser or node
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TRANSLATIONS;
}
