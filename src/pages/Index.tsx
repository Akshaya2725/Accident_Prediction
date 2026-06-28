import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/dashboard/StatCard";
import { HotspotMap } from "@/components/dashboard/HotspotMap";
import { HotspotTable } from "@/components/dashboard/HotspotTable";
import { HourlyChart, WeatherChart, SeverityChart, CauseChart, DayChart, MonthlyChart, RoadTypeChart, FeatureImportanceChart } from "@/components/dashboard/AnalyticsCharts";
import { ModelEvaluation } from "@/components/dashboard/ModelEvaluation";
import { PredictionPanel } from "@/components/dashboard/PredictionPanel";
import { SafetyRecommendations } from "@/components/dashboard/SafetyRecommendations";
import {
  generateAccidentData, generateHotspots, getModelMetrics, getPredictionResults,
  getFeatureImportance, getSafetyRecommendations,
  getHourlyDistribution, getWeatherDistribution, getSeverityDistribution,
  getCauseDistribution, getDayDistribution, getRoadTypeDistribution, getMonthlyTrend, getCityDistribution,
} from "@/data/mockAccidentData";
import { AIPredictionSimulator } from "@/components/dashboard/AIPredictionSimulator";
import { CityComparison } from "@/components/dashboard/CityComparison";
import { CityDistributionChart } from "@/components/dashboard/CityDistributionChart";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertTriangle, MapPin, Activity, Shield, BarChart3, Brain, Zap, Map, Skull, TrendingDown, GitCompare, Radio } from "lucide-react";
import { useEffect } from "react";
import { api } from "@/lib/api";
import { HotspotCluster, ModelMetrics } from "@/data/mockAccidentData";
import { toast } from "sonner";

