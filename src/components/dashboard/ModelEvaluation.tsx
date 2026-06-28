import { motion } from "framer-motion";
import { ModelMetrics } from "@/data/mockAccidentData";
import { CheckCircle, Trophy } from "lucide-react";

interface ModelEvaluationProps {
  metrics: ModelMetrics[];
}

export function ModelEvaluation({ metrics }: ModelEvaluationProps) {
  const bestModel = metrics.reduce((a, b) => a.f1Score > b.f1Score ? a : b);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-panel rounded-lg p-5"
    >
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Model Evaluation Metrics</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-left font-medium text-muted-foreground">Model</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">Accuracy</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">Precision</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">Recall</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">F1-Score</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((m, i) => (
              <tr key={m.model} className={`border-b border-border/50 ${m.model === bestModel.model ? 'bg-primary/5' : ''}`}>
                <td className="py-3 font-medium text-foreground flex items-center gap-2">
                  {m.model === bestModel.model && <Trophy className="h-4 w-4 text-primary" />}
                  <span className="font-mono text-xs">{m.model}</span>
                </td>
                <td className="py-3 text-right font-mono text-xs">
                  <MetricBar value={m.accuracy} />
                </td>
                <td className="py-3 text-right font-mono text-xs">
                  <MetricBar value={m.precision} />
                </td>
                <td className="py-3 text-right font-mono text-xs">
                  <MetricBar value={m.recall} />
                </td>
                <td className="py-3 text-right font-mono text-xs">
                  <MetricBar value={m.f1Score} best={m.model === bestModel.model} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-md bg-success/10 p-3 text-xs text-success">
        <CheckCircle className="h-4 w-4" />
        <span>Best performing model: <strong className="font-mono">{bestModel.model}</strong> with F1-Score of <strong>{(bestModel.f1Score * 100).toFixed(1)}%</strong></span>
      </div>
    </motion.div>
  );
}

function MetricBar({ value, best = false }: { value: number; best?: boolean }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <div className="h-1.5 w-16 rounded-full bg-secondary overflow-hidden">
        <div
          className={`h-full rounded-full ${best ? 'bg-primary' : 'bg-muted-foreground/50'}`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
      <span className={best ? 'text-primary font-semibold' : ''}>{(value * 100).toFixed(1)}%</span>
    </div>
  );
}
