import { Link, useLocation } from "wouter";
import { Shield, Lock, FileText, BarChart3, Activity } from "lucide-react";
import { useGetSessionSettings, getGetSessionSettingsQueryKey } from "@workspace/api-client-react";
import { useClerk } from "@clerk/react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { signOut } = useClerk();
  
  const { data: settings } = useGetSessionSettings({
    query: { queryKey: getGetSessionSettingsQueryKey() }
  });
  
  const isHi = settings?.language === "hi";

  const nav = [
    { href: "/user-portal", label: isHi ? "चैट" : "Chat", icon: Activity },
    { href: "/user-portal/privacy", label: isHi ? "गोपनीयता" : "Privacy", icon: Lock },
    { href: "/user-portal/policies", label: isHi ? "नीतियां" : "Policies", icon: FileText },
    { href: "/user-portal/analytics", label: isHi ? "एनालिटिक्स" : "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="flex min-h-[100dvh] w-full bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Shield className="w-6 h-6 text-primary mr-3" aria-hidden="true" />
          <span className="font-semibold text-lg tracking-tight" data-testid="text-app-name">AI Governance</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {nav.map((item) => {
            const active = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                data-testid={`link-nav-${item.label.toLowerCase()}`}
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
          <button
            type="button"
            data-testid="button-sign-out"
            onClick={() => signOut({ redirectUrl: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" })}
            className="mt-4 w-full rounded-md border border-border px-3 py-2 text-left text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 pointer-events-none z-10">
          <div className="flex items-center gap-2 bg-card/80 backdrop-blur-sm border border-border px-3 py-1.5 rounded-full shadow-lg">
            <Shield className="w-4 h-4 text-primary" aria-hidden="true" />
            <span className="text-xs font-medium" data-testid="status-data-protection">Your data is सुरक्षित (safe)</span>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}
