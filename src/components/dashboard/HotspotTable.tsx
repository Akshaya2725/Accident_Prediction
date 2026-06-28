import { motion } from "framer-motion";
import { HotspotCluster } from "@/data/mockAccidentData";
import { MapPin } from "lucide-react";

export function HotspotTable({ hotspots }: { hotspots: HotspotCluster[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="glass-panel rounded-lg p-5"
    >
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Identified Hotspot Clusters (DBSCAN + K-Means)
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="pb-3 text-left font-medium text-muted-foreground">Location</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">Accidents</th>
              <th className="pb-3 text-right font-medium text-muted-foreground">Risk Score</th>
              <th className="pb-3 text-left font-medium text-muted-foreground">Top Cause</th>
            </tr>
          </thead>
          <tbody>
            {hotspots.sort((a, b) => b.riskScore - a.riskScore).map((h) => (
              <tr key={h.id} className="border-b border-border/30">
                <td className="py-2.5 flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-danger" />
                  <span className="font-medium text-foreground text-xs">{h.name}</span>
                </td>
                <td className="py-2.5 text-right font-mono text-xs text-foreground">{h.accidentCount}</td>
                <td className="py-2.5 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <div className="h-1.5 w-12 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${h.riskScore * 100}%`,
                          backgroundColor: h.riskScore > 0.85 ? 'hsl(0, 72%, 55%)' : h.riskScore > 0.7 ? 'hsl(38, 92%, 55%)' : 'hsl(142, 60%, 45%)',
                        }}
                      />
                    </div>
                    <span className="font-mono text-xs text-foreground">{(h.riskScore * 100).toFixed(0)}%</span>
                  </div>
                </td>
                <td className="py-2.5 text-xs text-muted-foreground">{h.dominantCause}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
