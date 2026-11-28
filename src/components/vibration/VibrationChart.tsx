import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { cn } from "@/lib/utils";
import type { MultiVibrationPoint } from "@/hooks/use-vibration-data";

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
}

interface VibrationChartProps {
  data: MultiVibrationPoint[];
  series: ChartSeries[];
  highlightedKey?: string | null;
  onHighlight?: (key: string | null) => void;
  className?: string;
}

export function VibrationChart({
  data,
  series,
  highlightedKey,
  onHighlight,
  className,
}: VibrationChartProps) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl border border-border bg-card p-6",
        className,
      )}
    >
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            Lịch sử Độ rung
          </h2>
          <p className="text-sm text-muted-foreground">
            Chỉ số thời gian thực của tất cả các chi trong 60 giây gần nhất
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Làm nổi bật chi"
        >
          <span className="text-xs font-medium text-muted-foreground">
            Làm nổi bật:
          </span>
          {series.map((s) => {
            const isActive = highlightedKey === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => onHighlight?.(isActive ? null : s.key)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "border-transparent bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
                aria-pressed={isActive}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: s.color }}
                  aria-hidden
                />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-[320px] flex-1">
        <ResponsiveContainer width="100%" height="100%" minHeight={320}>
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: -16 }}>
            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="4 4"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              stroke="var(--muted-foreground)"
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              minTickGap={32}
            />
            <YAxis
              stroke="var(--muted-foreground)"
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              domain={[0, 10]}
              tickCount={6}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                borderColor: "var(--border)",
                borderRadius: "0.625rem",
                color: "var(--card-foreground)",
              }}
              labelStyle={{ color: "var(--muted-foreground)" }}
              formatter={(value: number, name) => [
                `${Number(value).toFixed(2)} m/s²`,
                name,
              ]}
            />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "var(--muted-foreground)" }}
              iconType="circle"
            />
            {series.map((s) => {
              const isHighlighted = highlightedKey === s.key;
              const isDimmed = highlightedKey != null && !isHighlighted;
              return (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={isHighlighted ? 3 : 2}
                  strokeOpacity={isDimmed ? 0.25 : 1}
                  dot={false}
                  activeDot={
                    isDimmed
                      ? false
                      : {
                          r: isHighlighted ? 5 : 4,
                          fill: s.color,
                          stroke: "var(--card)",
                          strokeWidth: 2,
                        }
                  }
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
