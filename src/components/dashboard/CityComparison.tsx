import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { BarChart2, TrendingUp, AlertTriangle, ShieldCheck } from "lucide-react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { AccidentRecord } from "@/data/mockAccidentData";

interface CityComparisonProps {
  accidents: AccidentRecord[];
}

function computeCityStats(data: AccidentRecord[], city: string) {
  const cityData = data.filter(a => a.city === city);
  if (!cityData.length) return null;
  const fatal = cityData.filter(a => a.severity === "Fatal").length;
  const high = cityData.filter(a => a.severity === "High").length;
  const nightAcc = cityData.filter(a => a.hour >= 20 || a.hour < 6).length;
  const rainAcc = cityData.filter(a => a.weather === "Rain" || a.weather === "Heavy Rain" || a.weather === "Storm").length;
  const speedingAcc = cityData.filter(a => a.cause === "Overspeeding").length;

  return {
    city,
    total: cityData.length,
    fatal,
    high,
    fatalRate: ((fatal / cityData.length) * 100).toFixed(1),
    nightRate: ((nightAcc / cityData.length) * 100).toFixed(1),
    rainRate: ((rainAcc / cityData.length) * 100).toFixed(1),
    speedRate: ((speedingAcc / cityData.length) * 100).toFixed(1),
    riskScore: Math.min(99, Math.round(((fatal * 3 + high * 1.5) / cityData.length + (nightAcc / cityData.length) * 0.5) * 40)),
  };
}

export function CityComparison({ accidents }: CityComparisonProps) {
  const availableCities = useMemo(() => {
    const cities = Array.from(new Set(accidents.map(a => a.city)));
    return cities.sort();
  }, [accidents]);

  const [cityA, setCityA] = useState("Mumbai");
  const [cityB, setCityB] = useState("Bengaluru");

  // Ensure selected cities are valid when data changes
  useMemo(() => {
    if (availableCities.length > 0) {
      if (!availableCities.includes(cityA)) setCityA(availableCities[0]);
      if (availableCities.length > 1 && !availableCities.includes(cityB)) {
         setCityB(availableCities[1] || availableCities[0]);
      }
    }
  }, [availableCities]);

  const statsA = useMemo(() => computeCityStats(accidents, cityA), [accidents, cityA]);
  const statsB = useMemo(() => computeCityStats(accidents, cityB), [accidents, cityB]);

  const radarData = useMemo(() => {
    if (!statsA || !statsB) return [];
    return [
      { metric: "Fatal Rate", A: parseFloat(statsA.fatalRate), B: parseFloat(statsB.fatalRate) },
      { metric: "Night Risk", A: parseFloat(statsA.nightRate), B: parseFloat(statsB.nightRate) },
      { metric: "Rain Risk", A: parseFloat(statsA.rainRate), B: parseFloat(statsB.rainRate) },
      { metric: "Overspeeding", A: parseFloat(statsA.speedRate), B: parseFloat(statsB.speedRate) },
      { metric: "Risk Score", A: statsA.riskScore, B: statsB.riskScore },
    ];
  }, [statsA, statsB]);

  const StatBox = ({ label, valueA, valueB, suffix = "" }: { label: string; valueA: string | number; valueB: string | number; suffix?: string }) => {
    const numA = parseFloat(String(valueA));
    const numB = parseFloat(String(valueB));
    const aWorse = numA > numB;

    return (
      <div className="rounded-lg bg-secondary/30 p-3 text-center">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-2">{label}</p>
        <div className="flex items-center justify-around gap-2">
          <span className={`text-xl font-black ${aWorse ? "text-red-400" : "text-green-400"}`}>{valueA}{suffix}</span>
          <span className="text-xs text-muted-foreground">vs</span>
          <span className={`text-xl font-black ${!aWorse ? "text-red-400" : "text-green-400"}`}>{valueB}{suffix}</span>
        </div>
        <div className="flex justify-around mt-1">
          <span className="text-[10px] text-muted-foreground font-medium truncate">{cityA}</span>
          <span className="text-[10px] text-muted-foreground font-medium truncate">{cityB}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="glass-panel rounded-xl overflow-hidden">
      <div className="p-5 border-b border-border/50 bg-blue-500/5 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-blue-500/15">
          <BarChart2 className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h3 className="font-bold text-sm">City Comparison</h3>
          <p className="text-xs text-muted-foreground">Compare accident risk metrics between two cities</p>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* City selectors */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "City A", value: cityA, setter: setCityA, color: "text-blue-400" },
            { label: "City B", value: cityB, setter: setCityB, color: "text-pink-400" },
          ].map(({ label, value, setter, color }) => (
            <div key={label}>
              <label className={`text-xs font-bold uppercase tracking-wider ${color} block mb-1.5`}>{label}</label>
              <select
                value={value}
                onChange={e => setter(e.target.value)}
                className="w-full rounded-lg bg-background border border-border/50 text-sm px-3 py-2 focus:outline-none focus:border-primary/50"
              >
                {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          ))}
        </div>

        {/* Stat boxes */}
        {statsA && statsB && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <StatBox label="Total Accidents" valueA={statsA.total} valueB={statsB.total} />
              <StatBox label="Fatal Accidents" valueA={statsA.fatal} valueB={statsB.fatal} />
              <StatBox label="Fatal Rate" valueA={statsA.fatalRate} valueB={statsB.fatalRate} suffix="%" />
              <StatBox label="Night Accident %" valueA={statsA.nightRate} valueB={statsB.nightRate} suffix="%" />
            </div>

            {/* Radar chart */}
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                  <Radar name={cityA} dataKey="A" stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.2} strokeWidth={2} />
                  <Radar name={cityB} dataKey="B" stroke="#f472b6" fill="#f472b6" fillOpacity={0.2} strokeWidth={2} />
                  <Legend />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontSize: 12, fontWeight: "bold" }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Winner */}
            <div className="rounded-lg bg-secondary/30 p-3 text-center text-xs text-muted-foreground">
              {statsA.riskScore > statsB.riskScore
                ? <span>⚠️ <strong className="text-red-400">{cityA}</strong> has a higher overall risk score (<strong>{statsA.riskScore}</strong> vs {statsB.riskScore})</span>
                : statsA.riskScore < statsB.riskScore
                ? <span>⚠️ <strong className="text-red-400">{cityB}</strong> has a higher overall risk score (<strong>{statsB.riskScore}</strong> vs {statsA.riskScore})</span>
                : <span>✅ Both cities have similar risk scores</span>}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
