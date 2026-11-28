import { createFileRoute } from "@tanstack/react-router";
import { History } from "lucide-react";
import { useState } from "react";

import { VibrationChart } from "@/components/vibration/VibrationChart";
import { useMultiVibrationData } from "@/hooks/use-vibration-data";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Lịch sử Độ rung — Giám sát Độ rung Cơ thể" },
      {
        name: "description",
        content:
          "Xem lại dữ liệu độ rung trong 60 giây gần nhất của cả hai tay và hai chân trên cùng một biểu đồ.",
      },
      { property: "og:title", content: "Lịch sử Độ rung — Giám sát Độ rung Cơ thể" },
      {
        property: "og:description",
        content:
          "Xem lại dữ liệu độ rung trong 60 giây gần nhất của cả hai tay và hai chân trên cùng một biểu đồ.",
      },
    ],
  }),
  component: HistoryPage,
});

const LIMBS = [
  { key: "left-hand", label: "Tay trái", color: "oklch(0.72 0.15 200)" },
  { key: "right-hand", label: "Tay phải", color: "oklch(0.7 0.18 145)" },
  { key: "left-leg", label: "Chân trái", color: "oklch(0.75 0.15 70)" },
  { key: "right-leg", label: "Chân phải", color: "oklch(0.68 0.2 20)" },
] as const;

const LIMB_KEYS = LIMBS.map((l) => l.key);

function HistoryPage() {
  const { history } = useMultiVibrationData(LIMB_KEYS);
  const [highlightedKey, setHighlightedKey] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background px-4 py-8 md:px-8 md:py-12 animate-page-in">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <History className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Lịch sử Độ rung
            </h1>
            <p className="text-sm text-muted-foreground">
              Tổng hợp chỉ số độ rung thời gian thực của tất cả các chi
            </p>
          </div>
        </header>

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
