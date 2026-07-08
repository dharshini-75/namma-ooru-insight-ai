import React, { useState, useEffect } from 'react';
import { wardData } from '../data/wardData';
import { generateBudgetImpactSummary, isGeminiAvailable } from '../services/gemini';
import { Chart } from 'react-google-charts';
import { Landmark, Cpu, TrendingUp, Info, Loader2, Save, Trash2, ArrowRight } from 'lucide-react';
import { useLanguage } from './LanguageContext';

interface SavedScenario {
  id: number;
  name: string;
  budget: number;
  category: 'All' | 'Water' | 'Roads';
  fundedWards: number;
  beneficiaries: number;
  beforeAvg: number;
  afterAvg: number;
}

export const BudgetSimulator: React.FC = () => {
  const { t } = useLanguage();
  const [budget, setBudget] = useState<number>(10); // ₹10 Cr default
  const [simCategory, setSimCategory] = useState<'All' | 'Water' | 'Roads'>('All'); // FIX 10
  const [impactSummary, setImpactSummary] = useState<string>('');
  const [loadingImpact, setLoadingImpact] = useState<boolean>(false);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);
  
  // Scenarios state (FIX 10)
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(() => {
    const saved = localStorage.getItem('nammaooru_saved_scenarios');
    return saved ? JSON.parse(saved) : [];
  });

  // Monitor dark mode class on document element for Google Chart rendering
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

  // Save scenarios to localStorage
  useEffect(() => {
    localStorage.setItem('nammaooru_saved_scenarios', JSON.stringify(savedScenarios));
  }, [savedScenarios]);

  // Deterministic Allocation Math with category filters (FIX 10)
  const allocations = React.useMemo(() => {
    const deficits = wardData.map((w: any) => {
      let deficitScore = 0.1;
      
      if (simCategory === 'All') {
        const avgScore = (w.waterScore + w.roadScore) / 2;
        deficitScore = Math.max(0.1, 10 - avgScore);
      } else if (simCategory === 'Water') {
        deficitScore = Math.max(0.1, 10 - w.waterScore);
      } else if (simCategory === 'Roads') {
        deficitScore = Math.max(0.1, 10 - w.roadScore);
      }

      const needsFactor = deficitScore * (w.population / 10000);

      return {
        ...w,
        needsFactor
      };
    });

    const needyWards = deficits.filter((w: any) => {
      if (simCategory === 'All') {
        return (w.waterScore + w.roadScore) / 2 < 6.5;
      } else if (simCategory === 'Water') {
        return w.waterScore < 6.5;
      } else {
        return w.roadScore < 6.5;
      }
    });

    const totalNeedsFactor = needyWards.reduce((sum: number, w: any) => sum + w.needsFactor, 0);

    return wardData.map((w: any) => {
      const needyWard = needyWards.find((nw: any) => nw.id === w.id);
      let allocatedAmount = 0;
      let priorityCategory = "N/A";

      if (needyWard && totalNeedsFactor > 0) {
        allocatedAmount = (needyWard.needsFactor / totalNeedsFactor) * budget;
        
        if (simCategory === 'All') {
          priorityCategory = w.waterScore <= w.roadScore ? "Water Access" : "Road Infrastructure";
        } else if (simCategory === 'Water') {
          priorityCategory = "Water Access";
        } else {
          priorityCategory = "Road Infrastructure";
        }
      }

      const beforeAvg = (w.waterScore + w.roadScore) / 2;
      const afterWaterScore = Math.min(10, w.waterScore + (priorityCategory === "Water Access" ? allocatedAmount * 1.5 : 0));
      const afterRoadScore = Math.min(10, w.roadScore + (priorityCategory === "Road Infrastructure" ? allocatedAmount * 1.5 : 0));
      const afterAvg = (afterWaterScore + afterRoadScore) / 2;

      return {
        wardName: w.name,
        population: w.population,
        waterScore: w.waterScore,
        roadScore: w.roadScore,
        allocatedAmount,
        priorityCategory,
        beforeAvg,
        afterAvg
      };
    });
  }, [budget, simCategory]);

  // Before/After calculations for the entire city (FIX 10)
  const cityMetrics = React.useMemo(() => {
    const totalBefore = allocations.reduce((sum, a) => sum + a.beforeAvg, 0);
    const totalAfter = allocations.reduce((sum, a) => sum + a.afterAvg, 0);
    const beforeAvg = totalBefore / wardData.length;
    const afterAvg = totalAfter / wardData.length;
    return { beforeAvg, afterAvg };
  }, [allocations]);

  // Generate impact narrative from Gemini
  useEffect(() => {
    async function fetchImpact() {
      setLoadingImpact(true);
      setUsingFallback(!isGeminiAvailable());
      try {
        const summary = await generateBudgetImpactSummary(budget, allocations);
        setImpactSummary(summary);
      } catch (err) {
        console.error("Budget impact analysis failed", err);
        setImpactSummary("Failed to generate impact summary. Please refresh.");
      } finally {
        setLoadingImpact(false);
      }
    }
    fetchImpact();
  }, [budget, simCategory, allocations]);

  // Prepare Google Chart Data
  const chartData = React.useMemo(() => {
    const header = ["Ward", "Allocation (₹ Cr)", { role: "style" }, { role: "annotation" }];
    const rows = allocations
      .filter((a: any) => a.allocatedAmount > 0)
      .map((a: any) => [
        a.wardName, 
        parseFloat(a.allocatedAmount.toFixed(2)),
        a.priorityCategory === "Water Access" ? "#34a5f7" : "#006ec4", // Custom blue coloring for categories
        `₹${a.allocatedAmount.toFixed(1)} Cr`
      ]);
    
    rows.sort((a: any, b: any) => b[1] - a[1]);
    return [header, ...rows];
  }, [allocations]);

  const chartOptions = {
    hAxis: {
      title: "Allocated Budget (₹ Crore)",
      minValue: 0,
      textStyle: { color: isDarkMode ? '#cbd5e1' : '#64748b', fontSize: 10 },
      titleTextStyle: { color: isDarkMode ? '#cbd5e1' : '#475569', fontSize: 11, bold: true },
      gridlines: { color: isDarkMode ? '#334155' : '#e2e8f0' }
    },
    vAxis: {
      title: "Target Wards",
      textStyle: { color: isDarkMode ? '#cbd5e1' : '#64748b', fontSize: 10 },
      titleTextStyle: { color: isDarkMode ? '#cbd5e1' : '#475569', fontSize: 11, bold: true }
    },
    legend: { position: "none" },
    chartArea: { width: "75%", height: "85%" },
    backgroundColor: "transparent",
  };

  const totalBeneficiaries = allocations
    .filter((a: any) => a.allocatedAmount > 0)
    .reduce((sum: number, a: any) => sum + a.population, 0);

  const fundedWardsCount = allocations.filter((a: any) => a.allocatedAmount > 0).length;

  // Save scenario action (FIX 10)
  const saveCurrentScenario = () => {
    if (savedScenarios.length >= 3) {
      alert("Scenario limit reached! Delete an existing scenario to save a new one.");
      return;
    }
    const newScenario: SavedScenario = {
      id: Date.now(),
      name: `Scenario ₹${budget}Cr (${simCategory === 'All' ? 'Combined' : simCategory})`,
      budget,
      category: simCategory,
      fundedWards: fundedWardsCount,
      beneficiaries: totalBeneficiaries,
      beforeAvg: cityMetrics.beforeAvg,
      afterAvg: cityMetrics.afterAvg
    };
    setSavedScenarios([...savedScenarios, newScenario]);
  };

  const deleteScenario = (id: number) => {
    setSavedScenarios(savedScenarios.filter(s => s.id !== id));
  };

  const loadScenario = (scenario: SavedScenario) => {
    setBudget(scenario.budget);
    setSimCategory(scenario.category);
  };

  return (
    <div className="space-y-6">
      
      {/* Simulation Controller */}
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6 transition-colors duration-200">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Landmark className="h-5 w-5 text-gov-600 dark:text-gov-400" />
              <span>{t('budgetSimulatorTitle')}</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {t('budgetSimulatorDesc')}
            </p>
          </div>

          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              onClick={saveCurrentScenario}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-2xs bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 font-bold rounded-lg border border-slate-350 dark:border-slate-700 cursor-pointer transition-colors"
            >
              <Save className="h-3.5 w-3.5" />
              {t('saveScenarioBtn')}
            </button>
          </div>
        </div>

        {/* Inputs Panel (Slider + Category Dropdown) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          
          <div className="md:col-span-2 bg-slate-50 dark:bg-slate-800/50 p-5 rounded-lg border border-slate-100 dark:border-slate-800/80 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-slate-750 dark:text-slate-300">{t('totalAllocationFund')}</span>
              <span className="text-2xl font-black text-gov-700 dark:text-gov-400">₹{budget} Crore</span>
            </div>

            <input
              type="range"
              min="1"
              max="20"
              step="0.5"
              value={budget}
              onChange={(e) => setBudget(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-gov-600"
            />

            <div className="flex justify-between text-2xs font-semibold text-slate-400 dark:text-slate-500">
              <span>₹1 Crore</span>
              <span>₹10 Crore</span>
              <span>₹20 Crore</span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-lg border border-slate-100 dark:border-slate-800/80 flex flex-col justify-center gap-2">
            <label htmlFor="sim-cat-select" className="text-xs font-bold text-slate-650 dark:text-slate-300">{t('targetSector')}</label>
            <select
              id="sim-cat-select"
              value={simCategory}
              onChange={(e) => setSimCategory(e.target.value as any)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm rounded-lg p-2.5 font-bold cursor-pointer transition-colors"
            >
              <option value="All">{t('allCategories')}</option>
              <option value="Water">{t('waterOnly')}</option>
              <option value="Roads">{t('roadsOnly')}</option>
            </select>
          </div>

        </div>

        {/* Index Improvement Banner (FIX 10) */}
        <div className="mt-6 p-4 bg-gov-50 dark:bg-gov-950/20 border border-gov-200 dark:border-gov-800/80 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-5 w-5 text-gov-600 dark:text-gov-400" />
            <div>
              <span className="text-2xs text-gov-650 dark:text-gov-450 uppercase font-bold block tracking-wider">{t('projectedImprovement')}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-sm font-semibold text-slate-500">{t('currentAvg')}</span>
                <span className="text-sm font-extrabold text-slate-750 dark:text-slate-300">{cityMetrics.beforeAvg.toFixed(2)}/10</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-sm font-semibold text-gov-600 dark:text-gov-400">{t('projectedAvg')}</span>
                <span className="text-sm font-black text-gov-700 dark:text-gov-300">{cityMetrics.afterAvg.toFixed(2)}/10</span>
              </div>
            </div>
          </div>
          
          <div className="px-3 py-1 bg-gov-600 text-white text-xs font-black rounded-lg">
            +{((cityMetrics.afterAvg - cityMetrics.beforeAvg) / cityMetrics.beforeAvg * 100).toFixed(1)}% {t('indexIncrease')}
          </div>
        </div>
      </div>

      {/* Scenarios Comparison Layout */}
      {savedScenarios.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 transition-colors duration-200">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">{t('savedScenariosTitle')}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {savedScenarios.map((s) => {
              const diff = s.afterAvg - s.beforeAvg;
              const percent = (diff / s.beforeAvg) * 100;
              
              return (
                <div key={s.id} className="border border-slate-200 dark:border-slate-850 p-4 rounded-lg bg-slate-50/50 dark:bg-slate-800/20 relative space-y-2 flex flex-col justify-between">
                  <button
                    onClick={() => deleteScenario(s.id)}
                    className="absolute top-2 right-2 text-slate-400 hover:text-red-500 cursor-pointer"
                    title="Delete Scenario"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                  <div>
                    <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200">{s.name}</h4>
                    <span className="text-3xs text-slate-400 dark:text-slate-500">{t('fundedWardsLabel')} {s.fundedWards} | {s.beneficiaries.toLocaleString()} {t('citizensLabel')}</span>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-100 dark:border-slate-800 text-center">
                    <span className="text-3xs text-slate-400 dark:text-slate-500 uppercase block font-semibold">{t('indexImpactLabel')}</span>
                    <span className="text-base font-black text-gov-600 dark:text-gov-400">
                      {s.beforeAvg.toFixed(2)} → {s.afterAvg.toFixed(2)}
                    </span>
                    <span className="text-3xs font-extrabold text-emerald-600 block mt-0.5">+{percent.toFixed(1)}% {t('improvementLabel')}</span>
                  </div>

                  <button
                    onClick={() => loadScenario(s)}
                    className="w-full py-1 px-2 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded font-semibold text-2xs transition-colors cursor-pointer text-center"
                  >
                    {t('loadScenarioBtn')}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        
        {/* Google Charts Visualization (Left 3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-5 transition-colors duration-200">
          <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">{t('budgetChartTitle')}</h3>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                <span className="w-3 h-3 rounded bg-[#34a5f7]"></span> {t('waterPriority')}
              </span>
              <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
                <span className="w-3 h-3 rounded bg-[#006ec4]"></span> {t('roadPriority')}
              </span>
            </div>
          </div>

          <div className="py-4">
            {chartData.length > 1 ? (
              <Chart
                chartType="BarChart"
                width="100%"
                height="320px"
                data={chartData}
                options={chartOptions}
              />
            ) : (
              <div className="h-80 flex items-center justify-center text-slate-400 dark:text-slate-500 text-xs">
                {t('noActiveAllocations')}
              </div>
            )}
          </div>
        </div>

        {/* AI Narrative & Simulation Metrics (Right 2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Key Simulation KPI Metrics */}
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-5 transition-colors duration-200">
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm pb-3 border-b border-slate-100 dark:border-slate-800">{t('simulationStats')}</h4>
            
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 rounded-lg p-3">
                <span className="text-2xs text-slate-400 dark:text-slate-500 uppercase font-semibold block">{t('targetedWards')}</span>
                <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{fundedWardsCount} / 20</span>
              </div>
              
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 rounded-lg p-3">
                <span className="text-2xs text-slate-400 dark:text-slate-500 uppercase font-semibold block">{t('peopleBenefited')}</span>
                <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{totalBeneficiaries.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 text-2xs text-blue-800 dark:text-blue-300 rounded-lg flex items-start gap-2">
              <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <span>
                {t('fundsDistributedNote')}
              </span>
            </div>
          </div>

          {/* AI Narrative Impact Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-200">
            <div className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="h-4.5 w-4.5 text-gov-600 dark:text-gov-400" />
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">{t('aiBudgetForecastTitle')}</h4>
              </div>
              
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-2xs font-semibold border ${
                usingFallback 
                  ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' 
                  : 'bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
              }`}>
                {usingFallback ? t('simulationNarrativeBadge') : t('aiForecastBadge')}
              </span>
            </div>

            <div className="p-5">
              {loadingImpact ? (
                <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                  <Loader2 className="h-8 w-8 text-gov-500 animate-spin mb-2" />
                  <p className="text-xs font-semibold">{t('runningAIForecast')}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line font-medium p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800/80">
                    {impactSummary}
                  </div>
                  
                  <div className="flex items-center gap-2 p-2.5 bg-gov-50 dark:bg-gov-950/20 rounded-lg border border-gov-100 dark:border-gov-800/50 text-2xs text-gov-800 dark:text-gov-300">
                    <TrendingUp className="h-4 w-4 text-gov-600 dark:text-gov-400 flex-shrink-0" />
                    <span>{t('forecastNote')}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
