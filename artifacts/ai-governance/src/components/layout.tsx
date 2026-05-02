import { Link, useLocation } from "wouter";
import { Shield, Lock, FileText, BarChart3, Activity } from "lucide-react";
import { useGetSessionSettings, getGetSessionSettingsQueryKey } from "@workspace/api-client-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  
  const { data: settings } = useGetSessionSettings({
    query: { queryKey: getGetSessionSettingsQueryKey() }
  });
  
  const isHi = settings?.language === "hi";

  const nav = [
    { href: "/", label: isHi ? "चैट" : "Chat", icon: Activity },
    { href: "/privacy", label: isHi ? "गोपनीयता" : "Privacy", icon: Lock },
    { href: "/policies", label: isHi ? "नीतियां" : "Policies", icon: FileText },
    { href: "/analytics", label: isHi ? "एनालिटिक्स" : "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Shield className="w-6 h-6 text-primary mr-3" />
          <span className="font-semibold text-lg tracking-tight">AI Governance</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {nav.map((item) => {
            const active = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center px-3 py-2.5 rounded-md transition-colors ${
                  active 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <item.icon className={`w-5 h-5 mr-3 ${active ? "text-primary" : "opacity-70"}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-border text-xs text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>System Status</span>
            <span className="flex items-center text-emerald-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />
              Online
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 pointer-events-none z-10">
          <div className="flex items-center gap-2 bg-card/80 backdrop-blur-sm border border-border px-3 py-1.5 rounded-full shadow-lg">
            <Shield className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium">Your data is {isHi ? "सुरक्षित (safe)" : "सुरक्षित (safe)"}</span>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
