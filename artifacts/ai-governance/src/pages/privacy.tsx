import { useGetSessionSettings, getGetSessionSettingsQueryKey, useUpdateSessionSettings, useClearChatHistory } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Shield, Lock, EyeOff, FileWarning, Trash2, Globe } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";

export function Privacy() {
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useGetSessionSettings({
    query: { queryKey: getGetSessionSettingsQueryKey() }
  });

  const updateSettings = useUpdateSessionSettings();
  const clearHistory = useClearChatHistory();

  const isHi = settings?.language === "hi";

  const handleToggle = (key: keyof typeof settings, value: boolean | string) => {
    updateSettings.mutate({ data: { [key]: value } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSessionSettingsQueryKey() });
        toast.success(isHi ? "सेटिंग्स अपडेट की गईं" : "Settings updated");
      },
      onError: () => {
        toast.error(isHi ? "सेटिंग्स अपडेट करने में विफल" : "Failed to update settings");
      }
    });
  };

  const handleEraseData = () => {
    clearHistory.mutate(undefined, {
      onSuccess: () => {
        toast.success(isHi ? "डेटा सफलतापूर्वक मिटा दिया गया" : "Data erased successfully");
      }
    });
  };

  if (isLoading) {
    return <div className="p-6 text-muted-foreground animate-pulse">Loading settings...</div>;
  }

  // Calculate privacy score based on enabled settings
  let score = 20; // Base score
  if (settings?.privacyMode) score += 20;
  if (settings?.zeroDataRetention) score += 30;
  if (settings?.maskSensitiveData) score += 15;
  if (settings?.filterHarmfulContent) score += 15;

  return (
    <div className="p-6 max-w-4xl mx-auto w-full space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          {isHi ? "गोपनीयता नियंत्रण" : "Privacy Controls"}
        </h1>
        <p className="text-muted-foreground">
          {isHi ? "अपनी एआई इंटरैक्शन के लिए सुरक्षा और डेटा अवधारण को प्रबंधित करें।" : "Manage security and data retention for your AI interactions."}
        </p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            {isHi ? "गोपनीयता स्कोर" : "Privacy Score"}
          </CardTitle>
          <CardDescription>
            {isHi ? "आपकी वर्तमान सुरक्षा स्थिति" : "Your current security posture"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-2">
            <Progress value={score} className="h-2 flex-1" />
            <span className="font-bold text-primary">{score}/100</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {score === 100 
              ? (isHi ? "अधिकतम सुरक्षा सक्रिय।" : "Maximum protection active.")
              : (isHi ? "सुरक्षा बढ़ाने के लिए और सुविधाएँ चालू करें।" : "Enable more features to increase protection.")}
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="text-base flex items-center gap-2">
                <Lock className="w-4 h-4 text-muted-foreground" />
                {isHi ? "गोपनीयता मोड" : "Privacy Mode"}
              </CardTitle>
              <CardDescription>
                {isHi ? "कठोर सैंडबॉक्सिंग को सक्षम करता है और तृतीय-पक्ष डेटा साझाकरण को अक्षम करता है।" : "Enables strict sandboxing and disables third-party data sharing."}
              </CardDescription>
            </div>
            <Switch 
              checked={settings?.privacyMode} 
              onCheckedChange={(v) => handleToggle("privacyMode", v)} 
            />
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="w-4 h-4 text-muted-foreground" />
                {isHi ? "जीरो डेटा रिटेंशन" : "Zero Data Retention"}
              </CardTitle>
              <CardDescription>
                {isHi ? "सत्र समाप्त होने के बाद कोई भी बातचीत लॉग सहेजा नहीं जाता है।" : "No conversation logs are saved after the session ends."}
              </CardDescription>
            </div>
            <Switch 
              checked={settings?.zeroDataRetention} 
              onCheckedChange={(v) => handleToggle("zeroDataRetention", v)} 
            />
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="text-base flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-muted-foreground" />
                {isHi ? "संवेदनशील डेटा को मास्क करें" : "Mask Sensitive Data"}
              </CardTitle>
              <CardDescription>
                {isHi ? "PII (व्यक्तिगत रूप से पहचान योग्य जानकारी) को मॉडल को भेजे जाने से पहले स्वचालित रूप से रेडैक्ट करता है।" : "Automatically redacts PII (Personally Identifiable Information) before it is sent to the model."}
              </CardDescription>
            </div>
            <Switch 
              checked={settings?.maskSensitiveData} 
              onCheckedChange={(v) => handleToggle("maskSensitiveData", v)} 
            />
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="text-base flex items-center gap-2">
                <FileWarning className="w-4 h-4 text-muted-foreground" />
                {isHi ? "हानिकारक सामग्री फ़िल्टर करें" : "Filter Harmful Content"}
              </CardTitle>
              <CardDescription>
                {isHi ? "गवर्नेंस नीतियों का उल्लंघन करने वाले संकेतों और प्रतिक्रियाओं को रोकता है।" : "Blocks prompts and responses that violate governance policies."}
              </CardDescription>
            </div>
            <Switch 
              checked={settings?.filterHarmfulContent} 
              onCheckedChange={(v) => handleToggle("filterHarmfulContent", v)} 
            />
          </CardHeader>
        </Card>
        
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="w-4 h-4 text-muted-foreground" />
                {isHi ? "भाषा" : "Language"}
              </CardTitle>
              <CardDescription>
                {isHi ? "इंटरफ़ेस भाषा बदलें।" : "Change the interface language."}
              </CardDescription>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Switch 
                  checked={settings?.language === "hi"} 
                  onCheckedChange={(v) => handleToggle("language", v ? "hi" : "en")} 
                  id="lang-toggle"
                />
                <Label htmlFor="lang-toggle">{settings?.language === "hi" ? "हिंदी" : "English"}</Label>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      <div className="pt-8 border-t border-border/50">
        <h3 className="text-lg font-medium text-destructive mb-2">
          {isHi ? "डेंजर ज़ोन" : "Danger Zone"}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {isHi ? "यह कार्रवाई वापस नहीं ली जा सकती। यह इस सत्र के सभी डेटा और चैट इतिहास को तुरंत मिटा देगा।" : "This action cannot be undone. It will immediately erase all data and chat history from this session."}
        </p>
        <Button 
          variant="destructive" 
          onClick={handleEraseData}
          disabled={clearHistory.isPending}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          {isHi ? "मेरा डेटा मिटाएं" : "Erase My Data"}
        </Button>
      </div>
    </div>
  );
}
