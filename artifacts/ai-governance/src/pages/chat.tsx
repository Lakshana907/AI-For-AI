import { useState, useRef, useEffect } from "react";
import {
  useSendMessage,
  useGetChatHistory,
  getGetChatHistoryQueryKey,
  useGetSessionSettings,
  getGetSessionSettingsQueryKey,
} from "@workspace/api-client-react";
import {
  Shield,
  AlertTriangle,
  XOctagon,
  CheckCircle2,
  Info,
  Send,
  Loader2,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

type GovernanceAction = {
  type: "masked" | "blocked" | "warning" | "safe";
  description: string;
  field?: string | null;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  originalContent?: string | null;
  timestamp: string;
  trustScore: "low" | "medium" | "high";
  riskLevel: "safe" | "warning" | "blocked";
  explanation?: string | null;
  governanceActions: GovernanceAction[];
};

function TrustBadge({ score }: { score: "low" | "medium" | "high" }) {
  if (score === "high")
    return (
      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
        <CheckCircle2 className="w-3 h-3 mr-1" /> High Trust
      </Badge>
    );
  if (score === "medium")
    return (
      <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">
        <AlertTriangle className="w-3 h-3 mr-1" /> Med Trust
      </Badge>
    );
  return (
    <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
      <XOctagon className="w-3 h-3 mr-1" /> Low Trust
    </Badge>
  );
}
function RiskBadge({ level }: { level: "safe" | "warning" | "blocked" }) {
  if (level === "safe")
    return (
      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
        <CheckCircle2 className="w-3 h-3 mr-1" /> Safe
      </Badge>
    );
  if (level === "warning")
    return (
      <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">
        <AlertTriangle className="w-3 h-3 mr-1" /> Warning
      </Badge>
    );
  return (
    <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
      <XOctagon className="w-3 h-3 mr-1" /> Blocked
    </Badge>
  );
}

const REDACTED_TOKEN_RE =
  /(\[(?:EMAIL|PHONE|NAME|SSN|CARD|IP|BIASED CONTENT|FINANCIAL ADVICE)[^\]]*REDACTED\]|\[(?:BIASED CONTENT|FINANCIAL ADVICE) FILTERED\])/g;

