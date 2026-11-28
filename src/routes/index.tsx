import { createFileRoute } from "@tanstack/react-router";
import { Activity, Hand, Footprints } from "lucide-react";
import { useState } from "react";

import { LimbMonitor } from "@/components/vibration/LimbMonitor";
import { VibrationChart } from "@/components/vibration/VibrationChart";
import { ConnectionStatus } from "@/components/vibration/ConnectionStatus";
import { ControlSection } from "@/components/vibration/ControlSection";
import { useMultiVibrationData } from "@/hooks/use-vibration-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Giám sát Độ rung Tay & Chân" },
      {
        name: "description",
        content:
          "Bảng điều khiển giám sát độ rung thời gian thực cho cả hai tay và hai chân. Theo dõi gia tốc, ngưỡng an toàn và lịch sử từng chi.",
      },
      { property: "og:title", content: "Giám sát Độ rung Tay & Chân" },
      {
        property: "og:description",
        content:
          "Bảng điều khiển giám sát độ rung thời gian thực cho cả hai tay và hai chân. Theo dõi gia tốc, ngưỡng an toàn và lịch sử từng chi.",
      },
    ],
  }),
  component: Index,
});

const LIMBS = [
  { key: "left-hand", label: "Tay trái", icon: Hand, color: "oklch(0.72 0.15 200)" },
  { key: "right-hand", label: "Tay phải", icon: Hand, color: "oklch(0.7 0.18 145)" },
  { key: "left-leg", label: "Chân trái", icon: Footprints, color: "oklch(0.75 0.15 70)" },
  { key: "right-leg", label: "Chân phải", icon: Footprints, color: "oklch(0.68 0.2 20)" },
] as const;

const LIMB_KEYS = LIMBS.map((l) => l.key);

function Index() {
  const { history, stats, isRunning, start, stop, reset } = useMultiVibrationData(LIMB_KEYS);
  const [highlightedKey, setHighlightedKey] = useState<string | null>(null);

  const toggleHighlight = (key: string) => {
    setHighlightedKey((current) => (current === key ? null : key));
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8 md:px-8 md:py-12 animate-page-in">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Giám sát Độ rung Cơ thể
              </h1>
              <p className="text-sm text-muted-foreground">
                Chỉ số độ rung thời gian thực cho cả hai tay và hai chân
              </p>
            </div>
          </div>
          <ConnectionStatus isConnected={false} className="sm:min-w-[380px]" />
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 text-sm font-semibold text-card-foreground">
              Ngưỡng an toàn
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-safe" />
                  Bình thường
                </span>
                <span className="font-mono text-card-foreground">&lt; 4.0 m/s²</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-warning" />
                  Cảnh báo
                </span>
                <span className="font-mono text-card-foreground">4.0 – 7.0 m/s²</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-danger" />
                  Cao
                </span>
                <span className="font-mono text-card-foreground">&gt; 7.0 m/s²</span>
              </div>
            </div>
          </div>

          <ControlSection
            isRunning={isRunning}
            onStart={start}
            onStop={stop}
            onReset={reset}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          {LIMBS.map((limb) => (
            <LimbMonitor
              key={limb.key}
              label={limb.label}
              icon={limb.icon}
              color={limb.color}
              stats={stats[limb.key]}
              isSelected={highlightedKey === limb.key}
              onClick={() => toggleHighlight(limb.key)}
            />
          ))}
        </div>

        <VibrationChart
          data={history}
          series={LIMBS.map((l) => ({ key: l.key, label: l.label, color: l.color }))}
          highlightedKey={highlightedKey}
          onHighlight={setHighlightedKey}
        />
      </div>
    </div>
  );
}
