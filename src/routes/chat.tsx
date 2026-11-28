import { createFileRoute } from "@tanstack/react-router";
import { MessagesSquare, Send, Stethoscope } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Tư vấn Bác sĩ — Giám sát Độ rung Cơ thể" },
      {
        name: "description",
        content:
          "Nhắn tin cho bác sĩ về các chỉ số tiếp xúc độ rung và nhận hướng dẫn xử lý tiếp theo.",
      },
      { property: "og:title", content: "Tư vấn Bác sĩ — Giám sát Độ rung Cơ thể" },
      {
        property: "og:description",
        content:
          "Nhắn tin cho bác sĩ về các chỉ số tiếp xúc độ rung và nhận hướng dẫn xử lý tiếp theo.",
      },
    ],
  }),
  component: ChatPage,
});

interface ChatMessage {
  id: number;
  from: "user" | "doctor";
  text: string;
  time: string;
}

const REPLIES = [
  "Cảm ơn bạn đã liên hệ. Bạn có thể chia sẻ chỉ số độ rung đỉnh (Peak) gần nhất không?",
  "Hãy cố gắng giữ mức tiếp xúc dưới 4.0 m/s² khi có thể. Hôm nay bạn đã sử dụng thiết bị trong bao lâu?",
  "Dựa trên chỉ số của bạn, tôi khuyên nên nghỉ giải lao 10 phút sau mỗi giờ làm việc liên tục.",
  "Nếu tình trạng tê hoặc châm chích vẫn tiếp diễn, vui lòng đặt lịch khám trực tiếp.",
];

function now(): string {
  return new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      from: "doctor",
      text: "Xin chào! Tôi là BS. Trần Minh, chuyên gia sức khỏe nghề nghiệp. Tôi có thể giúp gì cho bạn hôm nay?",
      time: now(),
    },
  ]);
  const [draft, setDraft] = useState("");
  const idRef = useRef(2);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const userMsg: ChatMessage = { id: idRef.current++, from: "user", text, time: now() };
    setMessages((prev) => [...prev, userMsg]);
    setDraft("");

    window.setTimeout(() => {
      const reply: ChatMessage = {
        id: idRef.current++,
        from: "doctor",
        text: REPLIES[Math.floor(Math.random() * REPLIES.length)],
        time: now(),
      };
      setMessages((prev) => [...prev, reply]);
    }, 900);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-4 py-8 md:px-8 animate-page-in">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col space-y-6">
        <header className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <MessagesSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Tư vấn Bác sĩ
            </h1>
            <p className="text-sm text-muted-foreground">
              Hỗ trợ sức khỏe nghề nghiệp về tiếp xúc rung động
            </p>
          </div>
        </header>

        <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-3 border-b border-border px-5 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-safe text-safe-foreground">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-card-foreground">BS. Trần Minh</p>
              <p className="text-xs text-safe">Trực tuyến — thường phản hồi trong 1 phút</p>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4 min-h-[320px] max-h-[55vh]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={m.from === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  className={
                    m.from === "user"
                      ? "max-w-[75%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-primary-foreground"
                      : "max-w-[75%] rounded-2xl rounded-bl-sm bg-muted px-4 py-2 text-card-foreground"
                  }
                >
                  <p className="text-sm">{m.text}</p>
                  <p className="mt-1 text-right text-[10px] opacity-70">{m.time}</p>
                </div>
              </div>
            ))}
          </div>

          <form
            className="flex items-center gap-2 border-t border-border p-4"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nhập tin nhắn của bạn..."
              aria-label="Tin nhắn"
            />
            <Button type="submit" size="icon" aria-label="Gửi tin nhắn" disabled={!draft.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
