// Mock infrastructure dataset for 20 Madurai wards
// Scores are on a 1-10 scale (10 = excellent, 1 = critical/poor)
// lat/lng are approximate centroids — used later for Google Maps markers

export interface Ward {
  id: number;
  wardNumber: number;
  name: string;
  population: number;
  schools: number;
  phcs: number;
  waterScore: number;
  roadScore: number;
  parks: number;
  busStops: number;
  lat: number;
  lng: number;
}

export const wardData: Ward[] = [
  { id: 1,  wardNumber: 3,  name: "Anna Nagar",        population: 42000, schools: 6, phcs: 1, waterScore: 7, roadScore: 6, parks: 3, busStops: 5, lat: 9.9420, lng: 78.1200 },
  { id: 2,  wardNumber: 7,  name: "K.K. Nagar",         population: 55000, schools: 8, phcs: 2, waterScore: 8, roadScore: 7, parks: 4, busStops: 7, lat: 9.9250, lng: 78.1350 },
  { id: 3,  wardNumber: 11, name: "Tallakulam",         population: 38000, schools: 5, phcs: 1, waterScore: 6, roadScore: 5, parks: 2, busStops: 6, lat: 9.9280, lng: 78.1180 },
  { id: 4,  wardNumber: 15, name: "Simmakkal",          population: 29000, schools: 3, phcs: 1, waterScore: 4, roadScore: 4, parks: 1, busStops: 8, lat: 9.9195, lng: 78.1210 },
  { id: 5,  wardNumber: 19, name: "Goripalayam",        population: 33000, schools: 4, phcs: 1, waterScore: 3, roadScore: 3, parks: 1, busStops: 4, lat: 9.9330, lng: 78.1240 },
  { id: 6,  wardNumber: 23, name: "Vilangudi",          population: 61000, schools: 7, phcs: 1, waterScore: 3, roadScore: 4, parks: 2, busStops: 5, lat: 9.9480, lng: 78.1420 },
  { id: 7,  wardNumber: 27, name: "Thiruparankundram",  population: 48000, schools: 5, phcs: 2, waterScore: 5, roadScore: 5, parks: 2, busStops: 3, lat: 9.8730, lng: 78.0870 },
  { id: 8,  wardNumber: 31, name: "Avaniyapuram",       population: 52000, schools: 6, phcs: 1, waterScore: 2, roadScore: 3, parks: 1, busStops: 4, lat: 9.8790, lng: 78.1330 },
  { id: 9,  wardNumber: 35, name: "Villapuram",         population: 44000, schools: 4, phcs: 1, waterScore: 3, roadScore: 2, parks: 1, busStops: 3, lat: 9.9010, lng: 78.1480 },
  { id: 10, wardNumber: 39, name: "Pasumalai",          population: 27000, schools: 3, phcs: 1, waterScore: 6, roadScore: 6, parks: 2, busStops: 3, lat: 9.8890, lng: 78.1050 },
  { id: 11, wardNumber: 43, name: "Thirunagar",         population: 58000, schools: 7, phcs: 2, waterScore: 7, roadScore: 6, parks: 3, busStops: 6, lat: 9.9370, lng: 78.0980 },
  { id: 12, wardNumber: 47, name: "Mattuthavani",       population: 36000, schools: 4, phcs: 1, waterScore: 5, roadScore: 5, parks: 2, busStops: 9, lat: 9.9440, lng: 78.1520 },
  { id: 13, wardNumber: 51, name: "Iyer Bungalow",      population: 31000, schools: 5, phcs: 1, waterScore: 7, roadScore: 7, parks: 3, busStops: 4, lat: 9.9210, lng: 78.1120 },
  { id: 14, wardNumber: 55, name: "Sellur",             population: 49000, schools: 5, phcs: 1, waterScore: 4, roadScore: 3, parks: 1, busStops: 5, lat: 9.9330, lng: 78.1360 },
  { id: 15, wardNumber: 59, name: "Panagal Nagar",      population: 26000, schools: 3, phcs: 1, waterScore: 6, roadScore: 6, parks: 2, busStops: 3, lat: 9.9160, lng: 78.1450 },
  { id: 16, wardNumber: 63, name: "Arasaradi",          population: 40000, schools: 4, phcs: 1, waterScore: 4, roadScore: 4, parks: 1, busStops: 4, lat: 9.9010, lng: 78.0990 },
  { id: 17, wardNumber: 67, name: "Chinthamani",        population: 34000, schools: 4, phcs: 1, waterScore: 5, roadScore: 5, parks: 2, busStops: 5, lat: 9.9260, lng: 78.1230 },
  { id: 18, wardNumber: 71, name: "Bibikulam",          population: 30000, schools: 3, phcs: 1, waterScore: 6, roadScore: 5, parks: 2, busStops: 4, lat: 9.9300, lng: 78.1150 },
  { id: 19, wardNumber: 75, name: "Uthangudi",          population: 45000, schools: 4, phcs: 1, waterScore: 2, roadScore: 3, parks: 1, busStops: 2, lat: 9.8620, lng: 78.1120 },
  { id: 20, wardNumber: 79, name: "Alagarkoil Road",    population: 37000, schools: 3, phcs: 1, waterScore: 3, roadScore: 4, parks: 1, busStops: 3, lat: 9.9650, lng: 78.1450 },
];

export const benchmarkPerWard = {
  schoolsPerPop: 40000 / 6,   // ~1 school per ~6600 people
  phcsPerPop: 40000 / 2,      // ~1 PHC per ~20000 people
  parksPerPop: 40000 / 3,     // ~1 park per ~13000 people
  busStopsPerPop: 40000 / 6,  // ~1 bus stop per ~6600 people
  minWaterScore: 6,
  minRoadScore: 6,
};

export default wardData;
