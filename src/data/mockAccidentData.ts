// Realistic mock accident data for Maharashtra, India
export interface AccidentRecord {
  id: number;
  latitude: number;
  longitude: number;
  date: string;
  time: string;
  hour: number;
  dayOfWeek: string;
  isWeekend: boolean;
  weather: string;
  roadType: string;
  vehicleType: string;
  severity: 'Low' | 'Medium' | 'High' | 'Fatal';
  trafficDensity: 'Low' | 'Medium' | 'High';
  cause: string;
  lightCondition: string;
  roadCondition: string;
  speedLimit: number;
  city: string;
  state: string;
}

export interface HotspotCluster {
  id: number;
  latitude: number;
  longitude: number;
  accidentCount: number;
  riskScore: number;
  dominantCause: string;
  avgSeverity: number;
  name: string;
  city: string;
  state: string;
}

export interface PredictionResult {
  location: string;
  probability: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  topFactors: string[];
  recommendation: string;
}

export interface ModelMetrics {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}

const weatherOptions = ['Clear', 'Rain', 'Fog', 'Cloudy', 'Storm'];
const roadTypes = ['Highway', 'Urban Road', 'Intersection', 'Flyover', 'Bridge', 'Residential', 'National Highway', 'State Highway'];
const vehicleTypes = ['Car', 'Motorcycle', 'Truck', 'Bus', 'Auto-rickshaw', 'Bicycle', 'Tractor'];
const causes = ['Overspeeding', 'Drunk Driving', 'Signal Violation', 'Poor Lighting', 'Road Damage', 'Weather', 'Distracted Driving', 'Wrong Lane', 'Animal on Road'];
const lightConditions = ['Daylight', 'Dawn/Dusk', 'Night - Lit', 'Night - Unlit'];
const roadConditions = ['Dry', 'Wet', 'Potholes', 'Under Construction', 'Oil Spill', 'Gravel'];
const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const severities: AccidentRecord['severity'][] = ['Low', 'Medium', 'High', 'Fatal'];
const densities: AccidentRecord['trafficDensity'][] = ['Low', 'Medium', 'High'];

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const allCenters = [
  // Maharashtra
  { lat: 19.076, lng: 72.8777, name: 'CST Junction', city: 'Mumbai', state: 'Maharashtra' },
  { lat: 19.0178, lng: 72.8478, name: 'Haji Ali', city: 'Mumbai', state: 'Maharashtra' },
  { lat: 19.1136, lng: 72.8697, name: 'Andheri Junction', city: 'Mumbai', state: 'Maharashtra' },
  { lat: 19.0596, lng: 72.8295, name: 'Worli Sea Link', city: 'Mumbai', state: 'Maharashtra' },
  { lat: 18.5204, lng: 73.8567, name: 'Pune Station Rd', city: 'Pune', state: 'Maharashtra' },
  { lat: 21.1458, lng: 79.0882, name: 'Zero Mile Nagpur', city: 'Nagpur', state: 'Maharashtra' },
  { lat: 19.9975, lng: 73.7898, name: 'Nashik Phata', city: 'Nashik', state: 'Maharashtra' },

  // Karnataka
  { lat: 12.9716, lng: 77.5946, name: 'Silk Board Junction', city: 'Bengaluru', state: 'Karnataka' },
  { lat: 12.9279, lng: 77.6271, name: 'Koramangala 80ft Rd', city: 'Bengaluru', state: 'Karnataka' },
  { lat: 13.0285, lng: 77.5896, name: 'Hebbal Flyover', city: 'Bengaluru', state: 'Karnataka' },
  { lat: 12.2958, lng: 76.6394, name: 'Mysuru Palace Junction', city: 'Mysuru', state: 'Karnataka' },
  { lat: 15.3647, lng: 75.1240, name: 'Hubballi Main Rd', city: 'Hubballi', state: 'Karnataka' },
  { lat: 12.9141, lng: 74.8560, name: 'Mangaluru Port Rd', city: 'Mangaluru', state: 'Karnataka' },

  // Tamil Nadu
  { lat: 13.0827, lng: 80.2707, name: 'Anna Salai Junction', city: 'Chennai', state: 'Tamil Nadu' },
  { lat: 13.0500, lng: 80.2400, name: 'T. Nagar intersection', city: 'Chennai', state: 'Tamil Nadu' },
  { lat: 13.0067, lng: 80.2206, name: 'Guindy Flyover', city: 'Chennai', state: 'Tamil Nadu' },
  { lat: 11.0168, lng: 76.9558, name: 'Gandhipuram Coimbatore', city: 'Coimbatore', state: 'Tamil Nadu' },
  { lat: 9.9252, lng: 78.1198, name: 'Madurai Temple Rd', city: 'Madurai', state: 'Tamil Nadu' },

  // Telangana
  { lat: 17.3850, lng: 78.4867, name: 'Charminar Area', city: 'Hyderabad', state: 'Telangana' },
  { lat: 17.4399, lng: 78.4482, name: 'HITEC City Junction', city: 'Hyderabad', state: 'Telangana' },
  { lat: 17.4116, lng: 78.4444, name: 'Banjara Hills Rd 1', city: 'Hyderabad', state: 'Telangana' },
  { lat: 17.9689, lng: 79.5941, name: 'Warangal Highway', city: 'Warangal', state: 'Telangana' },

  // Kerala
  { lat: 8.5241, lng: 76.9366, name: 'Thampanoor Junction', city: 'Thiruvananthapuram', state: 'Kerala' },
  { lat: 9.9312, lng: 76.2673, name: 'MG Road Kochi', city: 'Kochi', state: 'Kerala' },
  { lat: 10.0159, lng: 76.3419, name: 'Edappally Toll', city: 'Kochi', state: 'Kerala' },
  { lat: 11.2588, lng: 75.7804, name: 'Kozhikode Beach Rd', city: 'Kozhikode', state: 'Kerala' },

  // Andhra Pradesh
  { lat: 17.6868, lng: 83.2185, name: 'Vizag Beach Rd', city: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { lat: 16.5062, lng: 80.6480, name: 'Vijayawada Benz Circle', city: 'Vijayawada', state: 'Andhra Pradesh' },
  { lat: 15.8281, lng: 78.0373, name: 'Kurnool NH Junction', city: 'Kurnool', state: 'Andhra Pradesh' },
];

// Generate 1200 accident records across South India & Maharashtra
export function generateAccidentData(): AccidentRecord[] {
  const records: AccidentRecord[] = [];
  for (let i = 0; i < 1200; i++) {
    const seed = i + 42;
    const center = allCenters[Math.floor(seededRandom(seed) * allCenters.length)];
    const lat = center.lat + (seededRandom(seed * 2) - 0.5) * 0.08;
    const lng = center.lng + (seededRandom(seed * 3) - 0.5) * 0.08;
    const hour = Math.floor(seededRandom(seed * 4) * 24);
    const dayIdx = Math.floor(seededRandom(seed * 5) * 7);
    const month = Math.floor(seededRandom(seed * 6) * 12) + 1;
    const day = Math.floor(seededRandom(seed * 7) * 28) + 1;
    const sevRand = seededRandom(seed * 8);
    const severity = sevRand < 0.3 ? 'Low' : sevRand < 0.65 ? 'Medium' : sevRand < 0.9 ? 'High' : 'Fatal';
    const weatherIdx = Math.floor(seededRandom(seed * 9) * weatherOptions.length);
    records.push({
      id: i + 1,
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lng.toFixed(4)),
      date: `2024-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      time: `${String(hour).padStart(2, '0')}:${String(Math.floor(seededRandom(seed * 10) * 60)).padStart(2, '0')}`,
      hour,
      dayOfWeek: daysOfWeek[dayIdx],
      isWeekend: dayIdx >= 5,
      weather: weatherOptions[weatherIdx],
      roadType: roadTypes[Math.floor(seededRandom(seed * 11) * roadTypes.length)],
      vehicleType: vehicleTypes[Math.floor(seededRandom(seed * 12) * vehicleTypes.length)],
      severity,
      trafficDensity: densities[Math.floor(seededRandom(seed * 13) * densities.length)],
      cause: causes[Math.floor(seededRandom(seed * 14) * causes.length)],
      lightCondition: lightConditions[Math.floor(seededRandom(seed * 15) * lightConditions.length)],
      roadCondition: roadConditions[Math.floor(seededRandom(seed * 16) * roadConditions.length)],
      speedLimit: [30, 40, 50, 60, 80, 100, 120][Math.floor(seededRandom(seed * 17) * 7)],
      city: center.city,
      state: center.state,
    });
  }
  return records;
}

export function generateHotspots(): HotspotCluster[] {
  return [
    { id: 1, latitude: 19.076, longitude: 72.8777, accidentCount: 87, riskScore: 0.94, dominantCause: 'Signal Violation', avgSeverity: 3.2, name: 'CST Junction', city: 'Mumbai', state: 'Maharashtra' },
    { id: 2, latitude: 18.5204, longitude: 73.8567, accidentCount: 69, riskScore: 0.88, dominantCause: 'Signal Violation', avgSeverity: 2.9, name: 'Pune Station Road', city: 'Pune', state: 'Maharashtra' },
    { id: 3, latitude: 12.9716, longitude: 77.5946, accidentCount: 94, riskScore: 0.96, dominantCause: 'Overspeeding', avgSeverity: 3.5, name: 'Silk Board Junction', city: 'Bengaluru', state: 'Karnataka' },
    { id: 4, latitude: 13.0827, longitude: 80.2707, accidentCount: 82, riskScore: 0.92, dominantCause: 'Signal Violation', avgSeverity: 3.1, name: 'Anna Salai Junction', city: 'Chennai', state: 'Tamil Nadu' },
    { id: 5, latitude: 17.4399, longitude: 78.4482, accidentCount: 75, riskScore: 0.89, dominantCause: 'Distracted Driving', avgSeverity: 2.8, name: 'HITEC City Junction', city: 'Hyderabad', state: 'Telangana' },
    { id: 6, latitude: 9.9312, longitude: 76.2673, accidentCount: 58, riskScore: 0.81, dominantCause: 'Road Damage', avgSeverity: 2.6, name: 'MG Road Kochi', city: 'Kochi', state: 'Kerala' },
    { id: 7, latitude: 17.6868, longitude: 83.2185, accidentCount: 64, riskScore: 0.85, dominantCause: 'Overspeeding', avgSeverity: 2.9, name: 'Vizag Beach Road', city: 'Visakhapatnam', state: 'Andhra Pradesh' },
    { id: 8, latitude: 13.0285, longitude: 77.5896, accidentCount: 45, riskScore: 0.78, dominantCause: 'Overspeeding', avgSeverity: 2.5, name: 'Hebbal Flyover', city: 'Bengaluru', state: 'Karnataka' },
    { id: 9, latitude: 10.0159, longitude: 76.3419, accidentCount: 52, riskScore: 0.83, dominantCause: 'Signal Violation', avgSeverity: 2.7, name: 'Edappally Toll', city: 'Kochi', state: 'Kerala' },
    { id: 10, latitude: 16.5062, longitude: 80.6480, accidentCount: 39, riskScore: 0.74, dominantCause: 'Road Damage', avgSeverity: 2.4, name: 'Vijayawada Benz Circle', city: 'Vijayawada', state: 'Andhra Pradesh' },
  ];
}

export function getModelMetrics(): ModelMetrics[] {
  return [
    { model: 'Random Forest', accuracy: 0.892, precision: 0.878, recall: 0.864, f1Score: 0.871 },
    { model: 'Decision Tree', accuracy: 0.823, precision: 0.812, recall: 0.798, f1Score: 0.805 },
    { model: 'Logistic Regression', accuracy: 0.781, precision: 0.769, recall: 0.754, f1Score: 0.761 },
    { model: 'XGBoost', accuracy: 0.908, precision: 0.895, recall: 0.882, f1Score: 0.888 },
  ];
}

export function getPredictionResults(): PredictionResult[] {
  return [
    { location: 'Pune-Mumbai Expressway KM 40, 11 PM Friday', probability: 0.96, riskLevel: 'Critical', topFactors: ['Night hours', 'Overspeeding', 'Weekend'], recommendation: 'Deploy highway patrol, activate speed cameras at KM 35–45' },
    { location: 'CST Junction Mumbai, 8 AM Monday', probability: 0.89, riskLevel: 'Critical', topFactors: ['Rush hour', 'Signal violation history', 'High traffic'], recommendation: 'Deploy traffic police and install adaptive signals' },
    { location: 'Nashik-Pune Highway, 3 PM Rain', probability: 0.83, riskLevel: 'High', topFactors: ['Wet NH', 'Animal crossings', 'High speed'], recommendation: 'Install animal crossing signage, reduce speed limit to 80' },
    { location: 'Zero Mile Nagpur, 2 AM Saturday', probability: 0.78, riskLevel: 'High', topFactors: ['Late night', 'Drunk driving', 'Weekend'], recommendation: 'DUI checkpoints, night patrol units' },
    { location: 'Pune Hadapsar Bypass, 6 PM Weekday', probability: 0.65, riskLevel: 'Medium', topFactors: ['Rush hour', 'Congestion', 'Heavy trucks'], recommendation: 'Restrict heavy vehicles 5–8 PM' },
    { location: 'Kolhapur NH, 10 AM Clear', probability: 0.34, riskLevel: 'Low', topFactors: ['Moderate traffic', 'Good visibility'], recommendation: 'Routine monitoring sufficient' },
  ];
}

export function getFeatureImportance() {
  return [
    { feature: 'Time of Day', importance: 0.23, category: 'Temporal' },
    { feature: 'Weather', importance: 0.18, category: 'Environmental' },
    { feature: 'Road Type', importance: 0.15, category: 'Infrastructure' },
    { feature: 'Traffic Density', importance: 0.13, category: 'Traffic' },
    { feature: 'Light Condition', importance: 0.10, category: 'Environmental' },
    { feature: 'Day of Week', importance: 0.08, category: 'Temporal' },
    { feature: 'Road Condition', importance: 0.06, category: 'Infrastructure' },
    { feature: 'Speed Limit Zone', importance: 0.04, category: 'Traffic' },
    { feature: 'Vehicle Type', importance: 0.03, category: 'Vehicle' },
  ];
}

export function getSafetyRecommendations() {
  return [
    {
      id: 1,
      title: 'Smart Signals on Expressways',
      description: 'Deploy adaptive AI-powered traffic signals on the Pune-Mumbai Expressway, reducing ramp-merge accidents by an estimated 35%.',
      priority: 'Critical' as const,
      estimatedReduction: '35%',
      locations: ['Pune-Mumbai Expressway', 'Nashik-Pune NH'],
      icon: 'traffic-light',
    },
    {
      id: 2,
      title: 'Enhanced Rural Highway Lighting',
      description: 'Install solar LED street lighting on state highways passing through Nashik, Amravati and Solapur districts.',
      priority: 'High' as const,
      estimatedReduction: '28%',
      locations: ['Nashik-Pune NH', 'Amravati Highway', 'Solapur Ring Rd'],
      icon: 'lightbulb',
    },
    {
      id: 3,
      title: 'Speed Camera Network',
      description: 'Deploy automated speed cameras across major NH segments with a real-time penalty notification system.',
      priority: 'Critical' as const,
      estimatedReduction: '42%',
      locations: ['Pune-Mumbai Expressway', 'Wardha Rd Nagpur', 'Kolhapur NH'],
      icon: 'camera',
    },
    {
      id: 4,
      title: 'Animal Crossing Infrastructure',
      description: 'Build wildlife underpasses and erect animal crossing signage across rural NH routes with highest night accident rates.',
      priority: 'High' as const,
      estimatedReduction: '22%',
      locations: ['Nashik-Pune NH', 'Aurangabad Bypass', 'Sangamner Corridor'],
      icon: 'road',
    },
    {
      id: 5,
      title: 'State-Wide DUI Checkpoint Program',
      description: 'Establish coordinated weekend and late-night sobriety checkpoints across districts with the highest drunk-driving casualties.',
      priority: 'Medium' as const,
      estimatedReduction: '31%',
      locations: ['Zero Mile Nagpur', 'Solapur Ring Rd', 'Kolhapur NH'],
      icon: 'shield',
    },
    {
      id: 6,
      title: 'Urban Pedestrian Overpass Program',
      description: 'Build pedestrian overpasses at top-20 accident-rated urban intersections across Mumbai, Pune, Nagpur, and Nashik.',
      priority: 'High' as const,
      estimatedReduction: '26%',
      locations: ['CST Junction', 'Pune Station Rd', 'Zero Mile Nagpur', 'Nashik Phata'],
      icon: 'users',
    },
  ];
}

// Aggregated data for charts
export function getHourlyDistribution(data: AccidentRecord[]) {
  const hourly = Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2, '0')}:00`,
    count: data.filter(d => d.hour === i).length,
  }));
  return hourly;
}

