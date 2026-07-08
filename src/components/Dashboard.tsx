import React, { useState, useEffect, useRef } from 'react';
import { wardData, benchmarkPerWard } from '../data/wardData';
import { generateGapAnalysis, isGeminiAvailable } from '../services/gemini';
import { 
  Users, School, Activity, Droplets, MapPin, 
  Milestone, Trees, Bus, AlertTriangle, CheckCircle, Cpu, Loader2, ShieldAlert
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from './LanguageContext';

interface DashboardProps {
  selectedWardId: number;
  setSelectedWardId: (id: number) => void;
  role?: string;
}

export const Dashboard: React.FC<DashboardProps> = ({ selectedWardId, setSelectedWardId, role }) => {
  const { t } = useLanguage();
  const [gapAnalysis, setGapAnalysis] = useState<string>('');
  const [loadingGap, setLoadingGap] = useState<boolean>(false);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);

  // Find currently selected ward
  const selectedWard = wardData.find(w => w.id === selectedWardId) || wardData[0];

  // Leaflet Map states & refs (FIX 5)
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<number, L.CircleMarker>>({});
  const tileLayerRef = useRef<L.TileLayer | null>(null);

  // Monitor dark mode class on document element
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => 
    document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    async function fetchGapAnalysis() {
      setLoadingGap(true);
      setUsingFallback(!isGeminiAvailable());
      try {
        const result = await generateGapAnalysis(selectedWard, benchmarkPerWard);
        setGapAnalysis(result);
      } catch (error) {
        console.error("Gap analysis call failed", error);
        setGapAnalysis("Error generating gap analysis. Please try again.");
      } finally {
        setLoadingGap(false);
      }
    }
    fetchGapAnalysis();
  }, [selectedWardId, selectedWard]);

  // Leaflet Map Initialization (FIX 5)
  useEffect(() => {
    if (role !== 'official') return; // Do not initialize map for public citizen view
    
    if (mapContainerRef.current && !mapInstanceRef.current) {
      // Centered on Madurai centroid
      const map = L.map(mapContainerRef.current, {
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: true
      }).setView([9.9252, 78.1198], 12);
      
      mapInstanceRef.current = map;

      // Select tile URL based on theme
      const tileUrl = isDarkMode 
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      const tiles = L.tileLayer(tileUrl, {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      }).addTo(map);

      tileLayerRef.current = tiles;

      // Add Circle Markers for Wards
      wardData.forEach((ward) => {
        const avgScore = (ward.waterScore + ward.roadScore) / 2;
        let color = '#10b981'; // Green
        if (avgScore < 4.5) color = '#ef4444'; // Red
        else if (avgScore < 6.5) color = '#f59e0b'; // Yellow

        const marker = L.circleMarker([ward.lat, ward.lng], {
          radius: ward.id === selectedWardId ? 14 : 9,
          fillColor: color,
          color: '#ffffff',
          weight: 2,
          fillOpacity: 0.85
        }).addTo(map);

        marker.bindPopup(`<strong>Ward ${ward.wardNumber}: ${ward.name}</strong><br/>Avg Score: ${avgScore.toFixed(1)}/10`);

        marker.on('click', () => {
          setSelectedWardId(ward.id);
        });

        markersRef.current[ward.id] = marker;
      });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      markersRef.current = {};
    };
  }, [role]);

  // Leaflet Map Selection Sync & Pan (FIX 5)
  useEffect(() => {
    if (role !== 'official') return;
    if (mapInstanceRef.current) {
      const targetWard = wardData.find(w => w.id === selectedWardId);
      if (targetWard) {
        // Smoothly pan map
        mapInstanceRef.current.setView([targetWard.lat, targetWard.lng], 13);
        
        // Open popup
        const marker = markersRef.current[targetWard.id];
        if (marker) {
          marker.openPopup();
        }
      }

      // Update all marker styling to highlight selection
      Object.entries(markersRef.current).forEach(([id, marker]) => {
        const isSelected = Number(id) === selectedWardId;
        marker.setRadius(isSelected ? 14 : 9);
        marker.setStyle({
          weight: isSelected ? 3 : 2,
          color: isSelected ? '#3b82f6' : '#ffffff'
        });
      });
    }
  }, [selectedWardId, role]);

  // Update map tiles dynamically on dark mode switch (FIX 5)
  useEffect(() => {
    if (role !== 'official') return;
    if (mapInstanceRef.current && tileLayerRef.current) {
      mapInstanceRef.current.removeLayer(tileLayerRef.current);
      
      const newUrl = isDarkMode 
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
        
      const newTiles = L.tileLayer(newUrl, {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap &copy; CARTO'
      }).addTo(mapInstanceRef.current);
      
      tileLayerRef.current = newTiles;
    }
  }, [isDarkMode, role]);

  return (
    <div id="ward-overview-section" className="space-y-6">
      
      {/* Top Selector Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-4 md:p-6 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{t('dashboardTitle')}</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">{t('dashboardDesc')}</p>
          </div>
          
          <div className="flex items-center gap-2">
            <label htmlFor="ward-select" className="text-sm font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">{t('selectedWardLabel')}</label>
            <select
              id="ward-select"
              value={selectedWardId}
              onChange={(e) => setSelectedWardId(Number(e.target.value))}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm rounded-lg focus:ring-gov-500 focus:border-gov-500 block w-60 p-2.5 font-medium cursor-pointer transition-colors duration-200"
            >
              {wardData.map((ward) => (
                <option key={ward.id} value={ward.id}>
                  Ward {ward.wardNumber} - {ward.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {role === 'official' ? (
        /* Officials only: Full Ward Analytics Dashboard with GIS Map and AI Gap Analysis */
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
          
          {/* Interactive Leaflet Map (Left 3 cols on large screens) */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-lg shadow-md border border-slate-200 dark:border-slate-800 p-5 flex flex-col transition-colors duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-gov-600 dark:text-gov-400" />
                <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">{t('gisMapTitle')}</h3>
              </div>
              
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> {t('goodLabel')}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> {t('moderateLabel')}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> {t('criticalLabel')}
                </span>
              </div>
            </div>
            
            {/* Map Area container */}
            <div className="relative my-3 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden z-0 flex-grow">
              <div ref={mapContainerRef} className="w-full h-[400px] lg:h-[480px] relative z-0" />
            </div>
            
            <div className="text-2xs text-slate-400 dark:text-slate-500 leading-normal flex items-start gap-1">
              <span className="text-amber-505 dark:text-amber-400 font-bold">Note:</span>
              <span>{t('mapNote')}</span>
            </div>
          </div>

          {/* Ward Info & Gap Analysis Panel (Right 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Basic Demographic Metrics */}
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-5 transition-colors duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-base">{t('wardStatsTitle')} W{selectedWard.wardNumber}</h4>
                <span className="text-xs bg-slate-100 dark:bg-slate-805 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full font-semibold uppercase">{selectedWard.name}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                
                {/* Population Card */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-1">
                    <Users className="h-3.5 w-3.5 text-gov-500" />
                    {t('population')}
                  </div>
                  <div className="text-lg font-bold text-slate-800 dark:text-slate-100">
                    {selectedWard.population.toLocaleString()}
                  </div>
                </div>

                {/* Schools Card */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-1">
                    <School className="h-3.5 w-3.5 text-gov-500" />
                    {t('govtSchools')}
                  </div>
                  <div className="text-lg font-bold text-slate-800 dark:text-slate-100">
                    {selectedWard.schools}
                  </div>
                </div>

                {/* PHCs Card */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-1">
                    <Activity className="h-3.5 w-3.5 text-gov-500" />
                    {t('healthCenters')}
                  </div>
                  <div className="text-lg font-bold text-slate-800 dark:text-slate-100">
                    {selectedWard.phcs}
                  </div>
                </div>

                {/* Parks Card */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-1">
                    <Trees className="h-3.5 w-3.5 text-gov-500" />
                    {t('publicParks')}
                  </div>
                  <div className="text-lg font-bold text-slate-800 dark:text-slate-100">
                    {selectedWard.parks}
                  </div>
                </div>

                {/* Bus Stops Card */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-semibold mb-1">
                    <Bus className="h-3.5 w-3.5 text-gov-500" />
                    {t('busStops')}
                  </div>
                  <div className="text-lg font-bold text-slate-800 dark:text-slate-100">
                    {selectedWard.busStops}
                  </div>
                </div>

                {/* Health Score Aggregation Indicator */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-3 border border-slate-100 dark:border-slate-800/80 flex flex-col justify-center">
                  <span className="text-2xs text-slate-400 dark:text-slate-500 block font-semibold mb-1">{t('auditStatus')}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle className="h-3.5 w-3.5" /> {t('compliant')}
                  </span>
                </div>
              </div>
              
              {/* Audited Scores Sliders */}
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-650 dark:text-slate-300 mb-1">
                    <span className="flex items-center gap-1"><Droplets className="h-3.5 w-3.5 text-blue-500" /> {t('waterAccessScore')}</span>
                    <span>{selectedWard.waterScore}/10</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${selectedWard.waterScore < benchmarkPerWard.minWaterScore ? 'bg-red-500' : 'bg-gov-500'}`} 
                      style={{ width: `${selectedWard.waterScore * 10}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-650 dark:text-slate-300 mb-1">
                    <span className="flex items-center gap-1"><Milestone className="h-3.5 w-3.5 text-amber-600" /> {t('roadQualityScore')}</span>
                    <span>{selectedWard.roadScore}/10</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${selectedWard.roadScore < benchmarkPerWard.minRoadScore ? 'bg-red-500' : 'bg-gov-500'}`} 
                      style={{ width: `${selectedWard.roadScore * 10}%` }}
                    ></div>
                  </div>
                </div>
              </div>

            </div>

            {/* AI Gap Analysis Panel */}
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-200">
              <div className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4.5 w-4.5 text-gov-600 dark:text-gov-400" />
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">{t('aiGapAnalysisTitle')}</h4>
                </div>
                
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-semibold border ${
                  usingFallback 
                    ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' 
                    : 'bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                }`}>
                  {usingFallback ? t('simulationNarrativeBadge') : t('aiActive')}
                </span>
              </div>

              <div className="p-5">
                {loadingGap ? (
                  <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                    <Loader2 className="h-8 w-8 text-gov-500 animate-spin mb-2" />
                    <p className="text-xs font-semibold">Running infrastructure gap analysis...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line font-medium p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800/80">
                      {gapAnalysis}
                    </div>
                    
                    <div className="flex items-center gap-2 p-2.5 bg-gov-50 dark:bg-gov-950/20 rounded-lg border border-gov-100 dark:border-gov-800/50 text-2xs text-gov-800 dark:text-gov-300">
                      <AlertTriangle className="h-4 w-4 text-gov-600 dark:text-gov-400 flex-shrink-0" />
                      <span>{t('gapAnalysisNote')}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* Public (Citizen) View: Only basic, non-sensitive stats, NO map, NO scores, NO gap analysis */
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6 transition-colors duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">Ward {selectedWard.wardNumber} - Basic Public Information</h3>
                <p className="text-xs text-slate-505 dark:text-slate-400">Public demographic and facility audit data.</p>
              </div>
              <span className="text-sm bg-gov-50 dark:bg-gov-950 text-gov-700 dark:text-gov-400 border border-gov-100 dark:border-gov-900 px-3 py-1 rounded-full font-bold uppercase tracking-wider">{selectedWard.name}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-6">
              
              {/* Population Card */}
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-100 dark:border-slate-800/80 flex items-start gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 uppercase font-bold block tracking-wider">{t('population')}</span>
                  <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100 block mt-0.5">{selectedWard.population.toLocaleString()}</span>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 block">Audited census residents</span>
                </div>
              </div>

              {/* Schools Card */}
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-100 dark:border-slate-800/80 flex items-start gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg">
                  <School className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 uppercase font-bold block tracking-wider">{t('govtSchools')}</span>
                  <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100 block mt-0.5">{selectedWard.schools}</span>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 block">Available municipal schools</span>
                </div>
              </div>

              {/* PHCs Card */}
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-100 dark:border-slate-800/80 flex items-start gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-650 dark:text-blue-400 rounded-lg">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 uppercase font-bold block tracking-wider">{t('healthCenters')}</span>
                  <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100 block mt-0.5">{selectedWard.phcs}</span>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 block">Public wellness clinics</span>
                </div>
              </div>

              {/* Parks Card */}
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-100 dark:border-slate-800/80 flex items-start gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Trees className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 uppercase font-bold block tracking-wider">{t('publicParks')}</span>
                  <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100 block mt-0.5">{selectedWard.parks}</span>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 block">Recreational open spaces</span>
                </div>
              </div>

              {/* Bus Stops Card */}
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-100 dark:border-slate-800/80 flex items-start gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Bus className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 uppercase font-bold block tracking-wider">{t('busStops')}</span>
                  <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100 block mt-0.5">{selectedWard.busStops}</span>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 block">Active transit connectivity locations</span>
                </div>
              </div>

              {/* Status Card */}
              <div className="bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-100 dark:border-slate-800/80 flex items-start gap-3">
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <CheckCircle className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 uppercase font-bold block tracking-wider">{t('auditStatus')}</span>
                  <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 block mt-0.5">{t('compliant')}</span>
                  <span className="text-3xs text-slate-400 dark:text-slate-500 block">Approved by Corporation</span>
                </div>
              </div>

            </div>

            {/* Locked Notice */}
            <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-800/50 rounded-xl flex items-start gap-3 text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
              <ShieldAlert className="h-5 w-5 text-gov-600 dark:text-gov-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-gov-800 dark:text-gov-455 block text-sm">{t('lockedNoticeTitle')}</span>
                <span className="block mt-0.5">{t('lockedNoticeDesc')}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
