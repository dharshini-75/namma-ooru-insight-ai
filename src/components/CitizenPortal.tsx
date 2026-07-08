import React, { useState, useEffect } from 'react';
import { wardData } from '../data/wardData';
import { db, storage } from '../config/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Upload, CheckCircle2, AlertCircle, Loader2, Mic, MicOff, Globe } from 'lucide-react';
import { useLanguage } from './LanguageContext';

interface CitizenPortalProps {
  onSubmissionSuccess: () => void;
  // Local state sync callback in case Firebase is offline
  addLocalSubmission: (sub: any) => void;
}

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const CitizenPortal: React.FC<CitizenPortalProps> = ({ onSubmissionSuccess, addLocalSubmission }) => {
  const { language, t } = useLanguage();
  
  const [name, setName] = useState<string>('');
  const [wardId, setWardId] = useState<number>(wardData[0].id);
  const [category, setCategory] = useState<string>('Water');
  const [complaintText, setComplaintText] = useState<string>('');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);

  // Status states
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isFirebaseDemo, setIsFirebaseDemo] = useState<boolean>(false);

  // Speech Recognition states
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechLang, setSpeechLang] = useState<'ta-IN' | 'en-IN'>('ta-IN');
  const [recognitionSupported] = useState<boolean>(() => !!SpeechRecognition);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  const [lastComplaintId, setLastComplaintId] = useState<string>('');



  // Sync speech language default based on active site language
  useEffect(() => {
    setSpeechLang(language === 'ta' ? 'ta-IN' : 'en-IN');
  }, [language]);

  useEffect(() => {
    if (recognitionSupported) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setComplaintText(prev => prev ? prev + ' ' + transcript : transcript);
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error", e);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      setRecognitionInstance(rec);
    }
  }, [recognitionSupported]);

  // Update language dynamically on recognition instance
  useEffect(() => {
    if (recognitionInstance) {
      recognitionInstance.lang = speechLang;
    }
  }, [speechLang, recognitionInstance]);

  const toggleListening = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!recognitionInstance) return;

    if (isListening) {
      recognitionInstance.stop();
    } else {
      try {
        recognitionInstance.lang = speechLang; // Explicitly assign target language
        recognitionInstance.start();
      } catch (err) {
        console.error("Failed to start speech recognition", err);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setEvidenceFile(e.target.files[0]);
    }
  };

  const isFirebaseConfigured = (): boolean => {
    const key = import.meta.env.VITE_FIREBASE_API_KEY;
    return !!(key && key.trim() !== "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Strict validations
    if (!wardId || !category || !complaintText.trim()) {
      setErrorMsg("Please fill out all required fields: Ward, Category, and Description.");
      return;
    }

    setSubmitting(true);
    setSuccess(false);
    setErrorMsg('');
    setIsFirebaseDemo(false);

    const timestamp = new Date().toISOString();
    let fileUrl = "";
    const complaintId = `#NOI-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      // 1. Upload file if exists and Firebase is active
      if (evidenceFile && isFirebaseConfigured()) {
        const fileRef = ref(storage, `complaints/${Date.now()}_${evidenceFile.name}`);
        const uploadResult = await uploadBytes(fileRef, evidenceFile);
        fileUrl = await getDownloadURL(uploadResult.ref);
      }

      const submissionData = {
        complaintId,
        name: name.trim() || "Anonymous Citizen",
        wardId: Number(wardId),
        text: complaintText.trim(),
        category,
        fileUrl: fileUrl || (evidenceFile ? "https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=600" : ""),
        timestamp,
        status: "Pending"
      };

      // 2. Add doc to Firestore if online
      if (isFirebaseConfigured()) {
        const docRef = await addDoc(collection(db, 'submissions'), submissionData);
        if (docRef.id) {
          setIsFirebaseDemo(true);
        }
      }

      // Add to local state context anyway
      addLocalSubmission(submissionData);

      setLastComplaintId(complaintId);
      setSuccess(true);
      setName('');
      setComplaintText('');
      setEvidenceFile(null);
      
      // Trigger update in officials portal
      onSubmissionSuccess();
    } catch (err: any) {
      console.error("Submission failed", err);
      setErrorMsg(`Submission failed: ${err.message || 'Unknown error'}. Saving to local offline cache.`);
      
      // Fallback save locally anyway
      const fallbackData = {
        complaintId,
        name: name.trim() || "Anonymous Citizen (Offline)",
        wardId: Number(wardId),
        text: complaintText.trim(),
        category,
        fileUrl: fileUrl || (evidenceFile ? "https://images.unsplash.com/photo-1584824486509-112e4181ff6b?w=600" : ""),
        timestamp,
        status: "Pending"
      };
      addLocalSubmission(fallbackData);
      setLastComplaintId(complaintId);
      setSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-200">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 border-b border-slate-800">
        <h2 className="text-xl font-bold">{t('citizenPortalTitle')}</h2>
        <p className="text-slate-400 text-sm mt-1">{t('citizenPortalDesc')}</p>
      </div>

      <div className="p-6 md:p-8">
        
        {/* Alerts */}
        {success && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-lg flex items-start gap-3 text-sm">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">Complaint Logged Successfully!</strong>
              {lastComplaintId && (
                <span className="block font-bold text-base text-emerald-700 dark:text-emerald-450 mt-1">
                  Complaint ID: {lastComplaintId}
                </span>
              )}
              <span className="block mt-1">{t('submitSuccess')} {isFirebaseDemo ? '(Synced to Live Firestore)' : '(Saved to Local Cache - Demo Mode)'}</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 rounded-lg flex items-start gap-3 text-sm">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold">System Status</strong>
              <span>{errorMsg}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Citizen Name */}
            <div>
              <label htmlFor="citizen-name" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('fullnameLabel')}
              </label>
              <input
                type="text"
                id="citizen-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('fullnamePlaceholder')}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg focus:ring-gov-500 focus:border-gov-500 p-2.5 transition-colors duration-200"
              />
            </div>

            {/* Ward Selection */}
            <div>
              <label htmlFor="submission-ward" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('wardLabel')} *
              </label>
              <select
                id="submission-ward"
                value={wardId}
                onChange={(e) => setWardId(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg focus:ring-gov-500 focus:border-gov-500 p-2.5 cursor-pointer transition-colors duration-200"
                required
              >
                {wardData.map((ward) => (
                  <option key={ward.id} value={ward.id}>
                    Ward {ward.wardNumber} - {ward.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category selection */}
            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('categoryLabel')} *
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg focus:ring-gov-500 focus:border-gov-500 p-2.5 cursor-pointer transition-colors duration-200"
                required
              >
                <option value="Water">Water (குடிநீர்/சுத்தம்)</option>
                <option value="Roads">Roads & Streetlights (சாலைகள்)</option>
                <option value="Health">Health (சுகாதாரம்/PHC)</option>
                <option value="Education">Education (பள்ளிகள்)</option>
                <option value="Sanitation">Sanitation & Garbage (சுகாதார சீர்கேடு)</option>
                <option value="Other">Other (இதர தேவைகள்)</option>
              </select>
            </div>

            {/* File Upload Component */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('photoLabel')}
              </label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-11 border border-slate-300 dark:border-slate-750 border-dashed rounded-lg cursor-pointer bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 transition-colors">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Upload className="h-4 w-4 text-slate-400" />
                    <span className="text-xs font-semibold">
                      {evidenceFile ? evidenceFile.name : "Select Image/Document"}
                    </span>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Description Textarea with Voice Control Panel */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="complaint-desc" className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                {t('descLabel')} *
              </label>

              {/* Speech Recognition Toggle */}
              {recognitionSupported && (
                <div className="flex items-center gap-2">
                  {/* Language switch button */}
                  <button
                    onClick={(e) => { e.preventDefault(); setSpeechLang(speechLang === 'ta-IN' ? 'en-IN' : 'ta-IN'); }}
                    className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-150 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-200 text-slate-650 dark:text-slate-350 text-2xs font-bold rounded-lg cursor-pointer"
                  >
                    <Globe className="h-3 w-3 text-slate-500" />
                    <span>{speechLang === 'ta-IN' ? 'Tamil' : 'English'}</span>
                  </button>

                  <button
                    onClick={toggleListening}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-2xs font-bold border transition-colors cursor-pointer ${
                      isListening 
                        ? 'bg-red-500 border-red-500 text-white animate-pulse' 
                        : 'bg-gov-50 dark:bg-gov-950/30 text-gov-750 dark:text-gov-400 hover:bg-gov-100 dark:hover:bg-gov-900 border border-gov-200 dark:border-gov-800/80'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="h-3 w-3" />
                        <span>{t('voiceListening')}</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-3 w-3" />
                        <span>{t('voiceBtn')}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
            
            <textarea
              id="complaint-desc"
              rows={4}
              value={complaintText}
              onChange={(e) => setComplaintText(e.target.value)}
              placeholder={t('descPlaceholder')}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg focus:ring-gov-500 focus:border-gov-500 p-2.5 transition-colors duration-200"
              required
            ></textarea>
            
            <span className="text-slate-400 dark:text-slate-500 text-2xs mt-1 block">
              {t('voiceNote')}
            </span>

            {isListening && (
              <div className="flex items-center gap-2 text-xs font-semibold text-red-500 animate-pulse mt-1">
                <span className="h-2 w-2 rounded-full bg-red-500"></span>
                <span>{speechLang === 'ta-IN' ? 'குரல் பதிவு செய்யப்படுகிறது... பேசவும்' : 'Recording voice input... Speak now'}</span>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="submit"
              disabled={submitting || !wardId || !category || !complaintText.trim()}
              className="inline-flex items-center justify-center px-6 py-3 text-sm font-extrabold rounded-md text-white bg-gov-600 hover:bg-gov-500 disabled:bg-slate-200 dark:disabled:bg-slate-800/80 disabled:text-slate-400 dark:disabled:text-slate-650 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gov-500 transition-all duration-200 shadow-md hover:shadow-gov-500/10 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4.5 w-4.5 text-white" />
                  {t('submittingBtn')}
                </>
              ) : (
                t('submitBtn')
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
