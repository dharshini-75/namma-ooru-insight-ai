import { GoogleGenerativeAI } from "@google/generative-ai";

// Retrieve the Gemini API key from environment variables
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let genAI: GoogleGenerativeAI | null = null;

// Initialize Gemini if key is provided
if (API_KEY && API_KEY.trim() !== "") {
  try {
    genAI = new GoogleGenerativeAI(API_KEY);
    console.log("Gemini AI successfully initialized.");
  } catch (error) {
    console.error("Failed to initialize Gemini AI:", error);
  }
} else {
  console.warn("VITE_GEMINI_API_KEY is not defined. Using local AI simulation mode.");
}

/**
 * Utility to check if Gemini API is available
 */
export const isGeminiAvailable = (): boolean => {
  return genAI !== null;
};

/**
 * Gap Analysis prompt & call
 * Compares selected ward stats against recommended benchmarks.
 */
export async function generateGapAnalysis(ward: any, benchmark: any): Promise<string> {
  const population = ward.population;
  // Calculate benchmark requirements
  const reqSchools = Math.max(1, Math.round(population / benchmark.schoolsPerPop));
  const reqPHCs = Math.max(1, Math.round(population / benchmark.phcsPerPop));
  const reqParks = Math.max(1, Math.round(population / benchmark.parksPerPop));
  const reqBusStops = Math.max(1, Math.round(population / benchmark.busStopsPerPop));

  const prompt = `
You are an urban planning expert analyzing infrastructure gaps for Madurai Corporation.
Analyze the following ward data against the ideal benchmarks:

Ward Name: ${ward.name}
Ward Population: ${population}

Current vs Benchmarks:
- Schools: ${ward.schools} (Ideal Benchmark: ${reqSchools})
- Primary Health Centers (PHCs): ${ward.phcs} (Ideal Benchmark: ${reqPHCs})
- Parks: ${ward.parks} (Ideal Benchmark: ${reqParks})
- Bus Stops: ${ward.busStops} (Ideal Benchmark: ${reqBusStops})
- Water Infrastructure Score: ${ward.waterScore}/10 (Ideal Benchmark Min: ${benchmark.minWaterScore}/10)
- Road Infrastructure Score: ${ward.roadScore}/10 (Ideal Benchmark Min: ${benchmark.minRoadScore}/10)

Write a 2-3 sentence, plain-language gap summary. Highlight the most critical infrastructure deficits (e.g. water and health, or roads and schools).
Make it professional, objective, and action-oriented. Provide it in bilingual format (English followed by Tamil translation).
  `;

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      if (text && text.trim().length > 0) {
        return text;
      }
    } catch (error) {
      console.error("Gemini Gap Analysis failed, falling back to local simulation:", error);
    }
  }

  // Local AI Fallback Engine
  return generateMockGapAnalysis(ward, reqSchools, reqPHCs, reqParks, reqBusStops, benchmark);
}

/**
 * AI-Driven Priority Scoring
 * Groups citizen submissions, combines them with ward data, and returns ranked priorities.
 */
export async function generatePriorityList(groupedSubmissions: Record<string, any[]>, wards: any[]): Promise<any[]> {
  // Construct the context for Gemini
  const wardDetails = wards.map(w => ({
    name: w.name,
    population: w.population,
    waterScore: w.waterScore,
    roadScore: w.roadScore,
    schools: w.schools,
    phcs: w.phcs
  }));

  const submissionsContext = Object.entries(groupedSubmissions).map(([wardId, subs]) => {
    const wardName = wards.find(w => w.id.toString() === wardId)?.name || `Ward ${wardId}`;
    return {
      wardName,
      submissionsCount: subs.length,
      complaints: subs.map(s => `[Category: ${s.category}] ${s.text}`)
    };
  });

  const prompt = `
You are a senior administrative officer for Madurai Corporation.
We have citizen complaint submissions and ward infrastructure scores. Prioritize the needs of wards based on the intensity of citizen complaints and their existing infrastructure deficits.

Ward Infrastructure Context:
${JSON.stringify(wardDetails, null, 2)}

Citizen Submissions:
${JSON.stringify(submissionsContext, null, 2)}

Analyze this data and return a JSON array containing the priority analysis.
The output MUST be a valid JSON array of objects with the exact keys: "wardName", "urgencyScore", "issueSummary", "recommendedDepartment".
- urgencyScore must be an integer between 1 and 10 (10 being most urgent).
- recommendedDepartment must be one of: "PWD", "City Corporation", "Water Board (TWAD)", "Health Dept", "Education Dept".
- issueSummary should be a concise 1-sentence summary of the main problem in Tamil & English (e.g. "Sewage mixing with drinking water / குடிநீரில் கழிவுநீர் கலப்பு").

Respond ONLY with the JSON code block. No markdown, no conversational text.
  `;

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      if (text) {
        // Strip markdown code block wrappers if any
        let cleanJson = text.trim();
        if (cleanJson.startsWith("```json")) {
          cleanJson = cleanJson.slice(7);
        }
        if (cleanJson.endsWith("```")) {
          cleanJson = cleanJson.slice(0, -3);
        }
        return JSON.parse(cleanJson);
      }
    } catch (error) {
      console.error("Gemini Priority Scoring failed, falling back to local simulation:", error);
    }
  }

  // Fallback to local deterministic rules-based prioritization
  return generateMockPriorityList(groupedSubmissions, wards);
}

