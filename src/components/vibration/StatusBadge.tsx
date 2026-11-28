import { cn } from "@/lib/utils";
import type { VibrationStatus } from "@/hooks/use-vibration-data";

interface StatusBadgeProps {
  status: VibrationStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const label = {
    normal: "Bình thường",
    elevated: "Cảnh báo",
    high: "Cao",
  }[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium",
        status === "normal" && "bg-safe/10 text-safe",
        status === "elevated" && "bg-warning/10 text-warning",
        status === "high" && "bg-danger/10 text-danger",
        className,
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          status === "normal" && "bg-safe",
          status === "elevated" && "bg-warning",
          status === "high" && "bg-danger",
        )}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
