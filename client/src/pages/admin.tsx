import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle, AlertCircle, LogOut, ChevronDown, ChevronRight, Plus, Trash2, Loader2 } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Organization, Ensemble } from "@shared/schema";

type EnsembleForm = {
  id: string;
  name: string;
  shortName: string;
  website: string;
  director: string;
  ageGroup: string;
  voiceType: string;
  ensembleType: string;
  location: string;
  auditioned: string;
  payLevel: string;
  ageRestrictions: string;
  otherRestrictions: string;
  season: string;
  rehearsalDetails: string;
  description: string;
  isNew?: boolean;
};

const emptyOrgForm = {
  name: "",
  shortName: "",
  urlSlug: "",
  website: "",
  socialMedia: "",
  email: "",
  religiousAffiliation: "",
  missionStatement: "",
};

function mapEnsembleToForm(e: Ensemble): EnsembleForm {
  return {
    id: e.id,
    name: e.name || "",
    shortName: e.shortName || "",
    website: e.website || "",
    director: e.director || "",
    ageGroup: e.ageGroup || "",
    voiceType: e.voiceType || "",
    ensembleType: e.ensembleType || "",
    location: e.location || "",
    auditioned: e.auditioned || "",
    payLevel: e.payLevel || "",
    ageRestrictions: e.ageRestrictions || "",
    otherRestrictions: e.otherRestrictions || "",
    season: e.season || "",
    rehearsalDetails: e.rehearsalDetails || "",
    description: e.description || "",
  };
}

