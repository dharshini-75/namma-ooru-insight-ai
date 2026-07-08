import { useState, useEffect } from 'react';
import { Hero } from './components/Hero';
import { Dashboard } from './components/Dashboard';
import { CitizenPortal } from './components/CitizenPortal';
import { OfficialPortal } from './components/OfficialPortal';
import { BudgetSimulator } from './components/BudgetSimulator';
import { ComplaintTracker } from './components/ComplaintTracker';
import { db } from './config/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Landmark, AlertTriangle, ShieldCheck, Sun, Moon, Menu, X, LogIn, LogOut } from 'lucide-react';
import { AuthProvider, useAuth } from './components/AuthContext';
import { LanguageProvider, useLanguage } from './components/LanguageContext';

// Initial high-fidelity mock submissions (bilingual English/Tamil)
const INITIAL_MOCK_SUBMISSIONS = [
  {
    complaintId: "#NOI-2026-8001",
    name: "Ganesan",
    wardId: 8, // Avaniyapuram
    text: "Sewage water mixing in main drinking line near Avaniyapuram park / அவனியாபுரம் பூங்கா அருகில் குடிநீரில் கழிவுநீர் கலக்கிறது.",
    category: "Water",
    fileUrl: "https://images.unsplash.com/photo-1548802673-380ab8ebc7b7?w=600&auto=format&fit=crop&q=60",
    timestamp: "2026-07-05T08:00:00.000Z",
    status: "Pending"
  },
  {
    complaintId: "#NOI-2026-8002",
    name: "Murugan",
    wardId: 8, // Avaniyapuram
    text: "Drinking water supply is critical, only getting supply once in 12 days in our colony. Need storage tanks.",
    category: "Water",
    fileUrl: "",
    timestamp: "2026-07-05T09:12:00.000Z",
    status: "Pending"
  },
  {
    complaintId: "#NOI-2026-9001",
    name: "Dharshini",
    wardId: 9, // Villapuram
    text: "Road is completely damaged with deep potholes near the bus stop. High risk for two-wheelers / சாலை மிகவும் சேதமடைந்துள்ளது, இருசக்கர வாகனங்களுக்கு விபத்து நேரிடுகிறது.",
    category: "Roads",
    fileUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=600&auto=format&fit=crop&q=60",
    timestamp: "2026-07-05T10:04:00.000Z",
    status: "Pending"
  },
  {
    complaintId: "#NOI-2026-5001",
    name: "Manoj Kumar",
    wardId: 5, // Goripalayam
    text: "No street lights on Goripalayam main junction. Serious safety issues and accidents happening at night.",
    category: "Roads",
    fileUrl: "",
    timestamp: "2026-07-05T11:30:00.000Z",
    status: "Pending"
  },
  {
    complaintId: "#NOI-2026-6001",
    name: "Abirami",
    wardId: 6, // Vilangudi
    text: "Garbage dumping and waste pile up near government school gate. Creating severe health hazard for children / அரசு பள்ளி வாயில் அருகே குப்பை குவிந்து கிடக்கிறது, சுகாதார சீர்கேடு.",
    category: "Sanitation",
    fileUrl: "https://images.unsplash.com/photo-1616628188506-4bd8d66a9578?w=600&auto=format&fit=crop&q=60",
    timestamp: "2026-07-05T12:15:00.000Z",
    status: "Pending"
  }
];