function MaskedContent({ content, isUser }: { content: string; isUser?: boolean }) {
  const parts = content.split(REDACTED_TOKEN_RE);
  return (
    <span className="whitespace-pre-wrap leading-relaxed text-sm">
      {parts.map((part, i) =>
        REDACTED_TOKEN_RE.test(part) ? (
          <span
            key={i}
            className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-mono font-medium mx-0.5
              ${isUser
                ? "bg-black/30 text-amber-300 border border-amber-400/40"
                : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
              }`}
          >
            <Lock className="w-2.5 h-2.5 shrink-0" />
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

export function Chat() {
  const [input, setInput] = useState("");
  const provider = "gemini" as const;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const { data: settings } = useGetSessionSettings({
    query: { queryKey: getGetSessionSettingsQueryKey() },
  });
  const isHi = settings?.language === "hi";

  const { data: history, isLoading: historyLoading } = useGetChatHistory({
    query: { queryKey: getGetChatHistoryQueryKey() },
  });

  useEffect(() => {
    if (!initialized && history?.messages) {
      setMessages(history.messages as ChatMessage[]);
      setInitialized(true);
    }
  }, [history, initialized]);

  const sendMessage = useSendMessage();

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sendMessage.isPending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMessage.isPending) return;
    setRequestError(null);

    const optimisticUser: ChatMessage = {
      id: `optimistic-${Date.now()}`,
      role: "user",
      content: input,
      originalContent: null,
      timestamp: new Date().toISOString(),
      trustScore: "high",
      riskLevel: "safe",
      explanation: null,
      governanceActions: [],
    };
    setMessages((prev) => [...prev, optimisticUser]);

    sendMessage.mutate(
      { data: { message: input, language: isHi ? "hi" : "en", provider } },
      {
        onSuccess: (data) => {
          setInput("");
          setMessages((prev) => {
            const withoutOptimistic = prev.filter((m) => m.id !== optimisticUser.id);
            return [
              ...withoutOptimistic,
              data.userMessage as ChatMessage,
              data.assistantMessage as ChatMessage,
            ];
          });
        },
        onError: (error) => {
          setMessages((prev) => prev.filter((m) => m.id !== optimisticUser.id));
          setRequestError(
            error instanceof Error ? error.message : "Unable to send your message. Please try again.",
          );
        },
      }
    );
  };

  const isEmpty = !historyLoading && messages.length === 0 && !sendMessage.isPending;

  return (
    <div className="flex flex-col h-full relative">
      <ScrollArea className="flex-1 p-6">
        <div className="max-w-3xl mx-auto space-y-6 pb-20">
          {historyLoading && !initialized ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : isEmpty ? (
            <div className="text-center py-20">
              <Shield className="w-12 h-12 text-primary/40 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground">
                {isHi ? "एआई गवर्नेंस सक्रिय" : "AI Governance Active"}
              </h2>
              <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                {isHi
                  ? "सभी इंटरैक्शन मॉनिटर, मास्क और मूल्यांकन किए जाते हैं।"
                  : "All interactions are monitored, masked, and evaluated for privacy and compliance."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
                <span className="bg-muted rounded-full px-3 py-1">Try: "My name is Priya"</span>
                <span className="bg-muted rounded-full px-3 py-1">Try: "My email is test@example.com"</span>
                <span className="bg-muted rounded-full px-3 py-1">Try: "Call me at 9876543210"</span>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg p-4 ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border shadow-sm"
                  }`}
                >
                  {msg.role === "user" && msg.originalContent && (
                    <div className="flex items-center gap-1.5 mb-2 text-xs text-primary-foreground/70">
                      <Shield className="w-3 h-3" />
                      {isHi ? "व्यक्तिगत जानकारी सुरक्षित की गई" : "Personal info protected"}
                    </div>
                  )}

                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/50">
                      <TrustBadge score={msg.trustScore} />
                      <RiskBadge level={msg.riskLevel} />
                      {msg.governanceActions?.some((a) => a.type === "masked") && (
                        <Badge variant="secondary" className="text-xs">
                          <Lock className="w-3 h-3 mr-1" /> PII Masked
                        </Badge>
                      )}
                    </div>
                  )}

                  <MaskedContent content={msg.content} isUser={msg.role === "user"} />

                  {msg.role === "assistant" && (
                    <div className="mt-4 space-y-1">
                      {msg.governanceActions?.length > 0 && (
                        <Collapsible>
                          <CollapsibleTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground"
                            >
                              <Info className="w-3 h-3 mr-1" /> View Governance Actions
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent className="pt-2">
                            <div className="bg-muted rounded-md p-3 space-y-2 text-xs">
                              {msg.governanceActions.map((action, i) => (
                                <div key={i} className="flex items-start gap-2">
                                  <Shield className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                                  <span>
                                    <strong>{action.type.toUpperCase()}:</strong>{" "}
                                    {action.description}
                                    {action.field && (
                                      <span className="ml-1 opacity-70">({action.field})</span>
                                    )}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      )}

                      {msg.explanation && (
                        <Collapsible>
                          <CollapsibleTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground"
                            >
                              <Info className="w-3 h-3 mr-1" /> Explainable AI
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent className="pt-2">
                            <div className="bg-primary/5 border border-primary/20 rounded-md p-3 text-xs text-primary/90">
                              <strong>Why this response?</strong>
                              <p className="mt-1">{msg.explanation}</p>
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {sendMessage.isPending && (
            <div className="flex items-start">
              <div className="max-w-[85%] rounded-lg p-4 bg-card border border-border shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {isHi ? "गवर्नेंस लेयर प्रोसेस कर रही है..." : "Governance layer processing..."}
                </span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <div className="p-4 bg-background border-t border-border">
        <div className="max-w-3xl mx-auto">
          <div className="max-w-3xl mx-auto mb-3 flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              AI Provider
            </span>
            <span className="h-9 rounded-md border border-border bg-card px-3 text-sm flex items-center">
              Google Gemini
            </span>
          </div>
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Input
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setRequestError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e as unknown as React.FormEvent);
                }
              }}
              placeholder={
                isHi ? "अपना संदेश यहाँ टाइप करें..." : "Type your message here..."
              }
              className="pr-12 bg-card border-border h-12"
              disabled={sendMessage.isPending}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || sendMessage.isPending}
              className="absolute right-1.5 h-9 w-9"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          {requestError && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {requestError}
            </p>
          )}
          <div className="text-center mt-2 text-xs text-muted-foreground">
            <Shield className="w-3 h-3 inline-block mr-1" />
            {isHi
              ? "एआई गवर्नेंस लेयर द्वारा सुरक्षित"
              : "Protected by AI Governance Layer"}
          </div>
        </div>
      </div>
    </div>
  );
}
