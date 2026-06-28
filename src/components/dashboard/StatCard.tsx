import { useEffect } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'danger' | 'success' | 'warning';
  delay?: number;
}

const variantStyles = {
  default: 'stat-gradient border-border/50',
  danger: 'danger-gradient border-danger/20 glow-red hover:-translate-y-1 transition-transform',
  success: 'success-gradient border-success/20 glow-green hover:-translate-y-1 transition-transform',
  warning: 'stat-gradient border-primary/20 glow-amber hover:-translate-y-1 transition-transform',
};

const iconVariantStyles = {
  default: 'bg-secondary text-secondary-foreground',
  danger: 'bg-danger/15 text-danger',
  success: 'bg-success/15 text-success',
  warning: 'bg-primary/15 text-primary',
};

export function StatCard({ title, value, subtitle, icon: Icon, variant = 'default', delay = 0 }: StatCardProps) {
  const isPercent = typeof value === 'string' && value.includes('%');
  const numValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.]/g, '')) : value;
  
  const spring = useSpring(0, { bounce: 0, duration: 1500 });
  const display = useTransform(spring, (current) => {
    if (isNaN(numValue)) return String(value);
    if (isPercent) return `${current.toFixed(1)}%`;
    return Math.round(current).toLocaleString();
  });

  useEffect(() => {
    if (!isNaN(numValue)) {
      spring.set(numValue);
    }
  }, [numValue, spring]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={`rounded-lg border p-5 ${variantStyles[variant]} relative overflow-hidden group`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
      <div className="flex items-start justify-between relative z-10">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{title}</p>
          <motion.p className="text-3xl font-bold tracking-tight text-foreground">
            {isNaN(numValue) ? value : display}
          </motion.p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className={`rounded-lg p-2.5 ${iconVariantStyles[variant]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
