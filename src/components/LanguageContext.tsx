import React, { createContext, useContext, useState } from 'react';

export type Language = 'en' | 'ta';

export const translations = {
  en: {
    // Nav & Header
    home: "Home",
    dashboard: "Ward Overview",
    submitPriority: "Raise a Complaint",
    prioritySchedule: "Prioritized Action Plan",
    budgetSimulator: "Development Impact Forecast",
    login: "Officials Portal",
    trackComplaint: "Track Complaint",
    logout: "Logout",
    systemStatus: "System Status",
    aiActive: "AI Engine Active",
    constituency: "Madurai Corporation",
    totalWards: "20 Wards",
    citizens: "~8.2 Lakhs",
    
    // Hero Section
    heroTitle: "Namma Ooru Insight AI",
    heroSubtitle: "Constituency Overview",
    heroTagline: "Not just complaints — we prioritize development using real data.",
    heroDesc: "An evidence-based platform that optimizes development funds using citizen priorities and ward-level benchmarks.",
    viewInsights: "View Ward Insights",
    submitEvidence: "Submit Evidence-Based Complaint",
    aiReasoningTitle: "AI Reasoning:",
    aiReasoningText: "Optimizing development funds in real time.",

    // Login Page
    adminLoginTitle: "Government Representative Login",
    adminLoginDesc: "Secure administrative access for ward corporators, municipal commissioners, and development engineers.",
    adminEmailLabel: "Administrative Email ID",
    adminPasscodeLabel: "Security Passcode",
    loginBtn: "Login",
    loggingInBtn: "Logging In...",
    demoAccountInfo: "Demo Account Information",
    demoDetails: "Email: official@nammaooru.demo | Passcode: Any password",

    // Citizen Portal
    citizenPortalTitle: "Citizen Evidence Portal",
    citizenPortalDesc: "Submit localized infrastructure deficits directly to the municipal prioritization engine. Attach image evidence for verification.",
    fullnameLabel: "Citizen Full Name",
    fullnamePlaceholder: "Enter your full name",
    wardLabel: "Select Ward Location",
    wardPlaceholder: "Select the ward where the issue is located",
    categoryLabel: "Deficit Infrastructure Category",
    categoryPlaceholder: "Select category",
    photoLabel: "Upload Photo Evidence",
    descLabel: "Detailed Description of Deficit",
    descPlaceholder: "Provide specific details of pothole locations, schools lacking benches, water leakage, etc. (Tamil/English)",
    voiceBtn: "Voice Input",
    voiceListening: "Listening... Speak now",
    voiceNote: "You can type or speak in Tamil script. The system reads and classifies Tamil text natively using built-in AI language understanding.",
    submitBtn: "Submit Complaint",
    submittingBtn: "Saving Complaint...",
    submitSuccess: "Complaint raised successfully! The AI engine has queued it for routing.",
    submitError: "Failed to submit complaint. Please try again.",

    // Dashboard
    dashboardTitle: "Constituency Infrastructure Planner",
    dashboardDesc: "Select a ward to view demographic data, facility audits, and planning insights.",
    selectedWardLabel: "Selected Ward:",
    gisMapTitle: "Madurai Ward GIS Nodes",
    goodLabel: "Good (≥6.5)",
    moderateLabel: "Moderate (4.5–6.4)",
    criticalLabel: "Critical (<4.5)",
    mapNote: "Click any ward marker on the map to inspect details. Markers are colored according to safety/access audit indices.",
    wardStatsTitle: "Ward Overview",
    population: "Population",
    govtSchools: "Govt Schools",
    healthCenters: "Health Centers (PHC)",
    publicParks: "Public Parks",
    busStops: "Bus Stops",
    auditStatus: "Audit Status",
    compliant: "Compliant",
    waterAccessScore: "Water Access Score",
    roadQualityScore: "Road Quality Score",
    aiGapAnalysisTitle: "AI Infrastructure Gap Analysis",
    gapAnalysisNote: "Based on standard municipal criteria: 1 school/6.6k people, 1 health clinic/20k people, and minimum utility score thresholds.",
    lockedNoticeTitle: "Official Information Hidden",
    lockedNoticeDesc: "Water scores, road safety scores, and AI-powered infrastructure gap analyses are hidden for citizen privacy and administrative security. If you are a Municipal Representative or Corporator, please log in in the top right to access full GIS maps and analytical tools.",

    // Priority Schedule
    priorityEngineTitle: "AI Constituency Prioritization Engine",
    priorityEngineDesc: "Our AI engine aggregates reports across 20 wards, cross-references infrastructure indexes, and outputs real-time agency routing priorities.",
    simulationActive: "Simulation Mode Active:",
    simulationBannerText: "Showing simulated priority adjustments. Real Firestore records are untouched.",
    disableSimBtn: "Disable Simulation",
    filterDept: "Filter Department:",
    allDepts: "All Departments",
    lastUpdated: "Last updated:",
    rankedInterventionsTitle: "Prioritized Action Plan",
    wardsDisplayed: "Wards displayed",
    wardNameHeader: "Ward Name",
    urgencyHeader: "Urgency (1-10)",
    deptHeader: "Assigned Department",
    statusHeader: "Status",
    actionsHeader: "Actions",
    dprBtn: "DPR",
    aiDiagnosticHeader: "AI Issue Diagnostic",
    waterIndex: "Water Index",
    roadIndex: "Road Quality Index",
    affectedConstituents: "Constituents Affected",
    evidenceLogFeed: "Evidence Log Feed",
    evidenceLogFeedDesc: "Raw logs of active citizen submissions.",
    viewEvidenceImage: "View Evidence Image",
    evidenceAttached: "Evidence attached",
    simulationModeBtn: "Simulation Mode",
    simulationActiveBtn: "Simulation Active",
    refreshPrioritiesBtn: "Refresh Priorities",
    noMatchingRows: "No matching priority rows found.",
    trySwitchingSim: "Try switching simulation mode or changing the department filter.",

    // Budget Simulator
    budgetSimulatorTitle: "Development Impact Forecast",
    budgetSimulatorDesc: "Simulate municipal fund allocation across Madurai wards based on population and infrastructure audits.",
    downloadReportBtn: "Download Report",
    saveScenarioBtn: "Save Scenario",
    totalAllocationFund: "Total Allocation Fund:",
    targetSector: "Target Infrastructure Sector:",
    allCategories: "All Categories (Pro-rated Deficit)",
    waterOnly: "Water Infrastructure Only",
    roadsOnly: "Road Infrastructure Only",
    restrictsFunding: "Restricts funding to deficit wards in the selected category.",
    projectedImprovement: "Projected Infrastructure Index Improvement",
    currentAvg: "Current Average:",
    projectedAvg: "Projected:",
    indexIncrease: "Index Increase",
    savedScenariosTitle: "Saved Scenarios Comparison",
    fundedWardsLabel: "Funded Wards",
    citizensLabel: "citizens",
    indexImpactLabel: "Index Impact",
    improvementLabel: "improvement",
    loadScenarioBtn: "Load Scenario Parameters",
    budgetChartTitle: "Budget Distribution Chart",
    waterPriority: "Water Priority",
    roadPriority: "Road Priority",
    noActiveAllocations: "No active allocations. Increase the budget corpus.",
    simulationStats: "Simulation Statistics",
    targetedWards: "Targeted Wards",
    peopleBenefited: "People Benefited",
    fundsDistributedNote: "Funds are distributed proportionally based on ward infrastructure deficits and population density.",
    aiBudgetForecastTitle: "AI Budget Impact Forecast",
    forecastNote: "Forecast matches projected 2030 development indexes based on proportional budget distribution math.",
    simulationNarrativeBadge: "Simulation Narrative",
    aiForecastBadge: "AI Forecast",
    runningAIForecast: "Running AI budget impact forecasting..."
  },
  ta: {
    // Nav & Header
    home: "முகப்பு",
    dashboard: "வார்டு கண்ணோட்டம்",
    submitPriority: "புகார் அளிக்கவும்",
    prioritySchedule: "முன்னுரிமை அளிக்கப்பட்ட செயல் திட்டம்",
    budgetSimulator: "வளர்ச்சி தாக்க முன்னறிவிப்பு",
    login: "அதிகாரிகள் போர்டல்",
    trackComplaint: "புகார் கண்காணிப்பு",
    logout: "வெளியேறு",
    systemStatus: "கணினி நிலை",
    aiActive: "செயற்கை நுண்ணறிவு இயந்திரம் செயலில் உள்ளது",
    constituency: "மதுரை மாநகராட்சி",
    totalWards: "20 வார்டுகள்",
    citizens: "~8.2 லட்சம் மக்கள்",
    
    // Hero Section
    heroTitle: "நம்ம ஊரு இன்சைட் AI",
    heroSubtitle: "தொகுதி கண்ணோட்டம்",
    heroTagline: "புகார்கள் மட்டும் அல்ல — உண்மையான தரவுகளின் அடிப்படையில் வளர்ச்சித் திட்டங்களை முன்னுரிமைப்படுத்துகிறோம்.",
    heroDesc: "குடிமக்களின் முன்னுரிமைகள் மற்றும் வார்டு அளவிலான உள்கட்டமைப்பை ஒருங்கிணைத்து வளர்ச்சி நிதியை மேம்படுத்தும் ஒரு தளம்.",
    viewInsights: "வார்டு விவரங்களைக் காண்க",
    submitEvidence: "சான்றுகள் அடிப்படையிலான புகாரை சமர்ப்பிக்கவும்",
    aiReasoningTitle: "பகுப்பாய்வு:",
    aiReasoningText: "வளர்ச்சி நிதியை நிஜ நேரத்தில் மேம்படுத்துதல்.",

    // Login Page
    adminLoginTitle: "அரசு பிரதிநிதி உள்நுழைவு",
    adminLoginDesc: "வார்டு உறுப்பினர்கள், நகராட்சி ஆணையர்கள் மற்றும் மேம்பாட்டு பொறியாளர்களுக்கான பாதுகாப்பான நிர்வாக அணுகல்.",
    adminEmailLabel: "நிர்வாக மின்னஞ்சல் ஐடி",
    adminPasscodeLabel: "பாதுகாப்பு கடவுக்குறியீடு",
    loginBtn: "உள்நுழை",
    loggingInBtn: "உள்நுழைகிறது...",
    demoAccountInfo: "டெமோ கணக்குத் தகவல்",
    demoDetails: "மின்னஞ்சல்: official@nammaooru.demo | கடவுக்குறியீடு: ஏதேனும் ஒரு கடவுச்சொல்",

    // Citizen Portal
    citizenPortalTitle: "குடிமக்கள் சான்று தளம்",
    citizenPortalDesc: "உள்ளூர் உள்கட்டமைப்பு குறைபாடுகளை நேரடியாக நகராட்சி முன்னுரிமை இயந்திரத்தில் சமர்ப்பிக்கவும். சரிபார்ப்பிற்காக புகைப்பட ஆதாரங்களை இணைக்கவும்.",
    fullnameLabel: "குடிமகன் முழு பெயர்",
    fullnamePlaceholder: "உங்கள் முழு பெயரை உள்ளிடவும்",
    wardLabel: "வார்டு இருப்பிடத்தைத் தேர்ந்தெடுக்கவும்",
    wardPlaceholder: "பிரச்சனை இருக்கும் வார்டைத் தேர்ந்தெடுக்கவும்",
    categoryLabel: "குறைபாடுள்ள உள்கட்டமைப்பு வகை",
    categoryPlaceholder: "வகையைத் தேர்ந்தெடுக்கவும்",
    photoLabel: "புகைப்பட ஆதாரத்தை பதிவேற்றவும்",
    descLabel: "குறைபாட்டின் விரிவான விளக்கம்",
    descPlaceholder: "குடிநீர் கசிவு, பழுதடைந்த சாலைகள், பள்ளி வசதி குறைபாடுகள் போன்றவற்றின் விவரங்களை வழங்கவும் (தமிழ்/ஆங்கிலம்)",
    voiceBtn: "குரல் உள்ளீடு",
    voiceListening: "கேட்கிறது... இப்போது பேசவும்",
    voiceNote: "நீங்கள் தமிழில் தட்டச்சு செய்யவோ அல்லது பேசவோ முடியும். உள்ளமைக்கப்பட்ட செயற்கை நுண்ணறிவு மொழி புரிந்துணர்வைப் பயன்படுத்தி தமிழ் உரையை கணினி நேரடியாகப் படிக்கிறது.",
    submitBtn: "புகாரைச் சமர்ப்பிக்கவும்",
    submittingBtn: "புகார் சேமிக்கப்படுகிறது...",
    submitSuccess: "புகார் வெற்றிகரமாக பதிவு செய்யப்பட்டது! செயற்கை நுண்ணறிவு இயந்திரம் அதை வரிசைப்படுத்தியுள்ளது.",
    submitError: "புகாரைச் சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",

    // Dashboard
    dashboardTitle: "தொகுதி உள்கட்டமைப்பு திட்டமிடுபவர்",
    dashboardDesc: "வார்டு வாரியான மக்கள்தொகை தரவு, வசதி தணிக்கைகள் மற்றும் திட்டமிடல் நுண்ணறிவுகளைக் காண ஒரு வார்டைத் தேர்ந்தெடுக்கவும்.",
    selectedWardLabel: "தேர்ந்தெடுக்கப்பட்ட வார்டு:",
    gisMapTitle: "மதுரை வார்டு ஜிஐஎஸ் முனைகள்",
    goodLabel: "நன்று (≥6.5)",
    moderateLabel: "மிதமானது (4.5–6.4)",
    criticalLabel: "மிகவும் குறைவு (<4.5)",
    mapNote: "விவரங்களை ஆய்வு செய்ய வரைபடத்தில் உள்ள வார்டு குறிப்பானை கிளிக் செய்யவும். பாதுகாப்பு/அணுகல் தணிக்கை குறியீடுகளின்படி குறிப்பான்கள் வண்ணமயமாக்கப்பட்டுள்ளன.",
    wardStatsTitle: "வார்டு கண்ணோட்டம்",
    population: "மக்கள் தொகை",
    govtSchools: "அரசு பள்ளிகள்",
    healthCenters: "சுகாதார நிலையங்கள் (PHC)",
    publicParks: "பொது பூங்காக்கள்",
    busStops: "பேருந்து நிறுத்தங்கள்",
    auditStatus: "தணிக்கை நிலை",
    compliant: "இணக்கமானது",
    waterAccessScore: "குடிநீர் அணுகல் மதிப்பெண்",
    roadQualityScore: "சாலை தர மதிப்பெண்",
    aiGapAnalysisTitle: "செயற்கை நுண்ணறிவு உள்கட்டமைப்பு இடைவெளி பகுப்பாய்வு",
    gapAnalysisNote: "நிலையான நகராட்சி அளவுகோல்களின் அடிப்படையில்: 1 பள்ளி/6.6k மக்கள், 1 சுகாதார நிலையம்/20k மக்கள், மற்றும் குறைந்தபட்ச பயன்பாட்டு மதிப்பெண் வரம்புகள்.",
    lockedNoticeTitle: "அதிகாரப்பூர்வ தகவல்கள் மறைக்கப்பட்டுள்ளன",
    lockedNoticeDesc: "குடிமக்கள் தனியுரிமை மற்றும் நிர்வாகப் பாதுகாப்பிற்காக குடிநீர் மதிப்பெண்கள், சாலை பாதுகாப்பு மதிப்பெண்கள் மற்றும் செயற்கை நுண்ணறிவு உள்கட்டமைப்பு இடைவெளி பகுப்பாய்வு ஆகியவை மறைக்கப்பட்டுள்ளன. நீங்கள் ஒரு அரசு பிரதிநிதி அல்லது வார்டு உறுப்பினர் எனில், முழு வரைபடம் மற்றும் பகுப்பாய்வுக் கருவிகளை அணுக மேலே உள்நுழையவும்.",

    // Priority Schedule
    priorityEngineTitle: "செயற்கை நுண்ணறிவு தொகுதி முன்னுரிமை இயந்திரம்",
    priorityEngineDesc: "எங்கள் செயற்கை நுண்ணறிவு இயந்திரம் 20 வார்டுகளின் அறிக்கைகளைத் தொகுத்து, உள்கட்டமைப்பு குறியீடுகளை ஒப்பிட்டு, உண்மையான நேரத்தில் துறைக்கான முன்னுரிமைகளை வெளியிடுகிறது.",
    simulationActive: "மாதிரி உருவகப்படுத்துதல் செயலில் உள்ளது:",
    simulationBannerText: "மாதிரி முன்னுரிமை மாற்றங்கள் காட்டப்படுகின்றன. அசல் பயனர் தரவுகள் மாறாது.",
    disableSimBtn: "மாதிரியை முடக்கு",
    filterDept: "துறையை வடிகட்டவும்:",
    allDepts: "அனைத்து துறைகளும்",
    lastUpdated: "கடைசியாக புதுப்பிக்கப்பட்டது:",
    rankedInterventionsTitle: "முன்னுரிமை அளிக்கப்பட்ட செயல் திட்டம்",
    wardsDisplayed: "காட்டப்படும் வார்டுகள்",
    wardNameHeader: "வார்டின் பெயர்",
    urgencyHeader: "அவசரம் (1-10)",
    deptHeader: "ஒதுக்கப்பட்ட துறை",
    statusHeader: "நிலை",
    actionsHeader: "செயல்கள்",
    dprBtn: "டிபிஆர் அறிக்கை",
    aiDiagnosticHeader: "செயற்கை நுண்ணறிவு குறைபாடு கண்டறிதல்",
    waterIndex: "குடிநீர் குறியீடு",
    roadIndex: "சாலை தரக் குறியீடு",
    affectedConstituents: "பாதிக்கப்பட்ட குடிமக்கள்",
    evidenceLogFeed: "குடிமக்கள் புகார்கள் பதிவு",
    evidenceLogFeedDesc: "குடிமக்களின் நேரடி சமர்ப்பிப்புகள்.",
    viewEvidenceImage: "ஆதாரப் படத்தைக் காட்டு",
    evidenceAttached: "ஆதாரம் இணைக்கப்பட்டுள்ளது",
    simulationModeBtn: "மாதிரி உருவகப்படுத்துதல்",
    simulationActiveBtn: "உருவகப்படுத்துதல் செயலில் உள்ளது",
    refreshPrioritiesBtn: "முன்னுரிமைகளை புதுப்பி",
    noMatchingRows: "பொருந்தும் முன்னுரிமை வார்டுகள் எதுவும் இல்லை.",
    trySwitchingSim: "உருவகப்படுத்துதலை மாற்றவும் அல்லது துறை வடிகட்டியை மாற்றவும்.",

    // Budget Simulator
    budgetSimulatorTitle: "வளர்ச்சி தாக்க முன்னறிவிப்பு",
    budgetSimulatorDesc: "மக்கள் தொகை மற்றும் உள்கட்டமைப்பு தணிக்கைகளின் அடிப்படையில் மதுரை வார்டுகளுக்கான நிதி ஒதுக்கீட்டை உருவகப்படுத்துங்கள்.",
    downloadReportBtn: "அறிக்கையைப் பதிவிறக்கு",
    saveScenarioBtn: "திட்டத்தைச் சேமி",
    totalAllocationFund: "மொத்த ஒதுக்கீடு நிதி:",
    targetSector: "இலக்கு உள்கட்டமைப்பு துறை:",
    allCategories: "அனைத்து பிரிவுகளும் (விகிதாச்சார பற்றாக்குறை)",
    waterOnly: "குடிநீர் உள்கட்டமைப்பு மட்டும்",
    roadsOnly: "சாலை உள்கட்டமைப்பு மட்டும்",
    restrictsFunding: "தேர்ந்தெடுக்கப்பட்ட பிரிவில் பற்றாக்குறை உள்ள வார்டுகளுக்கு மட்டுமே நிதியை கட்டுப்படுத்துகிறது.",
    projectedImprovement: "மதிப்பிடப்பட்ட உள்கட்டமைப்பு குறியீடு மேம்பாடு",
    currentAvg: "தற்போதைய சராசரி:",
    projectedAvg: "மதிப்பிடப்பட்டது:",
    indexIncrease: "குறியீடு அதிகரிப்பு",
    savedScenariosTitle: "சேமிக்கப்பட்ட திட்டங்கள் ஒப்பீடு",
    fundedWardsLabel: "நிதி அளிக்கப்பட்ட வார்டுகள்",
    citizensLabel: "குடிமக்கள்",
    indexImpactLabel: "குறியீடு தாக்கம்",
    improvementLabel: "மேம்பாடு",
    loadScenarioBtn: "திட்ட அளவுருக்களை ஏற்று",
    budgetChartTitle: "பட்ஜெட் விநியோக விளக்கப்படம்",
    waterPriority: "குடிநீர் முன்னுரிமை",
    roadPriority: "சாலை முன்னுரிமை",
    noActiveAllocations: "செயலில் ஒதுக்கீடுகள் எதுவும் இல்லை. பட்ஜெட் நிதியை அதிகரிக்கவும்.",
    simulationStats: "உருவகப்படுத்துதல் புள்ளிவிவரங்கள்",
    targetedWards: "இலக்கு வார்டுகள்",
    peopleBenefited: "பயனடைந்த மக்கள்",
    fundsDistributedNote: "நிதி பற்றாக்குறை மற்றும் மக்கள் தொகை அடிப்படையில் விநியோகிக்கப்படுகிறது.",
    aiBudgetForecastTitle: "நிதி தாக்கத்தின் செயற்கை நுண்ணறிவு முன்னறிவிப்பு",
    forecastNote: "நிதி தாக்க முன்னறிவிப்பு விகிதாச்சார பட்ஜெட் விநியோக கணிதத்தின் அடிப்படையில் 2030 வளர்ச்சி குறியீடுகளுடன் பொருந்துகிறது.",
    simulationNarrativeBadge: "உருவகப்படுத்துதல் உரை",
    aiForecastBadge: "முன்னறிவிப்பு",
    runningAIForecast: "செயற்கை நுண்ணறிவு பட்ஜெட் தாக்க முன்னறிவிப்பு இயங்குகிறது..."
  }
};

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
}>({
  language: 'en',
  setLanguage: () => {},
  t: (key) => translations.en[key]
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('nammaooru_language');
    return (saved === 'en' || saved === 'ta') ? saved : 'en';
  });

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('nammaooru_language', lang);
  };

  const t = (key: keyof typeof translations.en) => {
    return translations[language][key] || translations.en[key] || String(key);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