export default function Admin() {
  const { toast } = useToast();
  const messageRef = useRef<HTMLDivElement>(null);
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; title: string; text: string } | null>(null);

  // Form states
  const [selectedOrgId, setSelectedOrgId] = useState<string>("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [expandedEnsembles, setExpandedEnsembles] = useState<Set<string>>(new Set());
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [orgForm, setOrgForm] = useState(emptyOrgForm);
  const [ensembles, setEnsembles] = useState<EnsembleForm[]>([]);

  const { data: organizations = [] } = useQuery<Organization[]>({
    queryKey: ["/api/organizations"],
  });

  const { data: allEnsembles = [] } = useQuery<Ensemble[]>({
    queryKey: ["/api/ensembles"],
  });

  // Check authentication status on component mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch("/api/admin/status", {
        credentials: "include"
      });
      const data = await response.json();
      setIsAuthenticated(data.isAuthenticated);
    } catch (error) {
      console.error("Failed to check auth status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        setIsAuthenticated(true);
        setPassword("");
        setMessage({ type: "success", title: "Signed in", text: "You can now edit organizations and ensembles." });
      } else {
        const data = await response.json();
        setMessage({ type: "error", title: "Login failed", text: data.message || "Incorrect password." });
      }
    } catch (error) {
      setMessage({ type: "error", title: "Login failed", text: "Could not reach the server." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include"
      });
      setIsAuthenticated(false);
      resetForm();
      setMessage({ type: "success", title: "Signed out", text: "You have been logged out." });
    } catch (error) {
      setMessage({ type: "error", title: "Logout failed", text: "Please try again." });
    }
  };

  const resetForm = () => {
    setSelectedOrgId("");
    setIsEditMode(false);
    setExpandedEnsembles(new Set());
    setOrgForm(emptyOrgForm);
    setEnsembles([]);
    setMessage(null);
  };

  const loadOrganizationIntoForm = (
    orgId: string,
    orgs: Organization[],
    ensList: Ensemble[]
  ) => {
    const org = orgs.find(o => o.id === orgId);
    if (!org) return;

    setSelectedOrgId(orgId);
    setIsEditMode(true);
    setOrgForm({
      name: org.name || "",
      shortName: org.shortName || "",
      urlSlug: org.urlSlug || "",
      website: org.website || "",
      socialMedia: org.socialMedia || "",
      email: org.email || "",
      religiousAffiliation: org.religiousAffiliation || "",
      missionStatement: org.missionStatement || "",
    });
    setEnsembles(
      ensList
        .filter(e => e.organizationId === orgId)
        .map(mapEnsembleToForm)
    );
  };

  const refreshDirectoryData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["/api/organizations"] }),
      queryClient.invalidateQueries({ queryKey: ["/api/ensembles"] }),
    ]);
    const [orgs, ensList] = await Promise.all([
      queryClient.fetchQuery<Organization[]>({ queryKey: ["/api/organizations"] }),
      queryClient.fetchQuery<Ensemble[]>({ queryKey: ["/api/ensembles"] }),
    ]);
    return { orgs, ensList };
  };

  const showFeedback = (
    type: "success" | "error",
    title: string,
    text: string,
    toastOpts?: { title: string; description: string }
  ) => {
    setMessage({ type, title, text });
    if (toastOpts) {
      toast({
        title: toastOpts.title,
        description: toastOpts.description,
        variant: type === "error" ? "destructive" : "default",
      });
    }
    requestAnimationFrame(() => {
      messageRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const handleOrganizationChange = (orgId: string) => {
    setMessage(null);
    if (orgId === "new") {
      resetForm();
      setSelectedOrgId("new");
      setIsEditMode(false);
    } else {
      loadOrganizationIntoForm(orgId, organizations, allEnsembles);
    }
  };

  const addNewEnsemble = () => {
    const newEnsemble: EnsembleForm = {
      id: `new-${Date.now()}`,
      name: "",
      shortName: "",
      website: "",
      director: "",
      ageGroup: "",
      voiceType: "",
      ensembleType: "",
      location: "",
      auditioned: "",
      payLevel: "",
      ageRestrictions: "",
      otherRestrictions: "",
      season: "",
      rehearsalDetails: "",
      description: "",
      isNew: true,
    };
    setEnsembles([...ensembles, newEnsemble]);
    setExpandedEnsembles(new Set(Array.from(expandedEnsembles).concat(newEnsemble.id)));
  };

  const updateEnsemble = (id: string, updates: Partial<typeof ensembles[0]>) => {
    setEnsembles(ensembles.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const removeEnsemble = (id: string) => {
    setEnsembles(ensembles.filter(e => e.id !== id));
    const newExpanded = new Set(expandedEnsembles);
    newExpanded.delete(id);
    setExpandedEnsembles(newExpanded);
  };

  const toggleEnsembleExpanded = (id: string) => {
    const newExpanded = new Set(expandedEnsembles);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedEnsembles(newExpanded);
  };

  const ensemblePayload = (
    ensemble: (typeof ensembles)[0],
    organizationId: string,
    organizationName: string
  ) => {
    const { isNew: _isNew, id: _id, ...fields } = ensemble;
    return {
      ...fields,
      organizationId,
      organizationName,
    };
  };

  const assertOk = async (response: Response, fallback: string) => {
    if (response.ok) return;
    let message = fallback;
    try {
      const data = await response.json();
      if (data?.message) message = data.message;
    } catch {
      // ignore JSON parse failures
    }
    throw new Error(message);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!orgForm.name.trim()) {
      showFeedback("error", "Missing organization name", "Add an organization name before saving.");
      return;
    }
    
    if (ensembles.length === 0) {
      showFeedback("error", "No ensembles yet", "Add at least one ensemble before saving.");
      return;
    }

    const unnamed = ensembles.find(ens => !ens.name.trim());
    if (unnamed) {
      showFeedback("error", "Ensemble needs a name", "Every ensemble must have a name before you can save.");
      return;
    }

    // Show confirmation dialog
    setShowConfirmDialog(true);
  };

  const confirmSubmit = async () => {
    setShowConfirmDialog(false);
    setIsSaving(true);
    setMessage(null);

    try {
      let savedOrgId = selectedOrgId;
      let actionLabel = "updated";

      if (isEditMode) {
        const orgResponse = await fetch(`/api/admin/organizations/${selectedOrgId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(orgForm),
        });

        await assertOk(orgResponse, "Failed to update organization");

        const existingOrgEnsembles = allEnsembles.filter(e => e.organizationId === selectedOrgId);
        const keptIds = new Set(ensembles.filter(e => !e.isNew).map(e => e.id));
        for (const existing of existingOrgEnsembles) {
          if (!keptIds.has(existing.id)) {
            const deleteResponse = await fetch(`/api/admin/ensembles/${existing.id}`, {
              method: "DELETE",
              credentials: "include",
            });
            await assertOk(deleteResponse, "Failed to delete ensemble");
          }
        }

        for (const ensemble of ensembles) {
          if (ensemble.isNew) {
            const createResponse = await fetch("/api/admin/ensembles", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify(
                ensemblePayload(ensemble, selectedOrgId, orgForm.name)
              ),
            });
            await assertOk(createResponse, "Failed to create ensemble");
          } else {
            const updateResponse = await fetch(`/api/admin/ensembles/${ensemble.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify(
                ensemblePayload(ensemble, selectedOrgId, orgForm.name)
              ),
            });
            await assertOk(updateResponse, "Failed to update ensemble");
          }
        }
      } else {
        actionLabel = "created";
        const orgResponse = await fetch("/api/admin/organizations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(orgForm),
        });

        await assertOk(orgResponse, "Failed to create organization");

        const newOrg = await orgResponse.json();
        savedOrgId = newOrg.id;

        for (const ensemble of ensembles) {
          const createResponse = await fetch("/api/admin/ensembles", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(
              ensemblePayload(ensemble, newOrg.id, orgForm.name)
            ),
          });
          await assertOk(createResponse, "Failed to create ensemble");
        }
      }

      const { orgs, ensList } = await refreshDirectoryData();
      loadOrganizationIntoForm(savedOrgId, orgs, ensList);
      setExpandedEnsembles(new Set());

      const ensembleCount = ensList.filter(e => e.organizationId === savedOrgId).length;
      const orgLabel = orgForm.shortName || orgForm.name;
      showFeedback(
        "success",
        actionLabel === "created" ? "Organization created" : "Changes saved",
        `${orgLabel} and ${ensembleCount} ensemble${ensembleCount === 1 ? "" : "s"} ${actionLabel}. The public site now shows these updates.`,
        {
          title: actionLabel === "created" ? "Created successfully" : "Saved successfully",
          description: `${orgLabel} is live on the directory.`,
        }
      );
    } catch (error) {
      const text = error instanceof Error ? error.message : "Failed to save organization and ensembles";
      showFeedback("error", "Save failed", text, {
        title: "Save failed",
        description: text,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    setShowDeleteDialog(false);
    setIsSaving(true);

    try {
      const response = await fetch(`/api/admin/organizations/${selectedOrgId}`, {
        method: "DELETE",
        credentials: "include",
      });
      await assertOk(response, "Failed to delete organization");

      const orgLabel = orgForm.shortName || orgForm.name;
      resetForm();
      await refreshDirectoryData();
      showFeedback(
        "success",
        "Organization deleted",
        `${orgLabel} and its ensembles have been removed from the directory.`,
        {
          title: "Deleted",
          description: `${orgLabel} is no longer on the site.`,
        }
      );
    } catch (error) {
      const text = error instanceof Error ? error.message : "Failed to delete organization and ensembles";
      showFeedback("error", "Delete failed", text, {
        title: "Delete failed",
        description: text,
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-dark-bg text-gray-900 dark:text-dark-text">
        <Header />
        <div className="max-w-md mx-auto mt-20 p-6">
          <Card>
            <CardContent className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading...</p>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white dark:bg-dark-bg text-gray-900 dark:text-dark-text">
        <Header />
        <div className="max-w-md mx-auto mt-20 p-6">
          <Card>
            <CardHeader>
              <CardTitle>Admin Login</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
              </form>
              {message && (
                <Alert className={message.type === "error" ? "border-red-500" : "border-green-500"}>
                  {message.type === "error" ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  <AlertTitle>{message.title}</AlertTitle>
                  <AlertDescription>{message.text}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-dark-bg text-gray-900 dark:text-dark-text">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold">Admin Panel</h1>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </Button>
          </div>
        </div>

        <div ref={messageRef}>
          {message && (
            <Alert
              className={`mb-6 ${
                message.type === "error"
                  ? "border-red-500 bg-red-50 text-red-950 dark:bg-red-950/30 dark:text-red-50"
                  : "border-green-600 bg-green-50 text-green-950 dark:bg-green-950/30 dark:text-green-50"
              }`}
            >
              {message.type === "error" ? (
                <AlertCircle className="h-4 w-4" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              <AlertTitle>{message.title}</AlertTitle>
              <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>{message.text}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0 self-start bg-white/80 dark:bg-transparent"
                  onClick={() => setMessage(null)}
                >
                  Dismiss
                </Button>
              </AlertDescription>
            </Alert>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isEditMode ? "Edit Organization" : "Add New Organization"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Organization Selector */}
              <div>
                <Label htmlFor="orgSelector">Select Organization</Label>
                <Select
                  value={selectedOrgId}
                  onValueChange={handleOrganizationChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an organization or create new" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">➕ Create New Organization</SelectItem>
                    {organizations
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map((org) => (
                        <SelectItem key={org.id} value={org.id}>
                          {org.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Organization Form - Only show if organization is selected */}
              {selectedOrgId && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Name *</Label>
                      <Input
                        id="name"
                        value={orgForm.name}
                        onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="shortName">Short Name</Label>
                      <Input
                        id="shortName"
                        value={orgForm.shortName}
                        onChange={(e) => setOrgForm({ ...orgForm, shortName: e.target.value })}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="missionStatement">Mission Statement</Label>
                    <Textarea
                      id="missionStatement"
                      value={orgForm.missionStatement}
                      onChange={(e) => setOrgForm({ ...orgForm, missionStatement: e.target.value })}
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={orgForm.email}
                        onChange={(e) => setOrgForm({ ...orgForm, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        type="url"
                        value={orgForm.website}
                        onChange={(e) => setOrgForm({ ...orgForm, website: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="socialMedia">Social Media</Label>
                      <Input
                        id="socialMedia"
                        type="url"
                        value={orgForm.socialMedia}
                        onChange={(e) => setOrgForm({ ...orgForm, socialMedia: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="urlSlug">URL Slug</Label>
                      <Input
                        id="urlSlug"
                        value={orgForm.urlSlug}
                        onChange={(e) => setOrgForm({ ...orgForm, urlSlug: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="religiousAffiliation">Religious Affiliation</Label>
                    <Input
                      id="religiousAffiliation"
                      value={orgForm.religiousAffiliation}
                      onChange={(e) => setOrgForm({ ...orgForm, religiousAffiliation: e.target.value })}
                      placeholder="e.g., Christian, Catholic, Jewish, Muslim, None, etc."
                    />
                  </div>

                  {/* Ensembles Section */}
                  <div className="border-t pt-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Ensembles</h3>
                      <Button
                        type="button"
                        onClick={addNewEnsemble}
                        className="flex items-center space-x-2"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add New Ensemble</span>
                      </Button>
                    </div>

                    {ensembles.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No ensembles yet. Click "Add New Ensemble" to get started.</p>
                    ) : (
                      <div className="space-y-4">
                        {ensembles.map((ensemble, index) => (
                          <Card key={ensemble.id} className="border-2">
                            <CardHeader className="pb-3">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center space-x-2">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => toggleEnsembleExpanded(ensemble.id)}
                                  >
                                    {expandedEnsembles.has(ensemble.id) ? (
                                      <ChevronDown className="h-4 w-4" />
                                    ) : (
                                      <ChevronRight className="h-4 w-4" />
                                    )}
                                  </Button>
                                  <span className="font-medium">
                                    {ensemble.name || `Ensemble ${index + 1}`}
                                  </span>
                                  {ensemble.isNew && (
                                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">New</span>
                                  )}
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeEnsemble(ensemble.id)}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardHeader>
                            
                            {expandedEnsembles.has(ensemble.id) && (
                              <CardContent className="pt-0">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor={`ensemble-name-${ensemble.id}`}>Name *</Label>
                                    <Input
                                      id={`ensemble-name-${ensemble.id}`}
                                      value={ensemble.name}
                                      onChange={(e) => updateEnsemble(ensemble.id, { name: e.target.value })}
                                      required
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`ensemble-shortName-${ensemble.id}`}>Short Name</Label>
                                    <Input
                                      id={`ensemble-shortName-${ensemble.id}`}
                                      value={ensemble.shortName}
                                      onChange={(e) => updateEnsemble(ensemble.id, { shortName: e.target.value })}
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor={`ensemble-type-${ensemble.id}`}>Ensemble Type</Label>
                                    <Input
                                      id={`ensemble-type-${ensemble.id}`}
                                      value={ensemble.ensembleType}
                                      onChange={(e) => updateEnsemble(ensemble.id, { ensembleType: e.target.value })}
                                      placeholder="e.g., Chamber Choir, Community Choir, Gospel Choir, etc."
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`ensemble-voiceType-${ensemble.id}`}>Voice Type</Label>
                                    <Select
                                      value={ensemble.voiceType}
                                      onValueChange={(value) => updateEnsemble(ensemble.id, { voiceType: value })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select voice type" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Child">Child</SelectItem>
                                        <SelectItem value="SATB">SATB</SelectItem>
                                        <SelectItem value="SA">SA</SelectItem>
                                        <SelectItem value="TB">TB</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor={`ensemble-director-${ensemble.id}`}>Director</Label>
                                    <Input
                                      id={`ensemble-director-${ensemble.id}`}
                                      value={ensemble.director}
                                      onChange={(e) => updateEnsemble(ensemble.id, { director: e.target.value })}
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`ensemble-ageGroup-${ensemble.id}`}>Age Group</Label>
                                    <Select
                                      value={ensemble.ageGroup}
                                      onValueChange={(value) => updateEnsemble(ensemble.id, { ageGroup: value })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select age group" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Adult">Adult</SelectItem>
                                        <SelectItem value="Children">Children</SelectItem>
                                        <SelectItem value="Youth">Youth</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor={`ensemble-auditioned-${ensemble.id}`}>Auditioned</Label>
                                    <Select
                                      value={ensemble.auditioned}
                                      onValueChange={(value) => updateEnsemble(ensemble.id, { auditioned: value })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select audition status" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="True">Yes</SelectItem>
                                        <SelectItem value="False">No</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label htmlFor={`ensemble-payLevel-${ensemble.id}`}>Pay Level</Label>
                                    <Select
                                      value={ensemble.payLevel}
                                      onValueChange={(value) => updateEnsemble(ensemble.id, { payLevel: value })}
                                    >
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select pay level" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="Paid">Paid</SelectItem>
                                        <SelectItem value="Volunteer">Volunteer</SelectItem>
                                        <SelectItem value="Dues Required">Dues Required</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor={`ensemble-season-${ensemble.id}`}>Season</Label>
                                    <Input
                                      id={`ensemble-season-${ensemble.id}`}
                                      value={ensemble.season}
                                      onChange={(e) => updateEnsemble(ensemble.id, { season: e.target.value })}
                                      placeholder="e.g., September-June"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`ensemble-rehearsalDetails-${ensemble.id}`}>Rehearsal Details</Label>
                                    <Input
                                      id={`ensemble-rehearsalDetails-${ensemble.id}`}
                                      value={ensemble.rehearsalDetails}
                                      onChange={(e) => updateEnsemble(ensemble.id, { rehearsalDetails: e.target.value })}
                                      placeholder="e.g., Sundays 2-4pm"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor={`ensemble-ageRestrictions-${ensemble.id}`}>Age Restrictions</Label>
                                    <Input
                                      id={`ensemble-ageRestrictions-${ensemble.id}`}
                                      value={ensemble.ageRestrictions}
                                      onChange={(e) => updateEnsemble(ensemble.id, { ageRestrictions: e.target.value })}
                                      placeholder="e.g., None, 18+, 21+, Age 12+, etc."
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`ensemble-otherRestrictions-${ensemble.id}`}>Other Restrictions</Label>
                                    <Input
                                      id={`ensemble-otherRestrictions-${ensemble.id}`}
                                      value={ensemble.otherRestrictions}
                                      onChange={(e) => updateEnsemble(ensemble.id, { otherRestrictions: e.target.value })}
                                      placeholder="e.g., None, Religious, Gender, Student, etc."
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor={`ensemble-website-${ensemble.id}`}>Website</Label>
                                    <Input
                                      id={`ensemble-website-${ensemble.id}`}
                                      type="url"
                                      value={ensemble.website}
                                      onChange={(e) => updateEnsemble(ensemble.id, { website: e.target.value })}
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`ensemble-location-${ensemble.id}`}>Location</Label>
                                    <Input
                                      id={`ensemble-location-${ensemble.id}`}
                                      value={ensemble.location}
                                      onChange={(e) => updateEnsemble(ensemble.id, { location: e.target.value })}
                                    />
                                  </div>
                                </div>

                                <div>
                                  <Label htmlFor={`ensemble-description-${ensemble.id}`}>Description</Label>
                                  <Textarea
                                    id={`ensemble-description-${ensemble.id}`}
                                    value={ensemble.description}
                                    onChange={(e) => updateEnsemble(ensemble.id, { description: e.target.value })}
                                    rows={3}
                                  />
                                </div>
                              </CardContent>
                            )}
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="flex space-x-4 pt-6 border-t">
                    <Button type="submit" className="flex-1" disabled={isSaving}>
                      {isSaving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving…
                        </>
                      ) : isEditMode ? (
                        "Update Organization & Ensembles"
                      ) : (
                        "Create Organization & Ensembles"
                      )}
                    </Button>
                    {isEditMode && (
                      <Button 
                        type="button" 
                        variant="destructive" 
                        onClick={handleDelete}
                        className="flex-1"
                      >
                        Delete Organization
                      </Button>
                    )}
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={resetForm}
                      className="flex-1"
                      disabled={isSaving}
                    >
                      Reset Form
                    </Button>
                  </div>
                </>
              )}
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-md mx-4">
            <CardHeader>
              <CardTitle>Confirm Changes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                Are you sure you want to {isEditMode ? "update" : "create"} the organization "{orgForm.name}" and its {ensembles.length} ensemble{ensembles.length !== 1 ? 's' : ''}?
              </p>
              <div className="flex space-x-4">
                <Button 
                  onClick={confirmSubmit}
                  className="flex-1"
                >
                  Yes, {isEditMode ? "Update" : "Create"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowConfirmDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-md mx-4">
            <CardHeader>
              <CardTitle>Confirm Deletion</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-red-600">
                <strong>Warning:</strong> This action cannot be undone.
              </p>
              <p className="mb-4">
                Are you sure you want to delete the organization "{orgForm.name}" and all its {ensembles.length} ensemble{ensembles.length !== 1 ? 's' : ''}?
              </p>
              <div className="flex space-x-4">
                <Button 
                  variant="destructive"
                  onClick={confirmDelete}
                  className="flex-1"
                >
                  Yes, Delete
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowDeleteDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Footer />
    </div>
  );
}