import React, { useState, useEffect } from 'react';
import { wardData } from '../data/wardData';
import { generatePriorityList, isGeminiAvailable } from '../services/gemini';
import { 
  RefreshCw, Cpu, 
  ChevronDown, ChevronUp, AlertCircle 
} from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useLanguage } from './LanguageContext';

interface OfficialPortalProps {
  submissions: any[];
  onRefreshSubmissions: () => void;
  onUpdateSubmissionStatus?: (timestamp: string, newStatus: string) => void;
  onUpdateSubmissionAfterPhoto?: (timestamp: string, afterUrl: string) => void;
}

export const OfficialPortal: React.FC<OfficialPortalProps> = ({ 
  submissions, 
  // onRefreshSubmissions is ignored to avoid unused warning
  onUpdateSubmissionStatus
  // onUpdateSubmissionAfterPhoto is ignored to avoid unused warning
}) => {
  const { t } = useLanguage();
  const [evidenceModalUrl, setEvidenceModalUrl] = useState<string | null>(null);
  
  // Priority calculations
  const [priorityList, setPriorityList] = useState<any[]>([]);
  const [loadingPriority, setLoadingPriority] = useState<boolean>(false);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);
  
  // Last updated timestamp (FIX 9)
  const [lastUpdated, setLastUpdated] = useState<string>(() => new Date().toLocaleTimeString());

  // Department filter state (FIX 9)
  const [deptFilter, setDeptFilter] = useState<string>('All');
  
  // Ward issues statuses (FIX 9)
  const [wardStatuses, setWardStatuses] = useState<Record<string, 'Pending' | 'In Progress' | 'Resolved'>>(() => {
    const saved = localStorage.getItem('nammaooru_ward_statuses');
    return saved ? JSON.parse(saved) : {};
  });

  // UI States
  const [selectedWardRow, setSelectedWardRow] = useState<string | null>(null);
  const [sortField, setSortField] = useState<string>('urgencyScore');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const isFirebaseConfigured = (): boolean => {
    const key = import.meta.env.VITE_FIREBASE_API_KEY;
    return !!(key && key.trim() !== "");
  };

  const groupedSubmissions = React.useMemo(() => {
    const groups: Record<string, any[]> = {};
    submissions.forEach(sub => {
      const wId = sub.wardId.toString();
      if (!groups[wId]) {
        groups[wId] = [];
      }
      groups[wId].push(sub);
    });
    return groups;
  }, [submissions]);

  // Run AI Priority model on demand
  const calculatePriorities = async () => {
    setLoadingPriority(true);
    setUsingFallback(!isGeminiAvailable());
    try {
      const rankedList = await generatePriorityList(groupedSubmissions, wardData);
      setPriorityList(rankedList);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      console.error("Prioritization scoring failed", error);
    } finally {
      setLoadingPriority(false);
    }
  };

  // Re-run priorities whenever grouped submissions changes
  useEffect(() => {
    calculatePriorities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submissions]);

  // Refresh handler removed as it is no longer utilized

  // Status handler (FIX 9)
  const handleStatusChange = async (wardName: string, status: 'Pending' | 'In Progress' | 'Resolved') => {
    const updated = { ...wardStatuses, [wardName]: status };
    setWardStatuses(updated);
    localStorage.setItem('nammaooru_ward_statuses', JSON.stringify(updated));

    if (isFirebaseConfigured()) {
      try {
        const docRef = doc(db, 'wardStatuses', wardName);
        await setDoc(docRef, { status, updatedAt: new Date().toISOString() });
      } catch (e) {
        console.error("Failed to save status to Firestore:", e);
      }
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  // Sort logic for Priority Table
  const sortedPriorities = React.useMemo(() => {
    const list = [...priorityList];
    list.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }

      if (aVal < bVal) return sortAsc ? -1 : 1;
      if (aVal > bVal) return sortAsc ? 1 : -1;
      return 0;
    });
    return list;
  }, [priorityList, sortField, sortAsc]);

  // Filter priorities by department (FIX 9)
  const filteredPriorities = React.useMemo(() => {
    if (deptFilter === 'All') return sortedPriorities;
    return sortedPriorities.filter(p => p.recommendedDepartment === deptFilter);
  }, [sortedPriorities, deptFilter]);

  return (
    <div className="space-y-6">
      
      {/* Dashboard Statistics Header */}
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors duration-200">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span>{t('priorityEngineTitle')}</span>
            <span className="text-2xs bg-gov-500 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Officials View</span>
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">{t('priorityEngineDesc')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${
            usingFallback 
              ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' 
              : 'bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
          }`}>
            <Cpu className="h-3.5 w-3.5 text-blue-500" />
            {usingFallback ? t('simulationNarrativeBadge') : t('aiActive')}
          </span>
        </div>
      </div>

      {/* Simulation Mode warning removed */}

      {/* Filters and Utilities Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors duration-200">
        <div className="flex items-center gap-3">
          <label htmlFor="dept-filter" className="text-xs font-bold text-slate-600 dark:text-slate-400">{t('filterDept')}</label>
          <select
            id="dept-filter"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 font-medium cursor-pointer transition-colors"
          >
            <option value="All">{t('allDepts')}</option>
            <option value="PWD">PWD</option>
            <option value="City Corporation">City Corporation</option>
            <option value="Water Board (TWAD)">Water Board (TWAD)</option>
            <option value="Health Dept">Health Dept</option>
            <option value="Education Dept">Education Dept</option>
          </select>
        </div>

        <div className="text-2xs text-slate-400 dark:text-slate-500 font-bold self-end sm:self-auto">
          {t('lastUpdated')} {lastUpdated}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Main Priority Table (2 cols) */}
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-200">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">{t('rankedInterventionsTitle')}</h3>
            <span className="text-2xs font-semibold text-slate-400 dark:text-slate-505 uppercase">{filteredPriorities.length} {t('wardsDisplayed')}</span>
          </div>

          {loadingPriority ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-505">
              <RefreshCw className="h-10 w-10 text-gov-500 animate-spin mb-3" />
              <p className="text-sm font-semibold">AI engine prioritizing ward infrastructure gaps...</p>
            </div>
          ) : filteredPriorities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-505 p-6 text-center">
              <AlertCircle className="h-12 w-12 text-slate-300 mb-3" />
              <p className="font-semibold text-slate-650 dark:text-slate-400">{t('noMatchingRows')}</p>
              <p className="text-xs text-slate-400 max-w-xs mt-1">{t('trySwitchingSim')}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-2xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                    <th className="p-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => handleSort('wardName')}>
                      {t('wardNameHeader')} {sortField === 'wardName' && (sortAsc ? <ChevronUp className="inline h-3 w-3" /> : <ChevronDown className="inline h-3 w-3" />)}
                    </th>
                    <th className="p-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 text-center" onClick={() => handleSort('urgencyScore')}>
                      {t('urgencyHeader')} {sortField === 'urgencyScore' && (sortAsc ? <ChevronUp className="inline h-3 w-3" /> : <ChevronDown className="inline h-3 w-3" />)}
                    </th>
                    <th className="p-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => handleSort('recommendedDepartment')}>
                      {t('deptHeader')} {sortField === 'recommendedDepartment' && (sortAsc ? <ChevronUp className="inline h-3 w-3" /> : <ChevronDown className="inline h-3 w-3" />)}
                    </th>
                    <th className="p-4">{t('statusHeader')}</th>
                    <th className="p-4 text-right">{t('actionsHeader')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredPriorities.map((item, index) => {
                    const isSelected = selectedWardRow === item.wardName;
                    const wObj = wardData.find((w: any) => w.name === item.wardName);
                    const subsCount = wObj ? (submissions.filter(s => s.wardId === wObj.id).length) : 0;
                    
                    return (
                      <React.Fragment key={index}>
                        <tr 
                          onClick={() => setSelectedWardRow(isSelected ? null : item.wardName)}
                          className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer transition-colors ${isSelected ? 'bg-gov-50/40 dark:bg-gov-950/20 font-medium' : ''}`}
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-800 dark:text-slate-150">{item.wardName}</span>
                              <span className="text-2xs text-slate-400 dark:text-slate-500">({subsCount} reports)</span>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-bold text-xs ${
                              item.urgencyScore >= 8 
                                ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400' 
                                : item.urgencyScore >= 5 
                                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' 
                                  : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                            }`}>
                              {item.urgencyScore}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-2xs font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                              {item.recommendedDepartment}
                            </span>
                          </td>
                          <td className="p-4" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={wardStatuses[item.wardName] || 'Pending'}
                              onChange={(e) => handleStatusChange(item.wardName, e.target.value as any)}
                              className={`bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-700 text-2xs rounded p-1 cursor-pointer font-bold ${
                                (wardStatuses[item.wardName] || 'Pending') === 'Resolved'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : (wardStatuses[item.wardName] || 'Pending') === 'In Progress'
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          </td>
                          <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setSelectedWardRow(isSelected ? null : item.wardName)}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-400 dark:text-slate-550 hover:text-slate-600 dark:hover:text-slate-350"
                              >
                                {isSelected ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Collapsible Details Drawer */}
                        {isSelected && (
                          <tr className="bg-slate-50/50 dark:bg-slate-800/10">
                            <td colSpan={5} className="p-4 border-t border-slate-100 dark:border-slate-800">
                              <div className="space-y-3 pl-4 border-l-2 border-gov-400">
                                <div>
                                  <span className="text-2xs text-slate-400 dark:text-slate-505 uppercase font-bold block">{t('aiDiagnosticHeader')}</span>
                                  <p className="text-slate-700 dark:text-slate-300 leading-normal font-semibold text-xs mt-0.5">{item.issueSummary}</p>
                                </div>

                                {/* Active Complaints inside Table Drawer (FIX D2 & D3) */}
                                {wObj && submissions.filter(s => s.wardId === wObj.id).length > 0 && (
                                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                                    <span className="text-2xs text-slate-405 dark:text-slate-500 uppercase font-bold block">
                                      Active Complaints in Ward
                                    </span>
                                    <div className="overflow-hidden border border-slate-200 dark:border-slate-800 rounded-lg">
                                      <table className="w-full text-left border-collapse text-2xs">
                                        <thead>
                                          <tr className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 uppercase font-bold">
                                            <th className="p-2">Complaint ID</th>
                                            <th className="p-2">Reporter</th>
                                            <th className="p-2">Description</th>
                                            <th className="p-2">Status</th>
                                            <th className="p-2 text-right">Evidence</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                          {submissions.filter(s => s.wardId === wObj.id).map((sub, sIdx) => (
                                            <tr key={sIdx} className="hover:bg-slate-50 dark:hover:bg-slate-805/30">
                                              <td className="p-2 font-bold text-gov-600 dark:text-gov-400">{sub.complaintId || '#NOI-2026-MOCK'}</td>
                                              <td className="p-2">{sub.name}</td>
                                              <td className="p-2 text-slate-600 dark:text-slate-300 max-w-xs truncate" title={sub.text}>
                                                {sub.text}
                                              </td>
                                              <td className="p-2">
                                                <select
                                                  value={sub.status || 'Pending'}
                                                  onChange={(e) => onUpdateSubmissionStatus && onUpdateSubmissionStatus(sub.timestamp, e.target.value)}
                                                  className="bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-700 rounded p-1 cursor-pointer font-bold text-gov-600 dark:text-gov-400 text-3xs"
                                                >
                                                  <option value="Pending">Pending</option>
                                                  <option value="Under Review">Under Review</option>
                                                  <option value="Allocated">Allocated</option>
                                                  <option value="Completed">Completed</option>
                                                </select>
                                              </td>
                                              <td className="p-2 text-right">
                                                {sub.fileUrl ? (
                                                  <button
                                                    onClick={() => setEvidenceModalUrl(sub.fileUrl)}
                                                    className="px-2 py-1 bg-gov-600 hover:bg-gov-500 text-white rounded font-bold hover:shadow-sm transition-all text-3xs cursor-pointer"
                                                  >
                                                    View Evidence
                                                  </button>
                                                ) : (
                                                  <span className="text-slate-400 italic">No image</span>
                                                )}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Detailed Feed Sidebar (1 col) */}
        <div className="xl:col-span-1 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col transition-colors duration-200">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">{t('evidenceLogFeed')}</h3>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-[500px]">
            {submissions.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs">
                No active complaints reported.
              </div>
            ) : (
              submissions.map((sub, idx) => {
                return (
                  <div key={idx} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-150">{sub.name}</span>
                      </div>
                      
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-3xs font-semibold uppercase ${
                        sub.category === 'Water' 
                          ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/60' 
                          : sub.category === 'Roads' 
                            ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/60' 
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-700'
                      }`}>
                        {sub.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-650 dark:text-slate-400 leading-normal">
                      {sub.text}
                    </p>

                    {/* Evidence view button and pop-up launcher (FIX D3) */}
                    {sub.fileUrl && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                        <button
                          onClick={() => setEvidenceModalUrl(sub.fileUrl)}
                          className="px-2.5 py-1 bg-gov-600 hover:bg-gov-500 text-white text-3xs font-bold rounded cursor-pointer transition-colors shadow-sm"
                        >
                          {t('viewEvidenceImage')}
                        </button>
                        <span className="text-3xs text-slate-400 dark:text-slate-500">{t('evidenceAttached')}</span>
                      </div>
                    )}

                    {/* Status Dropdown (FIX D1) */}
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-3xs">
                      <span className="text-slate-400 dark:text-slate-500 uppercase font-bold">Status:</span>
                      <select
                        value={sub.status || 'Pending'}
                        onChange={(e) => onUpdateSubmissionStatus && onUpdateSubmissionStatus(sub.timestamp, e.target.value)}
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-205 dark:border-slate-700 rounded p-1 cursor-pointer font-bold text-gov-600 dark:text-gov-400"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Allocated">Allocated</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Pop-up modal displaying the citizen-submitted complaint photo (FIX D3) */}
      {evidenceModalUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-900 text-white">
              <h3 className="font-bold text-sm">View Evidence</h3>
              <button 
                onClick={() => setEvidenceModalUrl(null)}
                className="text-slate-400 hover:text-white text-xs font-bold px-2 py-1 rounded hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-6 flex justify-center bg-slate-50 dark:bg-slate-950/30">
              <img 
                src={evidenceModalUrl} 
                alt="Evidence Upload" 
                className="max-h-[60vh] w-auto object-contain rounded-lg border border-slate-200 dark:border-slate-700" 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
