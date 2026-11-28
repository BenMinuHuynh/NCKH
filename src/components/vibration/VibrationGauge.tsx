import { cn } from "@/lib/utils";
import type { VibrationStatus } from "@/hooks/use-vibration-data";

interface VibrationGaugeProps {
  value: number;
  max: number;
  unit: string;
  status: VibrationStatus;
  className?: string;
}

export function VibrationGauge({
  value,
  max,
  unit,
  status,
  className,
}: VibrationGaugeProps) {
  const radius = 120;
  const strokeWidth = 18;
  const normalized = Math.min(Math.max(value / max, 0), 1);
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - normalized);

  const statusText = {
    normal: "Bình thường",
    elevated: "Cảnh báo",
    high: "Cao",
  }[status];

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-6",
        className,
      )}
    >
      <div className="relative flex items-center justify-center">
        <svg
          width="280"
          height="280"
          viewBox="0 0 280 280"
          className="-rotate-90"
          role="img"
          aria-label={`Đồng hồ đo mức độ rung hiển thị ${value.toFixed(2)} ${unit}`}
        >
          <circle
            cx="140"
            cy="140"
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-gauge-track"
            strokeWidth={strokeWidth}
          />
          <circle
            cx="140"
            cy="140"
            r={radius}
            fill="none"
            stroke="currentColor"
            className={cn(
              "transition-all duration-700 ease-out",
              status === "normal" && "text-safe",
              status === "elevated" && "text-warning",
              status === "high" && "text-danger",
            )}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-6xl font-bold tracking-tight text-card-foreground">
            {value.toFixed(2)}
          </span>
          <span className="mt-1 text-sm font-medium text-muted-foreground">
            {unit}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span
          className={cn(
            "inline-flex h-2.5 w-2.5 rounded-full",
            status === "normal" && "bg-safe",
            status === "elevated" && "bg-warning",
            status === "high" && "bg-danger",
          )}
          aria-hidden="true"
        />
        <span className="text-sm font-medium text-card-foreground">
          {statusText}
        </span>
      </div>
    </div>
  );
}
