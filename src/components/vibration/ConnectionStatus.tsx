import { Wifi, WifiOff, Plug } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConnectionStatusProps {
  isConnected: boolean;
  className?: string;
}

export function ConnectionStatus({ isConnected, className }: ConnectionStatusProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-border bg-card p-4",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full",
          isConnected ? "bg-safe/10 text-safe" : "bg-muted text-muted-foreground",
        )}
      >
        {isConnected ? <Wifi className="h-5 w-5" /> : <WifiOff className="h-5 w-5" />}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-card-foreground">
          {isConnected ? "Đã kết nối thiết bị ngoài" : "Đang dùng dữ liệu mô phỏng"}
        </p>
        <p className="text-xs text-muted-foreground">
          {isConnected
            ? "Đang truyền dữ liệu độ rung trực tiếp từ cảm biến"
            : "Chế độ thử nghiệm — thay thế bằng API hoặc kết nối thiết bị của bạn"}
        </p>
      </div>
      <Plug className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
    </div>
  );
}
