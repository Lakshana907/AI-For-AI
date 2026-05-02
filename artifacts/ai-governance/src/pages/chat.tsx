import { useState, useRef, useEffect } from "react";
import { useSendMessage, useGetChatHistory, getGetChatHistoryQueryKey, useGetSessionSettings, getGetSessionSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Shield, AlertTriangle, XOctagon, CheckCircle2, Info, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

function TrustBadge({ score }: { score: "low" | "medium" | "high" }) {
  if (score === "high") return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20"><CheckCircle2 className="w-3 h-3 mr-1" /> High Trust</Badge>;
  if (score === "medium") return <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20"><AlertTriangle className="w-3 h-3 mr-1" /> Med Trust</Badge>;
  return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20"><XOctagon className="w-3 h-3 mr-1" /> Low Trust</Badge>;
}

function RiskBadge({ level }: { level: "safe" | "warning" | "blocked" }) {
  if (level === "safe") return <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20"><CheckCircle2 className="w-3 h-3 mr-1" /> Safe</Badge>;
  if (level === "warning") return <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20"><AlertTriangle className="w-3 h-3 mr-1" /> Warning</Badge>;
  return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20"><XOctagon className="w-3 h-3 mr-1" /> Blocked</Badge>;
}


export function Chat() {
  const [input, setInput] = useState("");
  const queryClient = useQueryClient();
  
  const { data: settings } = useGetSessionSettings({ query: { queryKey: getGetSessionSettingsQueryKey() }});
  const isHi = settings?.language === "hi";

  const { data: history, isLoading: historyLoading } = useGetChatHistory({
    query: { queryKey: getGetChatHistoryQueryKey() }
  });

  const sendMessage = useSendMessage();
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history?.messages, sendMessage.isPending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sendMessage.isPending) return;

    sendMessage.mutate({ data: { message: input, language: isHi ? "hi" : "en" } }, {
      onSuccess: () => {
        setInput("");
        queryClient.invalidateQueries({ queryKey: getGetChatHistoryQueryKey() });
      }
    });
  };

  return (
    <div className="flex flex-col h-full relative">
      <ScrollArea className="flex-1 p-6">
        <div className="max-w-3xl mx-auto space-y-6 pb-20">
          {historyLoading ? (
            <div className="flex justify-center items-center h-32">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : history?.messages?.length === 0 ? (
            <div className="text-center py-20">
              <Shield className="w-12 h-12 text-primary/40 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground">AI Governance Active</h2>
              <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                All interactions are monitored, masked, and evaluated for privacy and compliance.
              </p>
            </div>
          ) : (
            history?.messages?.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <div className={`max-w-[85%] rounded-lg p-4 ${
                  msg.role === "user" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-card border border-border shadow-sm"
                }`}>
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border/50">
                      <TrustBadge score={msg.trustScore} />
                      <RiskBadge level={msg.riskLevel} />
                      {msg.governanceActions?.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          <Shield className="w-3 h-3 mr-1" /> Governance Applied
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  <div className="whitespace-pre-wrap leading-relaxed text-sm">
                    {msg.content}
                  </div>
                  
                  {msg.role === "assistant" && (
                    <div className="mt-4 space-y-2">
                      {msg.governanceActions?.length > 0 && (
                        <Collapsible>
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground">
                              <Info className="w-3 h-3 mr-1" /> View Governance Actions
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent className="pt-2">
                            <div className="bg-muted rounded-md p-3 space-y-2 text-xs">
                              {msg.governanceActions.map((action, i) => (
                                <div key={i} className="flex items-start gap-2">
                                  <Shield className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                                  <span>
                                    <strong>{action.type.toUpperCase()}:</strong> {action.description}
                                    {action.field && <span className="ml-1 opacity-70">({action.field})</span>}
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
                            <Button variant="ghost" size="sm" className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground">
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
              <div className="max-w-[85%] rounded-lg p-4 bg-card border border-border shadow-sm">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <div className="p-4 bg-background border-t border-border">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isHi ? "अपना संदेश यहाँ टाइप करें..." : "Type your message here..."}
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
          <div className="text-center mt-2 text-xs text-muted-foreground">
            <Shield className="w-3 h-3 inline-block mr-1" />
            {isHi ? "एआई गवर्नेंस लेयर द्वारा सुरक्षित" : "Protected by AI Governance Layer"}
          </div>
        </div>
      </div>
    </div>
  );
}
