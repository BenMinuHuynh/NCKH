import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Droplets,
  HeartPulse,
  ShieldAlert,
} from "lucide-react";
import { useEffect, useState } from "react";

import { useSupabaseAuth } from "@/lib/supabase";

export const Route = createFileRoute("/pregnancy")({
  head: () => ({
    meta: [
      { title: "Giám sát Tâm lý Thai kì — Giám sát Độ rung Cơ thể" },
      {
        name: "description",
        content:
          "Theo dõi độ bão hòa oxy mô (StO₂), nồng độ Hemoglobin toàn phần (tHb), biến thiên ΔHbO₂, ΔHb và cảnh báo sớm.",
      },
      {
        property: "og:title",
        content: "Giám sát Tâm lý Thai kì — Giám sát Độ rung Cơ thể",
      },
    ],
  }),
  component: PregnancyMentalHealthPage,
});

interface HemodynamicPoint {
  time: string;
  stO2: number;
  tHb: number;
  deltaHbO2: number;
  deltaHb: number;
}

type EarlyStatusLevel = "stable" | "watch" | "check";

const PERSONAL_BASELINE_STO2 = 72.0;

function formatClock(date: Date): string {
  return date.toLocaleTimeString("vi-VN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatFullTimestamp(date: Date): string {
  return `${formatClock(date)} — ${date.toLocaleDateString("vi-VN")}`;
}

function classifyStatus(stO2: number, tHb: number): {
  level: EarlyStatusLevel;
  label: string;
  summary: string;
} {
  if (stO2 < 65 || tHb < 11.0) {
    return {
      level: "check",
      label: "Khuyến nghị kiểm tra",
      summary:
        "Chỉ số oxy mô hoặc nồng độ Hemoglobin thấp hơn ngưỡng an toàn. Khuyến nghị nghỉ ngơi và kiểm tra y tế chuyên sâu.",
    };
  }
  if (stO2 < 70 || tHb < 11.8) {
    return {
      level: "watch",
      label: "Cần theo dõi xu hướng",
      summary:
        "Độ bão hòa oxy mô hoặc tưới máu mô có dao động nhẹ so với mức nền. Tiếp tục theo dõi chuỗi thời gian.",
    };
  }
  return {
    level: "stable",
    label: "Ổn định",
    summary:
      "Độ bão hòa oxy mô (StO₂) và tưới máu mô (tHb, ΔHbO₂, ΔHb) duy trì tốt quanh mức nền cá nhân, chưa ghi nhận nguy cơ thiếu máu.",
  };
}

function generateInitialSeries(): HemodynamicPoint[] {
  const now = Date.now();
  const points: HemodynamicPoint[] = [];
  for (let i = 9; i >= 0; i--) {
    const t = new Date(now - i * 2000);
    const wave = Math.sin(i * 0.6);
    const stO2 = Number((73.2 + wave * 1.6 + (Math.random() - 0.5) * 0.8).toFixed(1));
    const tHb = Number((12.4 + Math.cos(i * 0.5) * 0.35 + (Math.random() - 0.5) * 0.15).toFixed(2));
    const deltaHbO2 = Number((1.15 + wave * 0.45 + (Math.random() - 0.5) * 0.2).toFixed(2));
    const deltaHb = Number((-0.42 - wave * 0.25 + (Math.random() - 0.5) * 0.15).toFixed(2));
    points.push({
      time: formatClock(t),
      stO2,
      tHb,
      deltaHbO2,
      deltaHb,
    });
  }
  return points;
}

function PregnancyMentalHealthPage() {
  const { user, isAuthenticated } = useSupabaseAuth();
  const isPregnantWoman =
    isAuthenticated && user?.user_metadata?.role === "Phụ nữ mang thai";

  const [series, setSeries] = useState<HemodynamicPoint[]>(() =>
    generateInitialSeries(),
  );
  const [lastMeasuredAt, setLastMeasuredAt] = useState<string>(() =>
    formatFullTimestamp(new Date()),
  );

  useEffect(() => {
    if (!isPregnantWoman) return;
    const timer = window.setInterval(() => {
      const now = new Date();
      setSeries((prev) => {
        const idx = prev.length;
        const wave = Math.sin(idx * 0.55);
        const stO2 = Number(
          Math.max(
            62,
            Math.min(85, 73.4 + wave * 1.8 + (Math.random() - 0.5) * 1.1),
          ).toFixed(1),
        );
        const tHb = Number(
          Math.max(
            10.5,
            Math.min(14.5, 12.45 + Math.cos(idx * 0.45) * 0.35 + (Math.random() - 0.5) * 0.2),
          ).toFixed(2),
        );
        const deltaHbO2 = Number(
          (1.2 + wave * 0.5 + (Math.random() - 0.5) * 0.22).toFixed(2),
        );
        const deltaHb = Number(
          (-0.45 - wave * 0.28 + (Math.random() - 0.5) * 0.16).toFixed(2),
        );
        const next: HemodynamicPoint = {
          time: formatClock(now),
          stO2,
          tHb,
          deltaHbO2,
          deltaHb,
        };
        return [...prev.slice(-9), next];
      });
      setLastMeasuredAt(formatFullTimestamp(now));
    }, 2000);

    return () => window.clearInterval(timer);
  }, [isPregnantWoman]);

  if (!isPregnantWoman) {
    return (
      <div className="min-h-screen bg-background px-4 py-12 md:px-8">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <HeartPulse className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-card-foreground">
            Chuyên mục dành riêng cho Phụ nữ mang thai
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tính năng "Giám sát tâm lý thai kì" chỉ hiển thị và khả dụng đối với tài khoản được xác định là Phụ nữ mang thai.
          </p>
          <div className="mt-6">
            <Link
              to="/account"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Đi tới Tài khoản
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const latest = series[series.length - 1] || {
    time: formatClock(new Date()),
    stO2: 73.5,
    tHb: 12.45,
    deltaHbO2: 1.25,
    deltaHb: -0.45,
  };

  const diffFromBaseline = Number(
    (latest.stO2 - PERSONAL_BASELINE_STO2).toFixed(1),
  );
  const isUp = diffFromBaseline >= 0;
  const statusInfo = classifyStatus(latest.stO2, latest.tHb);

  return (
    <div className="min-h-screen bg-background px-4 py-8 md:px-8 md:py-12 animate-page-in">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Giám sát Tâm lý Thai kì
            </h1>
            <p className="text-sm text-muted-foreground">
              Theo dõi độ bão hòa oxy mô (StO₂), nồng độ Hemoglobin toàn phần (tHb), biến thiên ΔHbO₂, ΔHb và cảnh báo sớm
            </p>
          </div>
        </header>

        {/* Bố cục 3 cột chính theo yêu cầu */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* CỘT 1: Độ bão hòa oxy mô (StO2, %) */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 animate-card-hover">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-card-foreground">
                      Độ bão hòa oxy mô (StO₂, %)
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Chỉ số phần trăm chính &amp; so sánh mức nền cá nhân
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-background p-5 text-center">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Chỉ số StO₂ hiện tại
                </p>
                <div className="mt-2 flex items-baseline justify-center gap-1">
                  <span className="font-mono text-5xl font-bold tracking-tight text-card-foreground">
                    {latest.stO2.toFixed(1)}
                  </span>
                  <span className="font-mono text-2xl font-semibold text-muted-foreground">
                    %
                  </span>
                </div>

                {/* Thanh tiến trình StO2 */}
                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-safe transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, latest.stO2))}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-[11px] text-muted-foreground">
                  <span>0%</span>
                  <span>Mức nền: {PERSONAL_BASELINE_STO2.toFixed(1)}%</span>
                  <span>100%</span>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-border bg-background p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Mức nền cá nhân (Baseline):
                  </span>
                  <span className="font-mono font-semibold text-card-foreground">
                    {PERSONAL_BASELINE_STO2.toFixed(1)}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Xu hướng so với mức nền:
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono font-bold ${
                      isUp ? "text-safe" : "text-warning"
                    }`}
                  >
                    {isUp ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5" />
                    )}
                    {isUp ? `+${diffFromBaseline.toFixed(1)}%` : `${diffFromBaseline.toFixed(1)}%`}{" "}
                    ({isUp ? "Tăng" : "Giảm"})
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Chỉ số StO₂ phản ánh cân bằng cung – cầu oxy tại mô ngoại vi của người dùng theo thời gian thực.
            </p>
          </div>

          {/* CỘT 2: Nồng độ Hemoglobin toàn phần (tHb) & biến thiên (ΔHbO2, ΔHb) */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 animate-card-hover">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                  <Droplets className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-card-foreground">
                    Nồng độ Hemoglobin toàn phần (tHb) &amp; biến thiên (ΔHbO₂, ΔHb)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Theo dõi tưới máu mô và nguy cơ thiếu máu theo chuỗi thời gian
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="min-w-0 rounded-xl border border-border bg-background p-2.5 text-center">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    tHb
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-card-foreground">
                    {latest.tHb.toFixed(2)}
                  </p>
                  <p className="text-[9px] text-muted-foreground">g/dL</p>
                </div>

                <div className="min-w-0 rounded-xl border border-border bg-background p-2.5 text-center">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    ΔHbO₂
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-safe">
                    {latest.deltaHbO2 >= 0
                      ? `+${latest.deltaHbO2.toFixed(2)}`
                      : latest.deltaHbO2.toFixed(2)}
                  </p>
                  <p className="text-[9px] text-muted-foreground">µmol/L</p>
                </div>

                <div className="min-w-0 rounded-xl border border-border bg-background p-2.5 text-center">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    ΔHb
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-warning">
                    {latest.deltaHb >= 0
                      ? `+${latest.deltaHb.toFixed(2)}`
                      : latest.deltaHb.toFixed(2)}
                  </p>
                  <p className="text-[9px] text-muted-foreground">µmol/L</p>
                </div>
              </div>

              {/* Bảng/Chuỗi thời gian biến thiên */}
              <div className="rounded-xl border border-border bg-background p-3">
                <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                  <span>Chuỗi thời gian gần nhất</span>
                  <span>tHb / ΔHbO₂ / ΔHb</span>
                </div>
                <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1 font-mono text-xs">
                  {series
                    .slice()
                    .reverse()
                    .map((pt, idx) => (
                      <div
                        key={`${pt.time}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-1 rounded-lg border border-border/60 bg-card px-2.5 py-1.5"
                      >
                        <span className="text-muted-foreground">{pt.time}</span>
                        <div className="flex items-center gap-2.5">
                          <span className="font-semibold text-card-foreground">
                            {pt.tHb.toFixed(2)}
                          </span>
                          <span className="text-safe">
                            {pt.deltaHbO2 >= 0
                              ? `+${pt.deltaHbO2.toFixed(2)}`
                              : pt.deltaHbO2.toFixed(2)}
                          </span>
                          <span className="text-warning">
                            {pt.deltaHb >= 0
                              ? `+${pt.deltaHb.toFixed(2)}`
                              : pt.deltaHb.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Biến thiên ΔHbO₂ (oxyhemoglobin) và ΔHb (deoxyhemoglobin) giúp đánh giá lưu lượng tưới máu mô và phát hiện sớm nguy cơ thiếu máu.
            </p>
          </div>

          {/* CỘT 3: Trạng thái & cảnh báo sớm */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 animate-card-hover">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-card-foreground">
                    Trạng thái &amp; cảnh báo sớm
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Phân loại trực quan &amp; mốc thời gian đo gần nhất
                  </p>
                </div>
              </div>

              {/* Nhãn phân loại trực quan hiện tại */}
              <div className="rounded-2xl border border-border bg-background p-5">
                <p className="text-xs font-medium text-muted-foreground">
                  Phân loại hiện tại
                </p>
                <div className="mt-2.5 flex items-center gap-2.5">
                  {statusInfo.level === "stable" && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-safe/15 px-3.5 py-1.5 text-sm font-bold text-safe">
                      <span className="h-2.5 w-2.5 rounded-full bg-safe animate-pulse-dot" />
                      {statusInfo.label}
                    </span>
                  )}
                  {statusInfo.level === "watch" && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-warning/15 px-3.5 py-1.5 text-sm font-bold text-warning">
                      <span className="h-2.5 w-2.5 rounded-full bg-warning animate-pulse-dot" />
                      {statusInfo.label}
                    </span>
                  )}
                  {statusInfo.level === "check" && (
                    <span className="inline-flex items-center gap-2 rounded-full bg-danger/15 px-3.5 py-1.5 text-sm font-bold text-danger">
                      <span className="h-2.5 w-2.5 rounded-full bg-danger animate-pulse-dot" />
                      {statusInfo.label}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-card-foreground">
                  {statusInfo.summary}
                </p>

                <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span>Mốc đo gần nhất:</span>
                  <span className="font-mono font-semibold text-card-foreground">
                    {lastMeasuredAt}
                  </span>
                </div>
              </div>

              {/* Hệ thống nhãn phân loại tham chiếu */}
              <div className="space-y-2 rounded-xl border border-border bg-background p-4 text-xs">
                <p className="font-semibold text-card-foreground">
                  Thang phân loại cảnh báo sớm:
                </p>
                <div className="flex items-center justify-between py-1">
                  <span className="inline-flex items-center gap-2 font-medium text-safe">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Ổn định
                  </span>
                  <span className="font-mono text-muted-foreground">
                    StO₂ ≥ 70% &amp; tHb ≥ 11.8
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="inline-flex items-center gap-2 font-medium text-warning">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Cần theo dõi xu hướng
                  </span>
                  <span className="font-mono text-muted-foreground">
                    StO₂ 65–69% | tHb 11.0–11.7
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="inline-flex items-center gap-2 font-medium text-danger">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Khuyến nghị kiểm tra
                  </span>
                  <span className="font-mono text-muted-foreground">
                    StO₂ &lt; 65% | tHb &lt; 11.0
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Tự động phân tích dữ liệu StO₂, tHb và biến thiên Hemoglobin để đưa ra cảnh báo sớm theo thời gian thực.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
