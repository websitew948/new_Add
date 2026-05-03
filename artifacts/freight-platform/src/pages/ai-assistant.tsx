import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useAiChat, useGetAiChatHistory } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Bot, User, Sparkles } from "lucide-react";

const SUGGESTIONS = [
  "How many active loads are in transit?",
  "Show me all drivers with HazMat certification",
  "What vehicles need maintenance?",
  "Navigate me to live tracking",
];

export default function AiAssistant() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const [message, setMessage] = useState("");
  const [localMessages, setLocalMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: history, isLoading: historyLoading } = useGetAiChatHistory({ limit: 50 });

  const chatMutation = useAiChat({
    mutation: {
      onSuccess: (data: any) => {
        const reply = data?.response || data?.message || "I processed your request.";
        setLocalMessages(prev => [...prev, { role: "assistant", content: reply }]);
        qc.invalidateQueries({ queryKey: ["/api/ai/history"] });
        if (data?.action === "navigate" && data?.actionData?.route) {
          setTimeout(() => setLocation(data.actionData.route), 500);
        }
      },
      onError: () => {
        setLocalMessages(prev => [...prev, { role: "assistant", content: "I'm sorry, I encountered an error. Please try again." }]);
      },
    },
  });

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [localMessages]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    setLocalMessages(prev => [...prev, { role: "user", content: text }]);
    setMessage("");
    chatMutation.mutate({ data: { message: text } });
  };

  const historyList = Array.isArray(history) ? history : [];
  const allMessages = [
    ...historyList.map((h: any) => ({ role: h.role as "user" | "assistant", content: h.content || h.message })),
    ...localMessages,
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-9rem)]">
      <div className="mb-3">
        <h1 className="text-base font-bold text-foreground flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-400" />
          AI Assistant
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">Ask questions about your fleet, loads, or navigate the app</p>
      </div>

      <div className="rounded-xl border border-border bg-card flex flex-1 flex-col overflow-hidden">
        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {historyLoading ? (
            <div className="space-y-3">
              {[1,2].map(i => <Skeleton key={i} className="h-12 w-3/4 bg-white/5" />)}
            </div>
          ) : allMessages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/15 mb-3">
                <Bot className="h-6 w-6 text-blue-400" />
              </div>
              <p className="text-sm font-semibold text-foreground mb-1">FreightLink AI Assistant</p>
              <p className="text-xs text-muted-foreground mb-6 max-w-xs">
                Ask me about your loads, drivers, vehicles, or fleet status. I can also navigate you around the app.
              </p>
              <div className="flex flex-col gap-2 w-full max-w-xs">
                <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-semibold">Try asking:</p>
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => sendMessage(s)}
                    className="text-left rounded-xl border border-border bg-white/3 px-3 py-2 text-xs text-foreground/70 hover:border-blue-500/30 hover:bg-blue-500/8 transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            allMessages.map((msg, i) => (
              <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ${msg.role === "user" ? "bg-blue-500" : "bg-white/10"}`}>
                  {msg.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5 text-foreground/70" />}
                </div>
                <div className={`max-w-[75%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  msg.role === "user"
                    ? "bg-blue-500 text-white"
                    : "bg-white/6 border border-border text-foreground/80"
                }`}>
                  {msg.content}
                </div>
              </div>
            ))
          )}
          {chatMutation.isPending && (
            <div className="flex gap-2.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10">
                <Bot className="h-3.5 w-3.5 text-foreground/70" />
              </div>
              <div className="rounded-xl border border-border bg-white/6 px-3 py-2">
                <div className="flex gap-1 items-center h-4">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-border p-3">
          <form onSubmit={e => { e.preventDefault(); sendMessage(message); }} className="flex gap-2">
            <Input
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Ask about your fleet, loads, drivers…"
              className="h-8 text-xs flex-1"
              disabled={chatMutation.isPending}
            />
            <Button type="submit" size="sm" className="bg-blue-500 hover:bg-blue-600 text-white h-8 px-3 shadow-md shadow-blue-500/20"
              disabled={chatMutation.isPending || !message.trim()}>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