/**
 * Budget Simulation impact narrative
 */
export async function generateBudgetImpactSummary(amountCr: number, allocations: any[]): Promise<string> {
  const affectedWards = allocations.filter(a => a.allocatedAmount > 0);
  const affectedWardsSummary = affectedWards.map(a => `${a.wardName}: ₹${a.allocatedAmount.toFixed(2)} Cr (targeting ${a.priorityCategory})`).join(", ");
  const totalBeneficiaries = affectedWards.reduce((sum, a) => sum + a.population, 0);

  const prompt = `
You are a public finance consultant advisor.
We have simulated a municipal fund allocation of ₹${amountCr} Crore across Madurai wards.
Here are the details of the allocation:
- Total Budget: ₹${amountCr} Crore
- Allocations: ${affectedWardsSummary}
- Total estimated population benefited: ${totalBeneficiaries} citizens

Write a 2-3 sentence, plain-language summary of the development impact of this budget.
Highlight how it addresses critical gaps like water security, public health, or road connectivity, and how many citizens will benefit.
Provide the output in a bilingual English & Tamil format.
  `;

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      if (text && text.trim().length > 0) {
        return text;
      }
    } catch (error) {
      console.error("Gemini Budget Simulation Narrative failed, falling back to local simulation:", error);
    }
  }

  // Fallback
  return generateMockBudgetImpact(amountCr, affectedWards, totalBeneficiaries);
}

// ==========================================
// LOCAL AI FALLBACK IMPLEMENTATIONS
// ==========================================

function generateMockGapAnalysis(
  ward: any, 
  reqSchools: number, 
  reqPHCs: number, 
  reqParks: number, 
  reqBusStops: number, 
  benchmark: any
): string {
  const gaps: string[] = [];
  const gapsTa: string[] = [];

  if (ward.waterScore < benchmark.minWaterScore) {
    gaps.push(`critical water infrastructure deficit (${ward.waterScore}/10 vs benchmark of ${benchmark.minWaterScore})`);
    gapsTa.push(`குடிநீர் பற்றாக்குறை (மதிப்பீடு: ${ward.waterScore}/10, இலக்கு: ${benchmark.minWaterScore})`);
  }
  if (ward.roadScore < benchmark.minRoadScore) {
    gaps.push(`poor road connectivity (${ward.roadScore}/10 vs benchmark of ${benchmark.minRoadScore})`);
    gapsTa.push(`சேதமடைந்த சாலைகள் (மதிப்பீடு: ${ward.roadScore}/10, இலக்கு: ${benchmark.minRoadScore})`);
  }
  if (ward.phcs < reqPHCs) {
    gaps.push(`inadequate health facilities (has ${ward.phcs} PHC(s) vs required ${reqPHCs} for population)`);
    gapsTa.push(`சுகாதார நிலையங்கள் பற்றாக்குறை (தேவை: ${reqPHCs}, உள்ளது: ${ward.phcs})`);
  }
  if (ward.schools < reqSchools) {
    gaps.push(`educational infrastructure gap (has ${ward.schools} school(s) vs recommended ${reqSchools})`);
    gapsTa.push(`பள்ளிகள் பற்றாக்குறை (தேவை: ${reqSchools}, உள்ளது: ${ward.schools})`);
  }
  if (ward.parks < reqParks) {
    gaps.push(`insufficient green spaces (${ward.parks} park(s) vs recommended ${reqParks})`);
    gapsTa.push(`பூங்காக்கள் பற்றாக்குறை (தேவை: ${reqParks}, உள்ளது: ${ward.parks})`);
  }
  if (ward.busStops < reqBusStops) {
    gaps.push(`low transit access (${ward.busStops} bus stop(s) vs recommended ${reqBusStops})`);
    gapsTa.push(`பேருந்து நிறுத்தங்கள் பற்றாக்குறை (தேவை: ${reqBusStops}, உள்ளது: ${ward.busStops})`);
  }

  if (gaps.length === 0) {
    return `English: Ward ${ward.name} meets or exceeds all standard municipal benchmarks. Focus should remain on maintaining the current infrastructure.
Tamil: ${ward.name} வார்டு அனைத்து அடிப்படை நகராட்சி தேவைகளையும் பூர்த்தி செய்கிறது. தற்போதைய உள்கட்டமைப்பை பராமரிப்பதில் கவனம் செலுத்த வேண்டும்.`;
  }

  const englishSummary = `Ward ${ward.name} requires attention due to a ${gaps.slice(0, 2).join(" and ")}. Upgrading these sectors is recommended for the ${ward.population.toLocaleString()} residents.`;
  const tamilSummary = `${ward.name} வார்டில் ${gapsTa.slice(0, 2).join(" மற்றும் ")} காரணமாக உள்கட்டமைப்பு மேம்பாடு பரிந்துரைக்கப்படுகிறது. இது அங்குள்ள ${ward.population.toLocaleString()} மக்களுக்கான தேவையாகும்.`;

  return `English:\n${englishSummary}\n\nTamil:\n${tamilSummary}`;
}

