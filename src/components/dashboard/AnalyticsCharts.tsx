import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from "recharts";
import { motion } from "framer-motion";

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
  delay?: number;
}

function ChartCard({ title, children, delay = 0 }: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-panel rounded-lg p-5"
    >
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="h-[280px]">{children}</div>
    </motion.div>
  );
}

const COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4'];

interface AnalyticsChartsProps {
  hourlyData: { hour: string; count: number }[];
  weatherData: { weather: string; count: number }[];
  severityData: { severity: string; count: number }[];
  causeData: { cause: string; count: number }[];
  dayData: { day: string; count: number }[];
  roadTypeData: { roadType: string; count: number }[];
  monthlyData: { month: string; count: number }[];
}

export function HourlyChart({ data }: { data: AnalyticsChartsProps['hourlyData'] }) {
  return (
    <ChartCard title="Accidents by Hour of Day" delay={0.1}>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="hourGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(38, 92%, 55%)" stopOpacity={0.4} />
              <stop offset="95%" stopColor="hsl(38, 92%, 55%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis dataKey="hour" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 10 }} interval={2} />
          <YAxis tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 10 }} />
          <Tooltip contentStyle={{ background: 'hsl(220, 18%, 10%)', border: '1px solid hsl(220, 14%, 18%)', borderRadius: '8px', color: '#fff' }} />
          <Area type="monotone" dataKey="count" stroke="hsl(38, 92%, 55%)" fill="url(#hourGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function WeatherChart({ data }: { data: AnalyticsChartsProps['weatherData'] }) {
  return (
    <ChartCard title="Accidents by Weather" delay={0.2}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis type="number" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 10 }} />
          <YAxis dataKey="weather" type="category" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 11 }} width={60} />
          <Tooltip contentStyle={{ background: 'hsl(220, 18%, 10%)', border: '1px solid hsl(220, 14%, 18%)', borderRadius: '8px', color: '#fff' }} />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function SeverityChart({ data }: { data: AnalyticsChartsProps['severityData'] }) {
  const sevColors = ['#22c55e', '#eab308', '#f97316', '#ef4444'];
  return (
    <ChartCard title="Severity Distribution" delay={0.3}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="severity" cx="50%" cy="50%" outerRadius={100} innerRadius={50} strokeWidth={2} stroke="hsl(220, 18%, 10%)">
            {data.map((_, i) => <Cell key={i} fill={sevColors[i]} />)}
          </Pie>
          <Tooltip contentStyle={{ background: 'hsl(220, 18%, 10%)', border: '1px solid hsl(220, 14%, 18%)', borderRadius: '8px', color: '#fff' }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function CauseChart({ data }: { data: AnalyticsChartsProps['causeData'] }) {
  return (
    <ChartCard title="Accident Causes" delay={0.4}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis dataKey="cause" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 9 }} angle={-35} textAnchor="end" height={60} />
          <YAxis tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 10 }} />
          <Tooltip contentStyle={{ background: 'hsl(220, 18%, 10%)', border: '1px solid hsl(220, 14%, 18%)', borderRadius: '8px', color: '#fff' }} />
          <Bar dataKey="count" fill="hsl(0, 72%, 55%)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function DayChart({ data }: { data: AnalyticsChartsProps['dayData'] }) {
  return (
    <ChartCard title="Accidents by Day of Week" delay={0.2}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis dataKey="day" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 11 }} />
          <YAxis tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 10 }} />
          <Tooltip contentStyle={{ background: 'hsl(220, 18%, 10%)', border: '1px solid hsl(220, 14%, 18%)', borderRadius: '8px', color: '#fff' }} />
          <Bar dataKey="count" fill="hsl(200, 70%, 50%)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function MonthlyChart({ data }: { data: AnalyticsChartsProps['monthlyData'] }) {
  return (
    <ChartCard title="Monthly Accident Trend" delay={0.3}>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="monthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(0, 72%, 55%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(0, 72%, 55%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis dataKey="month" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 11 }} />
          <YAxis tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 10 }} />
          <Tooltip contentStyle={{ background: 'hsl(220, 18%, 10%)', border: '1px solid hsl(220, 14%, 18%)', borderRadius: '8px', color: '#fff' }} />
          <Area type="monotone" dataKey="count" stroke="hsl(0, 72%, 55%)" fill="url(#monthGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function RoadTypeChart({ data }: { data: AnalyticsChartsProps['roadTypeData'] }) {
  return (
    <ChartCard title="Accidents by Road Type" delay={0.4}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis type="number" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 10 }} />
          <YAxis dataKey="roadType" type="category" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 11 }} width={90} />
          <Tooltip contentStyle={{ background: 'hsl(220, 18%, 10%)', border: '1px solid hsl(220, 14%, 18%)', borderRadius: '8px', color: '#fff' }} />
          <Bar dataKey="count" fill="hsl(270, 60%, 55%)" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function FeatureImportanceChart({ data }: { data: { feature: string; importance: number }[] }) {
  return (
    <ChartCard title="Feature Importance (Random Forest)" delay={0.1}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
          <XAxis type="number" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 10 }} domain={[0, 0.25]} />
          <YAxis dataKey="feature" type="category" tick={{ fill: 'hsl(215, 12%, 50%)', fontSize: 11 }} width={110} />
          <Tooltip contentStyle={{ background: 'hsl(220, 18%, 10%)', border: '1px solid hsl(220, 14%, 18%)', borderRadius: '8px', color: '#fff' }} formatter={(v: number) => `${(v * 100).toFixed(1)}%`} />
          <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
