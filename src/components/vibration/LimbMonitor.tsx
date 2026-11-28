import { type LucideIcon } from "lucide-react";
import { MAX_VALUE, type LimbStats } from "@/hooks/use-vibration-data";
import { VibrationGauge } from "./VibrationGauge";
import { StatusBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";

interface LimbMonitorProps {
  label: string;
  icon: LucideIcon;
  stats: LimbStats;
  color: string;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

export function LimbMonitor({
  label,
  icon: Icon,
  stats,
  color,
  isSelected,
  onClick,
  className,
}: LimbMonitorProps) {
  const { current, peak, average, status } = stats;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      aria-pressed={isSelected}
      className={cn(
        "flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-all outline-none animate-card-hover",
        isSelected ? "border-2" : "border-border hover:border-ring",
        onClick && "cursor-pointer",
        className,
      )}
      style={isSelected ? { borderColor: color } : undefined}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
            <Icon className="h-4 w-4" />
          </div>
          <h2 className="text-base font-semibold text-card-foreground">
            {label}
          </h2>
          <span
            className="ml-1 h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: color }}
            aria-hidden
          />
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <VibrationGauge
          value={current}
          max={MAX_VALUE}
          unit="m/s²"
          status={status}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
          <div className="rounded-xl border border-border bg-background p-3">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Đỉnh
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-card-foreground">
              {peak.toFixed(2)}
              <span className="ml-1 text-xs text-muted-foreground">m/s²</span>
            </p>
          </div>
          <div className="rounded-xl border border-border bg-background p-3">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              Trung bình
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-card-foreground">
              {average.toFixed(2)}
              <span className="ml-1 text-xs text-muted-foreground">m/s²</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
