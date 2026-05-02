import { useState } from "react";
import { useGetPolicies, getGetPoliciesQueryKey, useCreatePolicy, useUpdatePolicy, useDeletePolicy, useGetSessionSettings, getGetSessionSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Shield, Plus, Trash2, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
type PolicyCategory = "privacy" | "content" | "data" | "financial" | "custom";

export function Policies() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newPolicy, setNewPolicy] = useState({
    title: "",
    description: "",
    category: "custom" as PolicyCategory
  });

  const { data: settings } = useGetSessionSettings({
    query: { queryKey: getGetSessionSettingsQueryKey() }
  });
  const isHi = settings?.language === "hi";

  const { data: policiesData, isLoading } = useGetPolicies({
    query: { queryKey: getGetPoliciesQueryKey() }
  });
  
  const policies = policiesData?.policies || [];

  const createPolicy = useCreatePolicy();
  const updatePolicy = useUpdatePolicy();
  const deletePolicy = useDeletePolicy();

  const handleToggle = (id: string, currentActive: boolean) => {
    updatePolicy.mutate({ id, data: { active: !currentActive } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPoliciesQueryKey() });
        toast.success(isHi ? "नीति अपडेट की गई" : "Policy updated");
      }
    });
  };

  const handleDelete = (id: string) => {
    deletePolicy.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPoliciesQueryKey() });
        toast.success(isHi ? "नीति हटा दी गई" : "Policy deleted");
      }
    });
  };

  const handleCreate = () => {
    if (!newPolicy.title || !newPolicy.description) {
      toast.error(isHi ? "शीर्षक और विवरण आवश्यक हैं" : "Title and description required");
      return;
    }
    
    createPolicy.mutate({ data: newPolicy }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPoliciesQueryKey() });
        setIsDialogOpen(false);
        setNewPolicy({ title: "", description: "", category: "custom" as PolicyCategory });
        toast.success(isHi ? "नीति बनाई गई" : "Policy created");
      }
    });
  };

  if (isLoading) {
    return <div className="p-6 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto w-full space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            {isHi ? "नीति निर्माता" : "Policy Builder"}
          </h1>
          <p className="text-muted-foreground">
            {isHi ? "कस्टम शासन नियम परिभाषित करें जो एआई इंटरैक्शन को निर्देशित करते हैं।" : "Define custom governance rules that guide AI interactions."}
          </p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              {isHi ? "नई नीति" : "New Policy"}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{isHi ? "शासन नीति बनाएं" : "Create Governance Policy"}</DialogTitle>
              <DialogDescription>
                {isHi ? "एक नया नियम जोड़ें जिसे मध्यस्थ लागू करेगा।" : "Add a new rule that the middleware will enforce."}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">{isHi ? "नीति का नाम" : "Policy Name"}</Label>
                <Input 
                  id="title" 
                  value={newPolicy.title} 
                  onChange={(e) => setNewPolicy({...newPolicy, title: e.target.value})} 
                  placeholder={isHi ? "उदा: वित्तीय सलाह ब्लॉक करें" : "e.g., Block Financial Advice"} 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">{isHi ? "श्रेणी" : "Category"}</Label>
                <Select 
                  value={newPolicy.category} 
                  onValueChange={(val: PolicyCategory) => setNewPolicy({...newPolicy, category: val})}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="privacy">Privacy</SelectItem>
                    <SelectItem value="content">Content</SelectItem>
                    <SelectItem value="data">Data Handling</SelectItem>
                    <SelectItem value="financial">Financial</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="desc">{isHi ? "विवरण (AI निर्देश)" : "Description (AI Instruction)"}</Label>
                <Textarea 
                  id="desc" 
                  value={newPolicy.description} 
                  onChange={(e) => setNewPolicy({...newPolicy, description: e.target.value})} 
                  placeholder={isHi ? "विस्तृत नियम जिसे एआई को पालन करना चाहिए..." : "Detailed rule the AI must follow..."} 
                  className="h-24"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate} disabled={createPolicy.isPending}>
                {createPolicy.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {isHi ? "नीति सहेजें" : "Save Policy"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {policies.map((policy) => (
          <Card key={policy.id} className={`transition-all duration-200 ${!policy.active ? 'opacity-70 grayscale-[0.5]' : 'border-primary/20'}`}>
            <CardHeader className="pb-3 flex flex-row items-start justify-between space-y-0">
              <div className="space-y-1 pr-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs uppercase tracking-wider font-semibold text-primary px-2 py-0.5 bg-primary/10 rounded-full">
                    {policy.category}
                  </span>
                </div>
                <CardTitle className="text-lg">{policy.title}</CardTitle>
              </div>
              <Switch 
                checked={policy.active} 
                onCheckedChange={() => handleToggle(policy.id, policy.active)}
                disabled={updatePolicy.isPending}
              />
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-3">
                {policy.description}
              </p>
            </CardContent>
            <CardFooter className="pt-0 flex justify-between items-center border-t border-border/50 mt-4 pt-4">
              <div className="text-xs text-muted-foreground flex items-center">
                <FileText className="w-3 h-3 mr-1" />
                {new Date(policy.createdAt).toLocaleDateString()}
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => handleDelete(policy.id)}
                disabled={deletePolicy.isPending}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
        {policies.length === 0 && (
          <div className="col-span-full py-12 text-center border border-dashed border-border rounded-lg">
            <Shield className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground">{isHi ? "कोई नीतियां नहीं" : "No policies defined"}</h3>
            <p className="text-muted-foreground mt-1 max-w-sm mx-auto">
              {isHi ? "अपने एआई के लिए कस्टम सुरक्षा रेलिंग सेट करने के लिए अपनी पहली शासन नीति बनाएं।" : "Create your first governance policy to set custom guardrails for your AI."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
