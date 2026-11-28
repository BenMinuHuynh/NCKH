import { Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface ControlSectionProps {
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  className?: string;
}

export function ControlSection({
  isRunning,
  onStart,
  onStop,
  onReset,
  className,
}: ControlSectionProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card p-5",
        className,
      )}
    >
      <h2 className="mb-3 text-sm font-semibold text-card-foreground">
        Điều khiển
      </h2>
      <div className="flex flex-wrap gap-3">
        {isRunning ? (
          <button
            onClick={onStop}
            aria-label="Tạm dừng giám sát"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-warning px-4 py-2 text-sm font-medium text-warning-foreground transition-colors hover:bg-warning/90"
          >
            <Pause className="h-4 w-4" />
            Tạm dừng
          </button>
        ) : (
          <button
            onClick={onStart}
            aria-label="Bắt đầu giám sát"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-safe px-4 py-2 text-sm font-medium text-safe-foreground transition-colors hover:bg-safe/90"
          >
            <Play className="h-4 w-4" />
            Bắt đầu
          </button>
        )}
        <button
          onClick={onReset}
          aria-label="Đặt lại dữ liệu"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-card-foreground transition-colors hover:bg-accent"
        >
          <RotateCcw className="h-4 w-4" />
          Đặt lại
        </button>
      </div>
    </div>
  );
}