export function getWeatherDistribution(data: AccidentRecord[]) {
  const counts: Record<string, number> = {};
  data.forEach(d => { counts[d.weather] = (counts[d.weather] || 0) + 1; });
  return Object.entries(counts).map(([weather, count]) => ({ weather, count })).sort((a, b) => b.count - a.count);
}

export function getSeverityDistribution(data: AccidentRecord[]) {
  const counts: Record<string, number> = {};
  data.forEach(d => { counts[d.severity] = (counts[d.severity] || 0) + 1; });
  return ['Low', 'Medium', 'High', 'Fatal'].map(s => ({ severity: s, count: counts[s] || 0 }));
}

export function getCauseDistribution(data: AccidentRecord[]) {
  const counts: Record<string, number> = {};
  data.forEach(d => { counts[d.cause] = (counts[d.cause] || 0) + 1; });
  return Object.entries(counts).map(([cause, count]) => ({ cause, count })).sort((a, b) => b.count - a.count);
}

export function getDayDistribution(data: AccidentRecord[]) {
  return daysOfWeek.map(day => ({
    day: day.slice(0, 3),
    count: data.filter(d => d.dayOfWeek === day).length,
  }));
}

export function getRoadTypeDistribution(data: AccidentRecord[]) {
  const counts: Record<string, number> = {};
  data.forEach(d => { counts[d.roadType] = (counts[d.roadType] || 0) + 1; });
  return Object.entries(counts).map(([roadType, count]) => ({ roadType, count })).sort((a, b) => b.count - a.count);
}

export function getMonthlyTrend(data: AccidentRecord[]) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map((month, i) => ({
    month,
    count: data.filter(d => parseInt(d.date.split('-')[1]) === i + 1).length,
  }));
}

export function getCityDistribution(data: AccidentRecord[]) {
  const counts: Record<string, number> = {};
  data.forEach(d => { counts[d.city] = (counts[d.city] || 0) + 1; });
  return Object.entries(counts).map(([city, count]) => ({ city, count })).sort((a, b) => b.count - a.count);
}
