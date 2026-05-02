import { useGetAnalyticsSummary, getGetAnalyticsSummaryQueryKey, useGetRiskDistribution, getGetRiskDistributionQueryKey, useGetRecentEvents, getGetRecentEventsQueryKey, useGetSessionSettings, getGetSessionSettingsQueryKey } from "@workspace/api-client-react";
import { Shield, AlertTriangle, CheckCircle2, XOctagon, Clock, Activity, Lock, MessageSquare } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { ScrollArea } from "@/components/ui/scroll-area";
type GovernanceEventType = "blocked" | "warning" | "masked" | "safe";

function EventIcon({ type }: { type: GovernanceEventType }) {
  switch (type) {
    case "blocked": return <XOctagon className="w-4 h-4 text-destructive" />;
    case "warning": return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    case "masked": return <Lock className="w-4 h-4 text-blue-400" />;
    case "safe": return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
  }
}

export function Analytics() {
  const { data: settings } = useGetSessionSettings({
    query: { queryKey: getGetSessionSettingsQueryKey() }
  });
  const isHi = settings?.language === "hi";

  const { data: summary } = useGetAnalyticsSummary({
    query: { queryKey: getGetAnalyticsSummaryQueryKey() }
  });

  const { data: riskDist } = useGetRiskDistribution({
    query: { queryKey: getGetRiskDistributionQueryKey() }
  });

  const { data: recentEvents } = useGetRecentEvents({
    query: { queryKey: getGetRecentEventsQueryKey() }
  });

  return (
    <div className="p-6 max-w-6xl mx-auto w-full space-y-6 h-full overflow-y-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-3">
          <Activity className="w-8 h-8 text-primary" />
          {isHi ? "गवर्नेंस एनालिटिक्स" : "Governance Analytics"}
        </h1>
        <p className="text-muted-foreground">
          {isHi ? "आपके एआई इंटरैक्शन की सुरक्षा और अनुपालन में वास्तविक समय की अंतर्दृष्टि।" : "Real-time insights into the safety and compliance of your AI interactions."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {isHi ? "संरक्षित इनपुट" : "Protected Inputs"}
            </CardTitle>
            <Shield className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{summary?.protectedInputs || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {isHi ? "संवेदनशील डेटा मास्क किया गया" : "Sensitive data points masked"}
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {isHi ? "अवरुद्ध प्रतिक्रियाएँ" : "Blocked Responses"}
            </CardTitle>
            <XOctagon className="w-4 h-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{summary?.riskyResponsesBlocked || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {isHi ? "नीति उल्लंघन रोके गए" : "Policy violations prevented"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {isHi ? "कुल संदेश" : "Total Messages"}
            </CardTitle>
            <MessageSquare className="w-4 h-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{summary?.totalMessages || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {isHi ? "इस सत्र में विश्लेषण किया गया" : "Analyzed in this session"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {isHi ? "सत्र की अवधि" : "Session Duration"}
            </CardTitle>
            <Clock className="w-4 h-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{summary?.sessionDurationMinutes || 0}m</div>
            <p className="text-xs text-muted-foreground mt-1">
              {isHi ? "सक्रिय सुरक्षा समय" : "Active protection time"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>{isHi ? "जोखिम वितरण" : "Risk Distribution"}</CardTitle>
            <CardDescription>{isHi ? "प्रतिक्रियाओं का टूटना" : "Breakdown of AI responses"}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {riskDist?.data && riskDist.data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDist.data}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="label"
                  >
                    {riskDist.data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-muted-foreground flex flex-col items-center">
                <PieChart className="w-12 h-12 mb-2 opacity-20" />
                {isHi ? "अभी तक कोई डेटा नहीं" : "No data yet"}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle>{isHi ? "हाल की शासन घटनाएं" : "Recent Governance Events"}</CardTitle>
            <CardDescription>{isHi ? "कार्रवाई में मध्यस्थ का लाइव फ़ीड" : "Live feed of the middleware in action"}</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {recentEvents?.events && recentEvents.events.length > 0 ? (
                  recentEvents.events.map((event) => (
                    <div key={event.id} className="flex items-start gap-4 p-3 rounded-lg bg-muted/50 border border-border/50">
                      <div className="mt-0.5 shrink-0 bg-background p-2 rounded-full border border-border">
                        <EventIcon type={event.type} />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium capitalize tracking-wide text-foreground">
                            {event.type}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            {new Date(event.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {event.description}
                        </p>
                        {event.messageSnippet && (
                          <div className="mt-2 text-xs font-mono bg-background p-2 rounded border border-border/50 text-muted-foreground overflow-hidden text-ellipsis whitespace-nowrap">
                            "{event.messageSnippet}"
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                    <Shield className="w-8 h-8 mb-2 opacity-20" />
                    <p>{isHi ? "कोई घटना दर्ज नहीं की गई" : "No events recorded"}</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
