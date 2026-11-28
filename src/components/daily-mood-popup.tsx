import { BatteryLow, Heart, Smile, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { useSupabaseAuth } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const MOOD_STORAGE_PREFIX = "hhm_daily_mood_";

export type MoodKey = "vui-ve" | "met-moi" | "nhay-cam" | "hao-huc";

export interface DailyMoodEntry {
  date: string;
  moodKey: MoodKey;
  moodLabel: string;
  updatedAt: string;
}

export const MOOD_OPTIONS = [
  {
    key: "vui-ve" as const,
    label: "Vui vẻ",
    emoji: "😊",
    icon: Smile,
    desc: "Tinh thần thoải mái, tràn đầy năng lượng",
    badgeClass: "bg-safe/15 text-safe border-safe/40",
    activeClass: "border-safe bg-safe/10 ring-2 ring-safe/30",
  },
  {
    key: "met-moi" as const,
    label: "Mệt mỏi",
    emoji: "😴",
    icon: BatteryLow,
    desc: "Cơ thể hơi uể oải, cần nghỉ ngơi thêm",
    badgeClass: "bg-warning/15 text-warning border-warning/40",
    activeClass: "border-warning bg-warning/10 ring-2 ring-warning/30",
  },
  {
    key: "nhay-cam" as const,
    label: "Nhạy cảm",
    emoji: "🥺",
    icon: Heart,
    desc: "Dễ xúc động, cần sự quan tâm nhẹ nhàng",
    badgeClass: "bg-danger/15 text-danger border-danger/40",
    activeClass: "border-danger bg-danger/10 ring-2 ring-danger/30",
  },
  {
    key: "hao-huc" as const,
    label: "Háo hức",
    emoji: "🤩",
    icon: Sparkles,
    desc: "Mong chờ, phấn chấn và nhiều hứng khởi",
    badgeClass: "bg-primary/15 text-primary border-primary/40",
    activeClass: "border-primary bg-primary/10 ring-2 ring-primary/30",
  },
] as const;

export function getTodayDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getUserStorageKey(userIdOrEmail: string): string {
  return `${MOOD_STORAGE_PREFIX}${userIdOrEmail.trim().toLowerCase()}`;
}

export function getTodayMoodEntry(userKey: string): DailyMoodEntry | null {
  if (typeof window === "undefined" || !userKey) return null;
  try {
    const raw = window.localStorage.getItem(getUserStorageKey(userKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DailyMoodEntry>;
    if (
      parsed &&
      parsed.date === getTodayDateKey() &&
      parsed.moodKey &&
      parsed.moodLabel
    ) {
      return parsed as DailyMoodEntry;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveTodayMoodEntry(
  userKey: string,
  moodKey: MoodKey,
): DailyMoodEntry {
  const opt =
    MOOD_OPTIONS.find((o) => o.key === moodKey) || MOOD_OPTIONS[0];
  const entry: DailyMoodEntry = {
    date: getTodayDateKey(),
    moodKey: opt.key,
    moodLabel: opt.label,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined" && userKey) {
    window.localStorage.setItem(
      getUserStorageKey(userKey),
      JSON.stringify(entry),
    );
  }
  return entry;
}

export function DailyMoodPopup() {
  const { user, isAuthenticated } = useSupabaseAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<MoodKey | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const userKey = user?.email || user?.id || "";

  useEffect(() => {
    if (!isAuthenticated || !userKey) {
      setIsOpen(false);
      setSelectedMood(null);
      setSubmitted(false);
      return;
    }

    const existingToday = getTodayMoodEntry(userKey);
    if (!existingToday) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [isAuthenticated, userKey]);

  if (!isAuthenticated || !user || !isOpen) {
    return null;
  }

  const chosenOption = MOOD_OPTIONS.find((o) => o.key === selectedMood);

  const handleConfirm = () => {
    if (!selectedMood || !userKey) return;
    saveTodayMoodEntry(userKey, selectedMood);
    setSubmitted(true);
    window.setTimeout(() => {
      setIsOpen(false);
      setSubmitted(false);
      setSelectedMood(null);
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-xs animate-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-mood-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl animate-modal-card">
        {submitted ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-safe/15 text-2xl">
              {chosenOption?.emoji || "✨"}
            </div>
            <h3 className="mt-3 text-lg font-bold text-card-foreground">
              Cảm ơn bạn đã chia sẻ!
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Hệ thống đã ghi nhận cảm xúc hôm nay của bạn:{" "}
              <span className="font-semibold text-card-foreground">
                {chosenOption?.label}
              </span>
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Smile className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="daily-mood-title"
                  className="text-xl font-bold tracking-tight text-card-foreground"
                >
                  Bạn hôm nay như thế nào?
                </h2>
                <p className="text-xs text-muted-foreground">
                  Hãy chọn trạng thái cảm xúc phù hợp nhất với bạn lúc này
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {MOOD_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = selectedMood === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSelectedMood(opt.key)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all",
                      isSelected
                        ? opt.activeClass
                        : "border-border bg-background hover:border-ring hover:bg-accent/50",
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-xl",
                        opt.badgeClass,
                      )}
                    >
                      <span role="img" aria-label={opt.label}>
                        {opt.emoji}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-card-foreground">
                          {opt.label}
                        </span>
                        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                        {opt.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                className="w-full"
                disabled={!selectedMood}
                onClick={handleConfirm}
              >
                Xác nhận
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
