import { motion } from "framer-motion";
import { PredictionResult } from "@/data/mockAccidentData";
import { AlertTriangle, CheckCircle, XCircle, AlertCircle } from "lucide-react";

interface PredictionPanelProps {
  predictions: PredictionResult[];
}

const riskConfig = {
  Low: { icon: CheckCircle, bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
  Medium: { icon: AlertCircle, bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' },
  High: { icon: AlertTriangle, bg: 'bg-severity-high/10', text: 'text-severity-high', border: 'border-severity-high/20' },
  Critical: { icon: XCircle, bg: 'bg-danger/10', text: 'text-danger', border: 'border-danger/20' },
};

export function PredictionPanel({ predictions }: PredictionPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-panel rounded-lg p-5"
    >
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Accident Prediction Results
      </h3>
      <div className="space-y-3">
        {predictions.map((p, i) => {
          const config = riskConfig[p.riskLevel];
          const Icon = config.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i }}
              className={`rounded-lg border ${config.border} ${config.bg} p-4`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${config.text}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{p.location}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {p.topFactors.map((f, j) => (
                        <span key={j} className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-mono text-muted-foreground">{f}</span>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">{p.recommendation}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-2xl font-bold font-mono ${config.text}`}>{(p.probability * 100).toFixed(0)}%</p>
                  <p className={`text-[10px] font-semibold uppercase tracking-wider ${config.text}`}>{p.riskLevel}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
