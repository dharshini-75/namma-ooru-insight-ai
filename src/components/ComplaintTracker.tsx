import React, { useState } from 'react';
import { useLanguage } from './LanguageContext';

interface ComplaintTrackerProps {
  submissions: any[];
}

export const ComplaintTracker: React.FC<ComplaintTrackerProps> = ({ submissions }) => {
  const { language } = useLanguage();
  const [trackerSearchId, setTrackerSearchId] = useState<string>('');
  const [searchedTrackerId, setSearchedTrackerId] = useState<string>('');

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 rounded-xl shadow-md border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-200 p-6 my-8">
      <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-2">
        {language === 'ta' ? 'எனது புகாரைக் கண்காணித்தல்' : 'Track My Complaint'}
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        {language === 'ta' 
          ? 'உங்கள் தனித்துவமான புகார் ஐடியை (எ.கா. #NOI-2026-1001) உள்ளிட்டு, நீங்கள் சமர்ப்பித்த புகாரைக் கண்காணிக்கவும்.'
          : 'Enter your unique Complaint ID (e.g. #NOI-2026-1001) to search and track the real-time status of your complaint.'}
      </p>
      
      <div className="flex gap-2 max-w-md">
        <input
          type="text"
          value={trackerSearchId}
          onChange={(e) => setTrackerSearchId(e.target.value)}
          placeholder={language === 'ta' ? 'புகார் ஐடியை உள்ளிடவும் (எ.கா. #NOI-2026-1001)' : 'Enter Complaint ID (e.g. #NOI-2026-1001)'}
          className="flex-grow bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs rounded-lg p-2.5"
        />
        <button
          onClick={(e) => {
            e.preventDefault();
            setSearchedTrackerId(trackerSearchId.trim());
          }}
          className="px-4 py-2.5 bg-gov-600 hover:bg-gov-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
        >
          {language === 'ta' ? 'தேடு' : 'Track'}
        </button>
      </div>

      {searchedTrackerId && (
         <div className="mt-6 space-y-4">
           {(() => {
             const matches = submissions.filter(s => 
               s.complaintId && s.complaintId.toLowerCase().trim() === searchedTrackerId.toLowerCase().trim()
             );
             if (matches.length === 0) {
               return (
                 <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                   {language === 'ta' ? 'எந்த புகாரும் கண்டறியப்படவில்லை.' : 'No matching complaint found for this ID.'}
                 </p>
               );
             }
             return matches.map((item, index) => {
               const steps = ['Pending', 'Under Review', 'Allocated', 'Completed'];
               const currentStatus = item.status || 'Pending';
               const currentIndex = steps.findIndex(s => s.toLowerCase() === currentStatus.toLowerCase());

               return (
                 <div key={index} className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-xl space-y-3">
                   <div className="flex justify-between items-start text-xs">
                     <div>
                       <span className="font-bold text-slate-800 dark:text-slate-100 block">
                         {item.category} Complaint — {item.name}
                       </span>
                       <span className="text-3xs font-semibold text-gov-600 dark:text-gov-400 block mt-0.5">
                         Complaint ID: {item.complaintId}
                       </span>
                       <span className="text-3xs text-slate-400 dark:text-slate-500 block">
                         {new Date(item.timestamp).toLocaleString()}
                       </span>
                     </div>
                     <span className={`px-2 py-0.5 rounded text-3xs font-extrabold border ${
                       currentStatus === 'Completed'
                         ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-750 dark:text-emerald-450 border-emerald-250 dark:border-emerald-900'
                         : currentStatus === 'Allocated'
                           ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-755 dark:text-blue-450 border-blue-200 dark:border-blue-900'
                           : 'bg-amber-50 dark:bg-amber-950/20 text-amber-755 dark:text-amber-450 border-amber-250 dark:border-amber-900'
                     }`}>
                       {currentStatus}
                     </span>
                   </div>
                   <p className="text-2xs text-slate-650 dark:text-slate-350 leading-relaxed italic">
                     "{item.text}"
                   </p>
                   
                   {/* Horizontal Stepper Progress Bar */}
                   <div className="pt-2">
                     <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 mb-1">
                       {steps.map((step, idx) => {
                         const isActive = idx <= currentIndex;
                         return (
                           <span key={idx} className={isActive ? 'text-gov-600 dark:text-gov-400 font-extrabold' : ''}>
                             {step}
                           </span>
                         );
                       })}
                     </div>
                     <div className="grid grid-cols-4 gap-1 h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                       {steps.map((_, idx) => {
                         const isActive = idx <= currentIndex;
                         return (
                           <div 
                             key={idx} 
                             className={`h-full ${
                               isActive 
                                 ? 'bg-gov-600 dark:bg-gov-500' 
                                 : 'bg-slate-200 dark:bg-slate-700'
                             }`}
                           />
                         );
                       })}
                     </div>
                   </div>
                 </div>
               );
             });
           })()}
         </div>
      )}
    </div>
  );
};
