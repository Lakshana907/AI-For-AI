import { useEffect, useRef } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useAuth, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Switch, Route, Redirect, Router as WouterRouter, useLocation } from "wouter";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import { Chat } from "@/pages/chat";
import { Privacy } from "@/pages/privacy";
import { Policies } from "@/pages/policies";
import { Analytics } from "@/pages/analytics";
import { Landing } from "@/pages/landing";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string) {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
    socialButtonsPlacement: "top" as const,
    socialButtonsVariant: "blockButton" as const,
  },
  variables: {
    colorPrimary: "#38d7e8",
    colorForeground: "#e8f4f5",
    colorMutedForeground: "#9bb4b9",
    colorDanger: "#ff7979",
    colorBackground: "#101a1e",
    colorInput: "#0c1519",
    colorInputForeground: "#e8f4f5",
    colorNeutral: "#30434a",
    fontFamily: "Manrope, sans-serif",
    borderRadius: "12px",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#101a1e] border border-[#30434a] rounded-2xl w-[440px] max-w-full overflow-hidden",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-[#f0fbfc] font-bold tracking-tight",
    headerSubtitle: "text-[#b7c9cc]",
    socialButtonsBlockButtonText: "text-[#edf8f9] font-semibold",
    formFieldLabel: "text-[#d5e5e7] font-medium",
    footerActionLink: "text-[#5ce3ef] font-semibold hover:text-[#a0f3f8]",
    footerActionText: "text-[#b7c9cc]",
    dividerText: "text-[#a8bec2]",
    identityPreviewEditButton: "text-[#5ce3ef]",
    formFieldSuccessText: "text-[#8ee4bd]",
    alertText: "text-[#f6d2d2]",
    logoBox: "rounded-lg overflow-hidden",
    logoImage: "object-contain",
    socialButtonsBlockButton: "bg-[#17262b] border border-[#3b5359] hover:bg-[#20343a]",
    formButtonPrimary: "bg-[#38d7e8] text-[#062126] font-bold hover:bg-[#75e8f0]",
    formFieldInput: "bg-[#0c1519] text-[#f0fbfc] border-[#405960] focus:border-[#5ce3ef]",
    footerAction: "border-t border-[#30434a]",
    dividerLine: "bg-[#30434a]",
    alert: "bg-[#321f23] border border-[#7a4149]",
    otpCodeFieldInput: "bg-[#0c1519] text-[#f0fbfc] border-[#405960]",
    formFieldRow: "text-[#d5e5e7]",
    main: "text-[#e8f4f5]",
  },
};

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in"><Redirect to="/user-portal" /></Show>
      <Show when="signed-out"><Landing /></Show>
    </>
  );
}

function ProtectedPortal({ page }: { page: "chat" | "privacy" | "policies" | "analytics" }) {
  const content = {
    chat: <Chat />,
    privacy: <Privacy />,
    policies: <Policies />,
    analytics: <Analytics />,
  }[page];
  return (
    <>
      <Show when="signed-in"><Layout>{content}</Layout></Show>
      <Show when="signed-out"><Redirect to="/" /></Show>
    </>
  );
}

function SignInPage() {
  return <div className="auth-screen"><SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} /></div>;
}

function SignUpPage() {
  return <div className="auth-screen"><SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} /></div>;
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const client = useQueryClient();
  const prevUserId = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserId.current !== undefined && prevUserId.current !== userId) client.clear();
      prevUserId.current = userId;
    });
    return unsubscribe;
  }, [addListener, client]);
  return null;
}

function ApiClientAuth() {
  const { getToken } = useAuth();

  useEffect(() => {
    setAuthTokenGetter(() => getToken());
    return () => setAuthTokenGetter(null);
  }, [getToken]);

  return null;
}

function ClerkRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: { start: { title: "Welcome back", subtitle: "Your workspace, protected by design." } },
        signUp: { start: { title: "Create your account", subtitle: "Private by default. Ready when you are." } },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <ApiClientAuth />
      <ClerkQueryClientCacheInvalidator />
      <Switch>
        <Route path="/" component={HomeRedirect} />
        <Route path="/sign-in/*?" component={SignInPage} />
        <Route path="/sign-up/*?" component={SignUpPage} />
        <Route path="/user-portal" component={() => <ProtectedPortal page="chat" />} />
        <Route path="/user-portal/privacy" component={() => <ProtectedPortal page="privacy" />} />
        <Route path="/user-portal/policies" component={() => <ProtectedPortal page="policies" />} />
        <Route path="/user-portal/analytics" component={() => <ProtectedPortal page="analytics" />} />
        <Route component={NotFound} />
      </Switch>
      <Toaster />
    </ClerkProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={basePath}>
          <ClerkRoutes />
        </WouterRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
