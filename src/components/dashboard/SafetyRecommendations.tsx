import { motion } from "framer-motion";
import { Shield, Lightbulb, Camera, Construction, Users, TrafficCone, ArrowDown } from "lucide-react";

interface Recommendation {
  id: number;
  title: string;
  description: string;
  priority: 'Critical' | 'High' | 'Medium';
  estimatedReduction: string;
  locations: string[];
  icon: string;
}

const iconMap: Record<string, React.ElementType> = {
  'traffic-light': TrafficCone,
  'lightbulb': Lightbulb,
  'camera': Camera,
  'road': Construction,
  'shield': Shield,
  'users': Users,
};

const priorityConfig = {
  Critical: { bg: 'bg-danger/10', text: 'text-danger', border: 'border-danger/30', badge: 'bg-danger/20 text-danger' },
  High: { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/30', badge: 'bg-warning/20 text-warning' },
  Medium: { bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-border', badge: 'bg-secondary text-secondary-foreground' },
};

export function SafetyRecommendations({ recommendations }: { recommendations: Recommendation[] }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Safety Recommendations</h3>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {recommendations.map((rec, i) => {
          const config = priorityConfig[rec.priority];
          const Icon = iconMap[rec.icon] || Shield;
          return (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`glass-panel rounded-lg p-5 border ${config.border}`}
            >
              <div className="flex items-start gap-3">
                <div className={`rounded-lg p-2 ${config.bg}`}>
                  <Icon className={`h-5 w-5 ${config.text}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-foreground">{rec.title}</h4>
                  </div>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${config.badge}`}>
                    {rec.priority}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{rec.description}</p>
              <div className="mt-3 flex items-center gap-1.5 text-success">
                <ArrowDown className="h-3.5 w-3.5" />
                <span className="text-xs font-bold">Est. {rec.estimatedReduction} reduction</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {rec.locations.map((loc, j) => (
                  <span key={j} className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">{loc}</span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
