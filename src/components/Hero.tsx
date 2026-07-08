import React from 'react';
import { Landmark, ArrowRight, Activity } from 'lucide-react';
import { useLanguage } from './LanguageContext';

interface HeroProps {
  onNavigate: (tabId: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onNavigate }) => {
  const { t } = useLanguage();

  return (
    <div className="bg-slate-900 text-white relative overflow-hidden border-b border-slate-800">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(11,139,231,0.15),rgba(255,255,255,0))]"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 relative z-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-10">
          
          <div className="flex-1 space-y-6 max-w-3xl">
            {/* Government Tag / Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gov-500/10 border border-gov-500/30 text-gov-400 text-xs font-semibold uppercase tracking-wider">
              <Landmark className="h-3.5 w-3.5" />
              {t('constituency')} • {t('login')}
            </div>
            
            {/* Main Title */}
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {t('heroTitle')}
              <span className="block text-gov-400 mt-1 text-2xl md:text-3.5xl font-medium">
                {t('heroSubtitle')}
              </span>
            </h1>
            
            {/* Tagline */}
            <p className="text-slate-300 text-lg md:text-xl font-medium border-l-4 border-gov-500 pl-4 py-1 italic leading-relaxed">
              "{t('heroTagline')}"
            </p>
            
            {/* Description */}
            <p className="text-slate-400 text-sm md:text-base max-w-2xl">
              {t('heroDesc')}
            </p>
            
            {/* Action CTAs */}
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => {
                  onNavigate('dashboard');
                  setTimeout(() => {
                    const element = document.getElementById('ward-overview-section');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth' });
                    }
                  }, 100);
                }}
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-semibold rounded-md text-white bg-gov-600 hover:bg-gov-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-gov-500 transition-all shadow-md hover:shadow-gov-500/10 cursor-pointer"
              >
                {t('viewInsights')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </button>
              
              <button
                onClick={() => onNavigate('citizen')}
                className="inline-flex items-center justify-center px-6 py-3 border border-slate-700 hover:border-slate-500 text-sm font-semibold rounded-md text-slate-300 bg-slate-800/80 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500 transition-all cursor-pointer"
              >
                {t('submitEvidence')}
              </button>
            </div>
          </div>
          
          {/* System Status Panel */}
          <div className="hidden lg:block w-96 flex-shrink-0 bg-slate-850/80 backdrop-blur-sm border border-gov-500/30 rounded-xl p-6 shadow-2xl shadow-gov-500/5">
            <div className="flex items-center gap-2 pb-4 border-b border-slate-700/50">
              <Activity className="h-4 w-4 text-gov-400" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">{t('systemStatus')}</span>
            </div>
            
            <div className="space-y-4 pt-4 text-left">
              {/* Analyzed Area */}
              <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/80 hover:border-slate-700/50 transition-colors">
                <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">Analyzed Area</span>
                <span className="text-base font-extrabold text-white block">{t('constituency')}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {/* Total Wards */}
                <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/80 hover:border-slate-700/50 transition-colors">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">Total Wards</span>
                  <span className="text-base font-black text-gov-400">{t('totalWards')}</span>
                </div>
                {/* Citizens */}
                <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-800/80 hover:border-slate-700/50 transition-colors">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider mb-0.5">Citizens</span>
                  <span className="text-base font-black text-gov-400">{t('citizens')}</span>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};