function generateMockPriorityList(groupedSubmissions: Record<string, any[]>, wards: any[]): any[] {
  const result: any[] = [];

  wards.forEach(ward => {
    const subs = groupedSubmissions[ward.id.toString()] || [];
    if (subs.length === 0) return; // Only wards with submissions get prioritize lists

    // Determine primary category
    const categoriesCount = subs.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    let primaryCategory = "Other";
    let maxCount = 0;
    Object.entries(categoriesCount).forEach(([cat, count]) => {
      const countVal = count as number;
      if (countVal > maxCount) {
        maxCount = countVal;
        primaryCategory = cat;
      }
    });

    // Urgency logic: base on infrastructure deficits and submission counts
    let baseScore = 5;
    if (primaryCategory === "Water") baseScore = 10 - ward.waterScore;
    else if (primaryCategory === "Roads") baseScore = 10 - ward.roadScore;
    else if (primaryCategory === "Health") baseScore = ward.phcs < 2 ? 8 : 4;
    else if (primaryCategory === "Education") baseScore = ward.schools < 4 ? 7 : 4;

    const urgencyScore = Math.min(10, Math.max(1, Math.round(baseScore + (subs.length * 0.8))));

    // Recommending Department
    let dept = "City Corporation";
    if (primaryCategory === "Water") dept = "Water Board (TWAD)";
    else if (primaryCategory === "Roads") dept = "PWD";
    else if (primaryCategory === "Health") dept = "Health Dept";
    else if (primaryCategory === "Education") dept = "Education Dept";

    // Summary creation
    let summaryEn = "";
    let summaryTa = "";

    const lastComplaintText = subs[subs.length - 1]?.text || "";
    const cleanComplaintText = lastComplaintText.length > 50 ? lastComplaintText.substring(0, 47) + "..." : lastComplaintText;

    if (primaryCategory === "Water") {
      summaryEn = `Drinking water contamination & low pressure reported. (${subs.length} complaints)`;
      summaryTa = `குடிநீர் மாசு மற்றும் குறைந்த நீர் அழுத்தம். (${subs.length} புகார்கள்)`;
    } else if (primaryCategory === "Roads") {
      summaryEn = `Severe potholes and lack of streetlights reported. (${subs.length} complaints)`;
      summaryTa = `மோசமான சாலை பள்ளங்கள் மற்றும் விளக்கு பற்றாக்குறை. (${subs.length} புகார்கள்)`;
    } else {
      summaryEn = `Citizen concern: "${cleanComplaintText}" (${subs.length} reports)`;
      summaryTa = `பொதுமக்கள் புகார்: "${cleanComplaintText}" (${subs.length} புகார்கள்)`;
    }

    result.push({
      wardName: ward.name,
      urgencyScore,
      issueSummary: `${summaryEn} / ${summaryTa}`,
      recommendedDepartment: dept
    });
  });

  // Sort by urgency descending
  return result.sort((a, b) => b.urgencyScore - a.urgencyScore);
}

function generateMockBudgetImpact(amountCr: number, affectedWards: any[], totalBeneficiaries: number): string {
  if (affectedWards.length === 0) {
    return `English: A budget of ₹${amountCr} Crore has been simulated. No wards were selected for allocation due to overall high scores.
Tamil: ₹${amountCr} கோடி நிதி ஒதுக்கீடு உருவகப்படுத்தப்பட்டுள்ளது. அதிக தேவைகள் இல்லாததால் எந்த வார்டும் தேர்ந்தெடுக்கப்படவில்லை.`;
  }

  const wardNames = affectedWards.slice(0, 3).map(w => w.wardName).join(", ") + (affectedWards.length > 3 ? " and others" : "");

  const english = `This simulated allocation of ₹${amountCr} Crore directly improves infrastructure in critical wards like ${wardNames}. It will address essential water, road, and health gaps, benefiting approximately ${totalBeneficiaries.toLocaleString()} citizens.`;
  const tamil = `உருவகப்படுத்தப்பட்ட ₹${amountCr} கோடி நிதி ஒதுக்கீடு, ${wardNames} போன்ற முக்கியமான வார்டுகளின் கட்டமைப்பை மேம்படுத்தும். இது குடிநீர், சாலை மற்றும் சுகாதார இடைவெளிகளை சரிசெய்து, சுமார் ${totalBeneficiaries.toLocaleString()} மக்களுக்குப் பயனளிக்கும்.`;

  return `English:\n${english}\n\nTamil:\n${tamil}`;
}
