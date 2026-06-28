import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, AlertTriangle, Shield, Zap, MapPin, Clock, Cloud, Car, TrendingUp, RefreshCw, Info } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const cities = ["Mumbai", "Pune", "Nagpur", "Nashik", "Hyderabad", "Bengaluru", "Chennai", "Kochi", "Visakhapatnam"];
const timeSlots = ["12 AM–3 AM", "3 AM–6 AM", "6 AM–9 AM", "9 AM–12 PM", "12 PM–3 PM", "3 PM–6 PM", "6 PM–9 PM", "9 PM–12 AM"];
const weatherOptions = ["Clear", "Rain", "Fog", "Cloudy", "Storm"];
const roadTypes = ["Highway", "Urban Road", "Intersection", "Flyover", "Bridge", "Residential", "National Highway", "State Highway"];
const vehicleTypes = ["Car", "Motorcycle", "Truck", "Bus", "Auto-rickshaw", "Bicycle", "Tractor"];

interface PredictionResult { 
  score: number; 
  level: string;
  severity: string;
  contributions: Record<string, number>;
}

const levelConfig: Record<string, { color: string; bg: string; border: string; icon: typeof AlertTriangle }> = {
  Critical: { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/40", icon: AlertTriangle },
  Fatal: { color: "text-red-500", bg: "bg-red-600/10", border: "border-red-600/50", icon: AlertTriangle },
  High: { color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/40", icon: AlertTriangle },
  Medium: { color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/40", icon: Shield },
  Low: { color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30", icon: Shield },
};

export function AIPredictionSimulator() {
  const [city, setCity] = useState(cities[0]);
  const [time, setTime] = useState(timeSlots[0]);
  const [weather, setWeather] = useState(weatherOptions[0]);
  const [road, setRoad] = useState(roadTypes[0]);
  const [vehicle, setVehicle] = useState(vehicleTypes[0]);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("xgboost");

  const handlePredict = useCallback(async () => {
    setLoading(true);
    setResult(null);
    
    try {
      // Map time slot to hour (approximate)
      const hourMap: Record<string, number> = {
        "12 AM–3 AM": 1, "3 AM–6 AM": 4, "6 AM–9 AM": 8, "9 AM–12 PM": 10,
        "12 PM–3 PM": 13, "3 PM–6 PM": 17, "6 PM–9 PM": 20, "9 PM–12 AM": 23
      };

      const payload = {
        latitude: 19.076, // Mumbai default
        longitude: 72.8777,
        hour: hourMap[time] || 12,
        isWeekend: 0,
        weather,
        roadType: road,
        vehicleType: vehicle,
        trafficDensity: "Medium",
        lightCondition: (hourMap[time] < 6 || hourMap[time] > 18) ? "Night - Lit" : "Daylight",
        roadCondition: "Dry",
        speedLimit: road.includes("Highway") ? 80 : 40,
        model_name: selectedModel
      };

      const data = await api.predict(payload);
      
      const score = data.probability;
      const severity = data.severity;
      const level = severity === 'Fatal' ? 'Fatal' : (score > 0.8 ? 'Critical' : score > 0.6 ? 'High' : score > 0.4 ? 'Medium' : 'Low');

      setResult({
        score,
        level,
        severity,
        contributions: data.contributions || {}
      });
    } catch (err) {
      toast.error("ML Backend connection failed. Please ensure the Python server is running.");
    } finally {
      setLoading(false);
    }
  }, [city, time, weather, road, vehicle, selectedModel]);

  const cfg = result ? levelConfig[result.level] : null;

  return (
    <div className="glass-panel rounded-xl overflow-hidden">
      <div className="p-5 border-b border-border/50 bg-primary/5 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/15">
          <Brain className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-bold text-sm">AI Accident Risk Simulator</h3>
          <p className="text-xs text-muted-foreground">Input parameters and get a live ML-based risk assessment</p>
        </div>
      </div>

      <div className="p-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Inputs */}
        <div className="space-y-4">
          {[
            { label: "Location / City", icon: MapPin, value: city, setter: setCity, options: cities },
            { label: "Time of Day", icon: Clock, value: time, setter: setTime, options: timeSlots },
            { label: "Weather Conditions", icon: Cloud, value: weather, setter: setWeather, options: weatherOptions },
            { label: "Road Type", icon: TrendingUp, value: road, setter: setRoad, options: roadTypes },
            { label: "Vehicle Type", icon: Car, value: vehicle, setter: setVehicle, options: vehicleTypes },
            { label: "AI Model", icon: Brain, value: selectedModel, setter: setSelectedModel, options: ["xgboost", "random_forest", "decision_tree"] },
          ].map(({ label, icon: Icon, value, setter, options }) => (
            <div key={label}>
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                <Icon className="w-3.5 h-3.5" /> {label}
              </label>
              <select
                value={value}
                onChange={e => setter(e.target.value)}
                className="w-full rounded-lg bg-background border border-border/50 text-sm px-3 py-2 focus:outline-none focus:border-primary/50 transition-colors"
              >
                {options.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          ))}

          <button
            onClick={handlePredict}
            disabled={loading}
            className="w-full mt-2 flex items-center justify-center gap-2 bg-primary text-primary-foreground font-bold py-2.5 rounded-lg hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-60"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            {loading ? "Analyzing..." : "Predict Risk"}
          </button>
        </div>

        {/* Result Panel */}
        <AnimatePresence mode="wait">
          {!result && !loading && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-border/50 p-8 gap-3"
            >
              <Brain className="w-10 h-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Select parameters and click <strong>Predict Risk</strong> to run the AI model</p>
            </motion.div>
          )}

          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border/50 p-8"
            >
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-ping" />
                <div className="absolute inset-2 rounded-full border-4 border-primary/40 animate-pulse" />
                <Brain className="absolute inset-0 m-auto w-8 h-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Running XGBoost model...</p>
            </motion.div>
          )}

          {result && cfg && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", bounce: 0.3 }}
              className={`rounded-xl border ${cfg.border} ${cfg.bg} p-5 space-y-5`}
            >
              {/* Score Ring */}
              <div className="flex items-center gap-4">
                <div className="relative w-24 h-24 shrink-0">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-border opacity-30" />
                    <motion.circle
                      cx="50" cy="50" r="40" fill="none"
                      stroke="currentColor" strokeWidth="8" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 40}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - result.score) }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className={cfg.color}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-2xl font-black ${cfg.color}`}>{Math.round(result.score * 100)}%</span>
                    <span className="text-[9px] font-bold text-muted-foreground uppercase">Risk</span>
                  </div>
                </div>
                <div>
                    <p className={`text-2xl font-black ${cfg.color}`}>{result.level} Risk</p>
                    <p className="text-xs text-muted-foreground mt-1">Analysis using {selectedModel.replace('_', ' ').toUpperCase()} model</p>
                  <div className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                    <cfg.icon className="w-3 h-3" />
                    {result.level === "Critical" ? "Deploy emergency response" : result.level === "High" ? "Increase patrol presence" : result.level === "Medium" ? "Monitor situation" : "Normal operations"}
                  </div>
                </div>
              </div>

              {/* AI Explainability Chart */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Info className="w-3 h-3" /> Why this risk? (AI Explainability)
                  </p>
                  <span className="text-[9px] font-mono text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">SHAP Values</span>
                </div>
                
                <div className="h-[180px] w-full mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={Object.entries(result.contributions)
                        .map(([name, value]) => ({ 
                          name: name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1'), 
                          value: Math.abs(value),
                          originalValue: value 
                        }))
                        .sort((a, b) => b.value - a.value)
                        .slice(0, 6)
                      }
                      margin={{ left: 20, right: 20 }}
                    >
                      <XAxis type="number" hide />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={80} 
                        tick={{ fontSize: 9, fill: 'currentColor', opacity: 0.6 }}
                      />
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="glass-panel p-2 text-[10px] border-border/50">
                                <p className="font-bold">{data.name}</p>
                                <p className={data.originalValue > 0 ? "text-red-400" : "text-green-400"}>
                                  {data.originalValue > 0 ? "Increases Risk" : "Decreases Risk"}: {Math.abs(data.originalValue).toFixed(3)}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                        {Object.entries(result.contributions).map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry[1] > 0 ? '#ef4444' : '#22c55e'} 
                            fillOpacity={0.8}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[9px] text-muted-foreground italic text-center">
                  Red bars indicate factors increasing risk, green bars indicate factors decreasing risk.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
