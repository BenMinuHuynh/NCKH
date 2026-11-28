import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export const MAX_VALUE = 10;
export const WARNING_THRESHOLD = 4;
export const DANGER_THRESHOLD = 7;
export const MAX_HISTORY_POINTS = 60;

export type VibrationStatus = "normal" | "elevated" | "high";

export interface VibrationPoint {
  time: string;
  value: number;
}

export interface MultiVibrationPoint {
  time: string;
  [limbKey: string]: string | number;
}

export interface LimbStats {
  current: number;
  peak: number;
  average: number;
  status: VibrationStatus;
}

export interface MultiVibrationData<K extends string> {
  history: MultiVibrationPoint[];
  stats: Record<K, LimbStats>;
  isRunning: boolean;
  toggle: () => void;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

export function getStatus(value: number): VibrationStatus {
  if (value >= DANGER_THRESHOLD) return "high";
  if (value >= WARNING_THRESHOLD) return "elevated";
  return "normal";
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString("vi-VN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function generateVibrationValue(): number {
  const base = 1.2;
  const noise = (Math.random() - 0.5) * 1.5;
  const spike = Math.random() > 0.95 ? Math.random() * 4 : 0;
  return Math.max(0, Math.min(MAX_VALUE, base + noise + spike));
}

export function useMultiVibrationData<K extends string>(
  keys: readonly K[],
): MultiVibrationData<K> {
  const [isRunning, setIsRunning] = useState(true);
  const [history, setHistory] = useState<MultiVibrationPoint[]>([]);
  const historyRef = useRef<MultiVibrationPoint[]>([]);
  const keysRef = useRef(keys);
  keysRef.current = keys;

  const start = useCallback(() => setIsRunning(true), []);
  const stop = useCallback(() => setIsRunning(false), []);
  const toggle = useCallback(() => setIsRunning((prev) => !prev), []);
  const reset = useCallback(() => {
    setHistory([]);
    historyRef.current = [];
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const intervalId = window.setInterval(() => {
      const point: MultiVibrationPoint = { time: formatTime(new Date()) };
      for (const k of keysRef.current) {
        point[k] = Number(generateVibrationValue().toFixed(2));
      }
      const next = [...historyRef.current, point];
      if (next.length > MAX_HISTORY_POINTS) next.shift();
      historyRef.current = next;
      setHistory(next);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const stats = useMemo(() => {
    const result = {} as Record<K, LimbStats>;
    for (const k of keys) {
      const values = history.map((p) => Number(p[k] ?? 0));
      const current = values.length ? values[values.length - 1] : 0;
      const peak = values.length ? Math.max(...values) : 0;
      const average = values.length
        ? values.reduce((s, v) => s + v, 0) / values.length
        : 0;
      result[k] = { current, peak, average, status: getStatus(current) };
    }
    return result;
  }, [history, keys]);

  return { history, stats, isRunning, toggle, start, stop, reset };
}