function MainAppContent() {
  const { role, login, logout } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedWardId, setSelectedWardId] = useState<number>(1);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  
  // Login form fields
  const [loginEmail, setLoginEmail] = useState<string>('official@nammaooru.demo');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [submittingLogin, setSubmittingLogin] = useState<boolean>(false);
  const [loginFormError, setLoginFormError] = useState<string>('');

  const isFirebaseConfigured = (): boolean => {
    const key = import.meta.env.VITE_FIREBASE_API_KEY;
    return !!(key && key.trim() !== "");
  };

  // Sync dark mode class on document element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Load submissions from Firestore, LocalStorage, and Defaults
  const loadSubmissions = async () => {
    let allSubs = [...INITIAL_MOCK_SUBMISSIONS];

    // 1. Fetch from LocalStorage
    const localSaved = localStorage.getItem('nammaooru_submissions');
    if (localSaved) {
      try {
        const parsed = JSON.parse(localSaved);
        if (Array.isArray(parsed)) {
          allSubs = [...parsed, ...allSubs];
        }
      } catch {
        console.error("Local Cache parsing failed");
      }
    }

    // 2. Fetch from Firestore if configured
    if (isFirebaseConfigured()) {
      try {
        const q = query(collection(db, 'submissions'), orderBy('timestamp', 'desc'));
        const querySnapshot = await getDocs(q);
        const firestoreSubs: any[] = [];
        querySnapshot.forEach((docSnap) => {
          firestoreSubs.push(docSnap.data());
        });

        if (firestoreSubs.length > 0) {
          // Merge and avoid duplicate timestamps/text for demo robustness
          const merged = [...firestoreSubs];
          allSubs.forEach(s => {
            if (!merged.some(m => m.timestamp === s.timestamp && m.text === s.text)) {
              merged.push(s);
            }
          });
          allSubs = merged;
          setFirebaseConnected(true);
        }
      } catch (err) {
        console.warn("Firestore fetch failed. Using local storage + defaults.", err);
        setFirebaseConnected(false);
      }
    } else {
      setFirebaseConnected(false);
    }

    // Sort all submissions by timestamp descending
    allSubs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setSubmissions(allSubs);
  };

  const handleUpdateSubmissionStatus = async (timestamp: string, newStatus: string) => {
    // 1. Update local state
    const updatedSubs = submissions.map(sub => {
      if (sub.timestamp === timestamp) {
        return { ...sub, status: newStatus };
      }
      return sub;
    });
    setSubmissions(updatedSubs);

    // 2. Save to LocalStorage
    const localSaved = localStorage.getItem('nammaooru_submissions');
    if (localSaved) {
      try {
        const parsed = JSON.parse(localSaved);
        if (Array.isArray(parsed)) {
          const updatedLocal = parsed.map((sub: any) => {
            if (sub.timestamp === timestamp) {
              return { ...sub, status: newStatus };
            }
            return sub;
          });
          localStorage.setItem('nammaooru_submissions', JSON.stringify(updatedLocal));
        }
      } catch (err) {
        console.error("Failed to update status in localStorage", err);
      }
    }

    // 3. Update in Firestore if configured
    if (isFirebaseConfigured()) {
      try {
        const { query, collection, where, getDocs, updateDoc } = await import('firebase/firestore');
        const q = query(collection(db, 'submissions'), where('timestamp', '==', timestamp));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach(async (docSnap) => {
          await updateDoc(docSnap.ref, { status: newStatus });
        });
      } catch (err) {
        console.error("Failed to update status in Firestore", err);
      }
    }
  };

  const handleUpdateSubmissionAfterPhoto = async (timestamp: string, afterUrl: string) => {
    // 1. Update local state
    const updatedSubs = submissions.map(sub => {
      if (sub.timestamp === timestamp) {
        return { ...sub, afterFileUrl: afterUrl };
      }
      return sub;
    });
    setSubmissions(updatedSubs);

    // 2. Save to LocalStorage
    const localSaved = localStorage.getItem('nammaooru_submissions');
    if (localSaved) {
      try {
        const parsed = JSON.parse(localSaved);
        if (Array.isArray(parsed)) {
          const updatedLocal = parsed.map((sub: any) => {
            if (sub.timestamp === timestamp) {
              return { ...sub, afterFileUrl: afterUrl };
            }
            return sub;
          });
          localStorage.setItem('nammaooru_submissions', JSON.stringify(updatedLocal));
        }
      } catch (err) {
        console.error("Failed to update after-photo in localStorage", err);
      }
    }

    // 3. Update in Firestore if configured
    if (isFirebaseConfigured()) {
      try {
        const { query, collection, where, getDocs, updateDoc } = await import('firebase/firestore');
        const q = query(collection(db, 'submissions'), where('timestamp', '==', timestamp));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach(async (docSnap) => {
          await updateDoc(docSnap.ref, { afterFileUrl: afterUrl });
        });
      } catch (err) {
        console.error("Failed to update after-photo in Firestore", err);
      }
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingLogin(true);
    setLoginFormError('');
    try {
      await login(loginEmail, loginPassword);
      setActiveTab('dashboard'); // Redirect to dashboard upon login
      setMobileMenuOpen(false);
    } catch (err: any) {
      setLoginFormError(err.message || 'Login failed.');
    } finally {
      setSubmittingLogin(false);
    }
  };

  const handleLogoutClick = async () => {
    await logout();
    setActiveTab('dashboard');
    setMobileMenuOpen(false);
  };

  // Route guard: if tab is official-only and user is citizen, force dashboard tab
  useEffect(() => {
    const officialTabs = ['officials-portal', 'budget'];
    if (role !== 'official' && officialTabs.includes(activeTab)) {
      setActiveTab('dashboard');
    }
  }, [activeTab, role]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-200">
      
      {/* Top Banner Navigation Bar */}
      <nav className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo and Brand */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}>
              <Landmark className="h-6 w-6 text-gov-400" />
              <div>
                <span className="font-black tracking-tight text-sm sm:text-base text-white">Namma Ooru Insight AI</span>
                <span className="block text-3xs font-semibold text-slate-400 -mt-1 uppercase tracking-wider">Corporation decision support</span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-3 py-2 rounded-md font-bold transition-all cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-gov-600 text-white font-black'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {role === 'official' ? t('dashboard') : t('home')}
              </button>

              {role !== 'official' && (
                <button
                  onClick={() => setActiveTab('track-complaint')}
                  className={`px-3 py-2 rounded-md font-bold transition-all cursor-pointer ${
                    activeTab === 'track-complaint'
                      ? 'bg-gov-600 text-white font-black'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {t('trackComplaint')}
                </button>
              )}

              {role !== 'official' && (
                <button
                  onClick={() => setActiveTab('citizen')}
                  className={`px-3 py-2 rounded-md font-bold transition-all cursor-pointer ${
                    activeTab === 'citizen'
                      ? 'bg-gov-600 text-white font-black'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {t('submitPriority')}
                </button>
              )}

              {role === 'official' && (
                <>
                  <button
                    onClick={() => setActiveTab('officials-portal')}
                    className={`px-3 py-2 rounded-md font-bold transition-all cursor-pointer ${
                      activeTab === 'officials-portal'
                        ? 'bg-gov-600 text-white font-black'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {t('prioritySchedule')}
                  </button>

                  <button
                    onClick={() => setActiveTab('budget')}
                    className={`px-3 py-2 rounded-md font-bold transition-all cursor-pointer ${
                      activeTab === 'budget'
                        ? 'bg-gov-600 text-white font-black'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {t('budgetSimulator')}
                  </button>
                </>
              )}

              {/* Login/Logout Button */}
              {role === 'official' ? (
                <button
                  onClick={handleLogoutClick}
                  className="ml-2 flex items-center gap-1 px-3 py-2 rounded-md font-bold bg-red-700 hover:bg-red-600 text-white cursor-pointer transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  {t('logout')}
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab('login')}
                  className={`ml-2 flex items-center gap-1 px-3 py-2 rounded-md font-bold transition-all cursor-pointer ${
                    activeTab === 'login'
                      ? 'bg-gov-600 text-white'
                      : 'bg-slate-800 text-gov-400 hover:bg-slate-700 border border-gov-500/30'
                  }`}
                >
                  <LogIn className="h-4 w-4" />
                  {t('login')}
                </button>
              )}

              {/* Theme Toggle Button */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="ml-2 p-2 rounded-full hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-gov-400" />}
              </button>

              {/* Language Switcher Button (FIX 5) */}
              <button
                onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
                className="ml-2 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 text-2xs transition-all cursor-pointer flex items-center gap-1 font-bold"
              >
                <span className={language === 'en' ? 'text-gov-400 font-extrabold' : 'text-slate-400'}>EN</span>
                <span className="text-slate-600">|</span>
                <span className={language === 'ta' ? 'text-gov-400 font-extrabold' : 'text-slate-400'}>தமிழ்</span>
              </button>
            </div>

            {/* Mobile Nav Toggle */}
            <div className="flex items-center gap-2 md:hidden">
              {/* Theme Toggle on Mobile */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-full hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-gov-400" />}
              </button>

              {/* Language Switcher on Mobile (FIX 5) */}
              <button
                onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
                className="px-2.5 py-1.5 rounded bg-slate-800 text-slate-350 border border-slate-750 text-2xs transition-colors cursor-pointer flex items-center gap-1 font-bold"
              >
                <span className={language === 'en' ? 'text-gov-400 font-extrabold' : 'text-slate-400'}>EN</span>
                <span className="text-slate-600">|</span>
                <span className={language === 'ta' ? 'text-gov-400 font-extrabold' : 'text-slate-400'}>தமிழ்</span>
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md focus:outline-none cursor-pointer"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900 border-t border-slate-800 py-3 px-4 space-y-2">
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
              className={`block w-full text-left px-3 py-2 rounded-md text-base font-bold ${
                activeTab === 'dashboard' ? 'bg-gov-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {role === 'official' ? t('dashboard') : t('home')}
            </button>

            {role !== 'official' && (
              <button
                onClick={() => { setActiveTab('track-complaint'); setMobileMenuOpen(false); }}
                className={`block w-full text-left px-3 py-2 rounded-md text-base font-bold ${
                  activeTab === 'track-complaint' ? 'bg-gov-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {t('trackComplaint')}
              </button>
            )}

            {role !== 'official' && (
              <button
                onClick={() => { setActiveTab('citizen'); setMobileMenuOpen(false); }}
                className={`block w-full text-left px-3 py-2 rounded-md text-base font-bold ${
                  activeTab === 'citizen' ? 'bg-gov-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {t('submitPriority')}
              </button>
            )}

            {role === 'official' && (
              <>
                <button
                  onClick={() => { setActiveTab('officials-portal'); setMobileMenuOpen(false); }}
                  className={`block w-full text-left px-3 py-2 rounded-md text-base font-bold ${
                    activeTab === 'officials-portal' ? 'bg-gov-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {t('prioritySchedule')}
                </button>

                <button
                  onClick={() => { setActiveTab('budget'); setMobileMenuOpen(false); }}
                  className={`block w-full text-left px-3 py-2 rounded-md text-base font-bold ${
                    activeTab === 'budget' ? 'bg-gov-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {t('budgetSimulator')}
                </button>
              </>
            )}

            {role === 'official' ? (
              <button
                onClick={handleLogoutClick}
                className="w-full text-left px-3 py-2 rounded-md text-base font-bold bg-red-700 text-white flex items-center gap-1"
              >
                <LogOut className="h-5 w-5" />
                {t('logout')}
              </button>
            ) : (
              <button
                onClick={() => { setActiveTab('login'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3 py-2 rounded-md text-base font-bold flex items-center gap-1 ${
                  activeTab === 'login' ? 'bg-gov-600 text-white' : 'text-slate-350 hover:bg-slate-800'
                }`}
              >
                <LogIn className="h-5 w-5" />
                {t('login')}
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Hero section rendered on landing home page */}
      {activeTab === 'dashboard' && role !== 'official' && (
        <Hero onNavigate={(tabId) => setActiveTab(tabId)} />
      )}

      {/* Connection Indicator Alert */}
      {firebaseConnected && role === 'official' && (
        <div className="max-w-7xl mx-auto px-4 mt-4 w-full">
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Secure real-time sync with Google Cloud Firestore active. Data audits verified.</span>
          </div>
        </div>
      )}

      {/* Main Content Layout */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {activeTab === 'dashboard' && (
          <Dashboard 
            selectedWardId={selectedWardId} 
            setSelectedWardId={setSelectedWardId} 
            role={role} 
          />
        )}

        {activeTab === 'track-complaint' && (
          <ComplaintTracker submissions={submissions} />
        )}

        {activeTab === 'citizen' && (
          <CitizenPortal 
            onSubmissionSuccess={loadSubmissions}
            addLocalSubmission={(newSub) => {
              const localSaved = localStorage.getItem('nammaooru_submissions');
              let localList = [];
              if (localSaved) {
                try {
                  localList = JSON.parse(localSaved);
                } catch {
                  localList = [];
                }
              }
              const updatedLocal = [newSub, ...localList];
              localStorage.setItem('nammaooru_submissions', JSON.stringify(updatedLocal));
              // Sync memory state
              setSubmissions(prev => [newSub, ...prev]);
            }}
          />
        )}

        {activeTab === 'officials-portal' && role === 'official' && (
          <OfficialPortal 
            submissions={submissions} 
            onRefreshSubmissions={loadSubmissions}
            onUpdateSubmissionStatus={handleUpdateSubmissionStatus}
            onUpdateSubmissionAfterPhoto={handleUpdateSubmissionAfterPhoto}
          />
        )}

        {activeTab === 'budget' && role === 'official' && (
          <BudgetSimulator />
        )}

        {/* Officials Login Form Screen */}
        {activeTab === 'login' && role !== 'official' && (
          <div className="max-w-md mx-auto my-12 bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-200">
            <div className="bg-slate-900 text-white p-5 border-b border-slate-800">
              <h3 className="text-lg font-bold">{t('adminLoginTitle')}</h3>
              <p className="text-slate-400 text-2xs mt-1">{t('adminLoginDesc')}</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
              
              {loginFormError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs rounded-lg flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <span>{loginFormError}</span>
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-650 dark:text-slate-400 mb-1">
                  {t('adminEmailLabel')}
                </label>
                <input
                  type="email"
                  id="login-email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@nammaooru.demo"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg focus:ring-gov-500 focus:border-gov-500 p-2.5"
                  required
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-655 dark:text-slate-400 mb-1">
                  {t('adminPasscodeLabel')}
                </label>
                <input
                  type="password"
                  id="login-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter passcode"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg focus:ring-gov-500 focus:border-gov-500 p-2.5"
                  required
                />
              </div>

              {/* Login Button with Solid and Visible Colors (FIX 1) */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submittingLogin}
                  className="w-full py-2.5 px-4 bg-gov-600 hover:bg-gov-500 text-white text-sm font-extrabold rounded-lg cursor-pointer transition-all text-center disabled:opacity-50 shadow-md hover:shadow-gov-500/10"
                >
                  {submittingLogin ? t('loggingInBtn') : t('loginBtn')}
                </button>
              </div>
              
              <div className="text-center bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80">
                <p className="text-2xs text-slate-500 dark:text-slate-400 leading-normal">
                  <span className="font-bold text-gov-500 block mb-0.5">{t('demoAccountInfo')}</span>
                  {t('demoDetails')}
                </p>
              </div>
            </form>
          </div>
        )}

      </main>

      {/* Sleek Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-slate-500 text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 Namma Ooru Insight AI. Madurai Corporation. Built for GDG Cloud Madurai.</p>
          <p className="text-slate-600">AI-powered analytical decision support dashboard for Municipal Representatives.</p>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <MainAppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