export default function Dashboard() {
  const allAccidents = useMemo(() => generateAccidentData(), []);
  const hotspots = useMemo(() => generateHotspots(), []);

  const [filterState, setFilterState] = useState<string>("All");
  const [filterSeverity, setFilterSeverity] = useState<string>("All");
  const [filterWeather, setFilterWeather] = useState<string>("All");
  const [filterTime, setFilterTime] = useState<string>("All");
  const [filterCity, setFilterCity] = useState<string>("All");
  const [showAccidents, setShowAccidents] = useState(true);

  // New: Get available cities for the selected state
  const availableCities = useMemo(() => {
    if (filterState === "All") {
      const cities = Array.from(new Set(allAccidents.map(a => a.city)));
      return cities.sort();
    }
    const cities = Array.from(new Set(allAccidents.filter(a => a.state === filterState).map(a => a.city)));
    return cities.sort();
  }, [allAccidents, filterState]);

  // Reset city filter if it's not in the available cities for the new state
  useMemo(() => {
    if (filterCity !== "All" && !availableCities.includes(filterCity)) {
      setFilterCity("All");
    }
  }, [filterState, availableCities, filterCity]);

  const accidents = useMemo(() => {
    let data = allAccidents;
    if (filterState !== "All") data = data.filter(a => a.state === filterState);
    if (filterSeverity !== "All") data = data.filter(a => a.severity === filterSeverity);
    if (filterWeather !== "All") data = data.filter(a => a.weather === filterWeather);
    if (filterCity !== "All") data = data.filter(a => a.city === filterCity);
    if (filterTime !== "All") {
      data = data.filter(a => {
        if (filterTime === "Morning") return a.hour >= 6 && a.hour < 12;
        if (filterTime === "Afternoon") return a.hour >= 12 && a.hour < 18;
        if (filterTime === "Night") return a.hour >= 18 || a.hour < 6;
        return true;
      });
    }
    return data;
  }, [allAccidents, filterSeverity, filterWeather, filterTime, filterCity]);
  const [modelMetrics, setModelMetrics] = useState<ModelMetrics[]>([]);
  const [liveHotspots, setLiveHotspots] = useState<HotspotCluster[]>([]);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const fetchLiveData = async () => {
      try {
        const [metrics, fetchedHotspots] = await Promise.all([
          api.getMetrics(),
          api.getHotspots()
        ]);
        if (metrics.length > 0) {
          setModelMetrics(metrics);
          setLiveHotspots(fetchedHotspots);
          setIsLive(true);
        }
      } catch (err) {
        console.warn("Backend not active, using default mock metrics");
        setModelMetrics(getModelMetrics());
      }
    };
    fetchLiveData();
  }, []);

  const predictions = useMemo(() => getPredictionResults(), []);
  const featureImportance = useMemo(() => getFeatureImportance(), []);
  const recommendations = useMemo(() => getSafetyRecommendations(), []);

  const hourlyData = useMemo(() => getHourlyDistribution(accidents), [accidents]);
  const weatherData = useMemo(() => getWeatherDistribution(accidents), [accidents]);
  const severityData = useMemo(() => getSeverityDistribution(accidents), [accidents]);
  const causeData = useMemo(() => getCauseDistribution(accidents), [accidents]);
  const dayData = useMemo(() => getDayDistribution(accidents), [accidents]);
  const roadTypeData = useMemo(() => getRoadTypeDistribution(accidents), [accidents]);
  const monthlyData = useMemo(() => getMonthlyTrend(accidents), [accidents]);
  const cityData = useMemo(() => getCityDistribution(accidents), [accidents]);

  const h1Text = filterState === "All" ? 'TrafficGuard AI — South India' : `TrafficGuard AI — ${filterState}`;
  const h1Sub = filterState === "All" 
    ? 'Smart Accident Prediction & Hotspot Analysis — Southern Region' 
    : `Smart Accident Prediction & Hotspot Analysis — ${filterState} State`;

  return (
    <div className="min-h-screen bg-background grid-pattern">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto max-w-[1400px] px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 glow-amber">
                <AlertTriangle className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground tracking-tight">TrafficGuard AI</h1>
                <p className="text-[11px] text-muted-foreground font-mono">Smart Accident Prediction & Hotspot Analysis</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5">
                <div className={`h-2 w-2 rounded-full ${isLive ? 'bg-success' : 'bg-warning'} pulse-dot`} />
                <span className={`text-[10px] font-semibold ${isLive ? 'text-success' : 'text-warning'} uppercase tracking-wider`}>
                  {isLive ? 'Live ML API Active' : 'Offline Mode (Mock)'}
                </span>
              </div>
              <span className="text-xs text-muted-foreground font-mono">{filterState === "All" ? "South India" : filterState}, India • 2024</span>
            </div>
          </div>
        </div>
      </header>
      

      <main className="mx-auto max-w-[1400px] px-6 py-6 space-y-6">
        {/* Global Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl glass-panel">
          <div className="flex items-center flex-wrap gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-2">Filters</span>
            <Select value={filterSeverity} onValueChange={setFilterSeverity}>
              <SelectTrigger className="w-[140px] h-8 text-xs bg-background">
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Severity</SelectItem>
                <SelectItem value="Fatal">Fatal</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterWeather} onValueChange={setFilterWeather}>
              <SelectTrigger className="w-[140px] h-8 text-xs bg-background">
                <SelectValue placeholder="Weather" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Weather</SelectItem>
                <SelectItem value="Clear">Clear</SelectItem>
                <SelectItem value="Rain">Rain</SelectItem>
                <SelectItem value="Fog">Fog</SelectItem>
                <SelectItem value="Cloudy">Cloudy</SelectItem>
                <SelectItem value="Storm">Storm</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterState} onValueChange={setFilterState}>
              <SelectTrigger className="w-[140px] h-8 text-xs bg-background">
                <SelectValue placeholder="State" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All States</SelectItem>
                <SelectItem value="Andhra Pradesh">Andhra Pradesh</SelectItem>
                <SelectItem value="Karnataka">Karnataka</SelectItem>
                <SelectItem value="Kerala">Kerala</SelectItem>
                <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                <SelectItem value="Telangana">Telangana</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterCity} onValueChange={setFilterCity}>
              <SelectTrigger className="w-[140px] h-8 text-xs bg-background">
                <SelectValue placeholder="City" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Cities</SelectItem>
                {availableCities.map(city => (
                  <SelectItem key={city} value={city}>{city}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterTime} onValueChange={setFilterTime}>
              <SelectTrigger className="w-[140px] h-8 text-xs bg-background">
                <SelectValue placeholder="Time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Times</SelectItem>
                <SelectItem value="Morning">Morning</SelectItem>
                <SelectItem value="Afternoon">Afternoon</SelectItem>
                <SelectItem value="Night">Night</SelectItem>
              </SelectContent>
            </Select>
            { (filterSeverity !== "All" || filterWeather !== "All" || filterTime !== "All" || filterCity !== "All") && (
              <button 
                onClick={() => { setFilterState("All"); setFilterSeverity("All"); setFilterWeather("All"); setFilterTime("All"); setFilterCity("All"); }}
                className="text-xs text-primary hover:text-primary/80 transition-colors ml-2 font-medium bg-primary/10 px-3 py-1.5 rounded-md"
              >
                Reset Filters
              </button>
            )}
          </div>
          <div className="text-xs font-medium text-muted-foreground">
            Showing <strong className="text-foreground text-sm">{accidents.length}</strong> matching records
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard title="Total Accidents" value={accidents.length} subtitle={`2024 Records — ${filterState === "All" ? "South India" : filterState}`} icon={Activity} variant="warning" delay={0} />
          <StatCard title="Fatal Accidents" value={accidents.filter(a => a.severity === 'Fatal').length} subtitle={`${((accidents.filter(a => a.severity === 'Fatal').length / Math.max(accidents.length,1)) * 100).toFixed(1)}% of total`} icon={Skull} variant="danger" delay={0.1} />
          <StatCard title="Hotspot Zones" value={filterState === "All" ? hotspots.length : hotspots.filter(h => h.state === filterState).length} subtitle="Districts & Major Hubs" icon={MapPin} variant="default" delay={0.2} />
          <StatCard title="Model Accuracy" value="90.8%" subtitle="XGBoost (best)" icon={Brain} variant="success" delay={0.3} />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-card border border-border/50 p-1 h-auto flex-wrap">
            <TabsTrigger value="overview" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Map className="h-3.5 w-3.5" /> Overview
            </TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <BarChart3 className="h-3.5 w-3.5" /> Analytics
            </TabsTrigger>
            <TabsTrigger value="prediction" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Brain className="h-3.5 w-3.5" /> Prediction
            </TabsTrigger>
            <TabsTrigger value="causes" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <TrendingDown className="h-3.5 w-3.5" /> Causes
            </TabsTrigger>
            <TabsTrigger value="ai-sim" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Zap className="h-3.5 w-3.5" /> AI Simulator
            </TabsTrigger>
            <TabsTrigger value="compare" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <GitCompare className="h-3.5 w-3.5" /> Compare Cities
            </TabsTrigger>
            <TabsTrigger value="safety" className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Shield className="h-3.5 w-3.5" /> Safety
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Accident Hotspot Map — {filterState === "All" ? "Southern Region" : `${filterState} State`}</h2>
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAccidents}
                  onChange={e => setShowAccidents(e.target.checked)}
                  className="rounded border-border accent-primary"
                />
                Show individual accidents
              </label>
            </div>
            <div className="grid gap-6 lg:grid-cols-1">
              <HotspotMap 
                hotspots={filterState === "All" ? (isLive && liveHotspots.length > 0 ? liveHotspots : hotspots) : (isLive && liveHotspots.length > 0 ? liveHotspots.filter(h => h.state === filterState) : hotspots.filter(h => h.state === filterState))} 
                accidents={accidents} 
                showAccidents={showAccidents} 
                activeState={filterState}
              />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <HotspotTable hotspots={hotspots} />
              <SeverityChart data={severityData} />
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <HourlyChart data={hourlyData} />
              <WeatherChart data={weatherData} />
              <DayChart data={dayData} />
              <MonthlyChart data={monthlyData} />
              <CauseChart data={causeData} />
              <RoadTypeChart data={roadTypeData} />
            </div>
            <CityDistributionChart data={cityData} />
          </TabsContent>

          {/* Prediction Tab */}
          <TabsContent value="prediction" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <PredictionPanel predictions={predictions} />
              <ModelEvaluation metrics={modelMetrics} />
            </div>
          </TabsContent>

          {/* Causes Tab */}
          <TabsContent value="causes" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <FeatureImportanceChart data={featureImportance} />
              <CauseChart data={causeData} />
            </div>
            <div className="glass-panel rounded-lg p-5">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Key Findings</h3>
              <div className="grid gap-3 md:grid-cols-3">
                {[
                  { title: 'Time of Day is #1 Factor', desc: 'Accounts for 23% of prediction variance. Peak danger between 10 PM – 2 AM with 3.4x higher accident rate.', color: 'text-primary' },
                  { title: 'Weather Amplifies Risk', desc: 'Rainy conditions increase accident probability by 67%. Fog conditions show 2.1x severity multiplier.', color: 'text-danger' },
                  { title: 'Intersections Most Dangerous', desc: 'Urban intersections account for 34% of all accidents despite being only 8% of road network.', color: 'text-severity-high' },
                ].map((f, i) => (
                  <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.15 }} className="rounded-lg bg-secondary/50 p-4">
                    <h4 className={`text-sm font-bold ${f.color}`}>{f.title}</h4>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Safety Tab */}
          <TabsContent value="safety" className="space-y-6">
            <SafetyRecommendations recommendations={recommendations} />
          </TabsContent>

          {/* AI Simulator Tab */}
          <TabsContent value="ai-sim" className="space-y-6">
            <AIPredictionSimulator />
          </TabsContent>

          {/* City Comparison Tab */}
          <TabsContent value="compare" className="space-y-6">
            <CityComparison accidents={accidents} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/30 mt-12 py-6">
        <div className="mx-auto max-w-[1400px] px-6 text-center">
          <p className="text-xs text-muted-foreground font-mono">
            TrafficGuard AI — South India Accident Prediction System • 1200 Records • {hotspots.length} Cluster Zones • XGBoost | Random Forest | Decision Tree | Logistic Regression
          </p>
        </div>
      </footer>
    </div>
  );
}
