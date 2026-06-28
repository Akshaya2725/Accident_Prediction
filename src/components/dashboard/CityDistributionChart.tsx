import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";

interface CityData { city: string; count: number; }

const CITY_COLORS: Record<string, string> = {
  // Maharashtra
  Mumbai: "#f59e0b",
  Pune: "#3b82f6",
  Nagpur: "#ef4444",
  Nashik: "#10b981",
  Aurangabad: "#8b5cf6",
  Thane: "#f97316",
  "Navi Mumbai": "#ec4899",
  Solapur: "#14b8a6",
  Kolhapur: "#6366f1",
  Amravati: "#a78bfa",
  // Karnataka
  Bengaluru: "#3b82f6",
  Mysuru: "#10b981",
  Hubballi: "#f59e0b",
  // Tamil Nadu
  Chennai: "#ef4444",
  Coimbatore: "#8b5cf6",
  // Telangana
  Hyderabad: "#ec4899",
  // Kerala
  Kochi: "#14b8a6",
  // Andhra Pradesh
  Visakhapatnam: "#6366f1",
};

export function CityDistributionChart({ data }: { data: CityData[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-panel rounded-xl p-5"
    >
      <div className="flex items-center gap-2 mb-5">
        <div className="p-2 rounded-lg bg-primary/10">
          <MapPin className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h3 className="font-bold text-sm">Accidents by City / District</h3>
          <p className="text-xs text-muted-foreground">Distribution across selected region</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20, top: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
          <YAxis dataKey="city" type="category" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} width={90} />
          <Tooltip
            contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }}
            labelStyle={{ color: "hsl(var(--foreground))", fontSize: 12, fontWeight: "bold" }}
            cursor={{ fill: "hsl(var(--muted)/0.2)" }}
          />
          <Bar dataKey="count" name="Accidents" radius={[0, 6, 6, 0]}>
            {data.map((entry) => (
              <Cell key={entry.city} fill={CITY_COLORS[entry.city] ?? "#94a3b8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
