"use client";
import { useState, useRef } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import { toast } from "sonner";
import { Loader2, Upload, X, Plus, FileText, CheckCircle } from "lucide-react";

export default function ProfilePage() {
  const { user, updateProfile } = useAuthStore();
  const [form, setForm] = useState({
    name: user?.name || "",
    currentRole: user?.currentRole || "",
    experienceLevel: user?.experienceLevel || "fresher",
  });
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>(user?.skills || []);
  const [companies, setCompanies] = useState<string[]>(user?.targetCompanies || []);
  const [companyInput, setCompanyInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [resumeAnalysis, setResumeAnalysis] = useState<any>(null);
  const [analyzingResume, setAnalyzingResume] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ ...form, skills, targetCompanies: companies });
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const addCompany = () => {
    if (companyInput.trim() && !companies.includes(companyInput.trim())) {
      setCompanies([...companies, companyInput.trim()]);
      setCompanyInput("");
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalyzingResume(true);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      const { data } = await api.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResumeAnalysis(data);
      toast.success("Resume analyzed!");
    } catch {
      toast.error("Failed to analyze resume");
    } finally {
      setAnalyzingResume(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl font-bold text-white">Profile</h1>
          <p className="text-zinc-400 text-sm">Manage your account and preferences</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-zinc-300 text-sm">Full Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 bg-zinc-800 border-zinc-700 text-white" />
            </div>
            <div>
              <Label className="text-zinc-300 text-sm">Current Role</Label>
              <Input value={form.currentRole} onChange={(e) => setForm({ ...form, currentRole: e.target.value })} placeholder="e.g. Software Engineer" className="mt-1 bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500" />
            </div>
          </div>

          <div>
            <Label className="text-zinc-300 text-sm">Experience Level</Label>
            <Select value={form.experienceLevel} onValueChange={(v) => setForm({ ...form, experienceLevel: v })}>
              <SelectTrigger className="mt-1 bg-zinc-800 border-zinc-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700">
                {["fresher", "junior", "mid", "senior"].map((l) => (
                  <SelectItem key={l} value={l} className="text-white capitalize">{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Skills */}
          <div>
            <Label className="text-zinc-300 text-sm">Skills</Label>
            <div className="flex gap-2 mt-1">
              <Input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSkill()} placeholder="Add a skill..." className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500" />
              <Button size="sm" onClick={addSkill} variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white px-3">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {skills.map((skill) => (
                <Badge key={skill} className="bg-violet-500/10 text-violet-300 border-violet-500/20 text-xs">
                  {skill}
                  <button onClick={() => setSkills(skills.filter((s) => s !== skill))} className="ml-1.5 hover:text-white">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Target Companies */}
          <div>
            <Label className="text-zinc-300 text-sm">Target Companies</Label>
            <div className="flex gap-2 mt-1">
              <Input value={companyInput} onChange={(e) => setCompanyInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addCompany()} placeholder="e.g. Google, Amazon..." className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500" />
              <Button size="sm" onClick={addCompany} variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white px-3">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {companies.map((c) => (
                <Badge key={c} className="bg-blue-500/10 text-blue-300 border-blue-500/20 text-xs">
                  {c}
                  <button onClick={() => setCompanies(companies.filter((x) => x !== c))} className="ml-1.5 hover:text-white">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full bg-violet-600 hover:bg-violet-700">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Changes
          </Button>
        </div>

        {/* Resume Analysis */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h3 className="font-semibold text-white mb-1">Resume Analysis</h3>
          <p className="text-zinc-400 text-sm mb-4">Upload your resume for AI-powered feedback</p>

          <input ref={fileRef} type="file" accept=".txt,.pdf" onChange={handleResumeUpload} className="hidden" />
          <Button onClick={() => fileRef.current?.click()} disabled={analyzingResume} variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white">
            {analyzingResume ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
            {analyzingResume ? "Analyzing..." : "Upload Resume (.txt)"}
          </Button>

          {resumeAnalysis && (
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold text-violet-400">{resumeAnalysis.overallScore}/10</p>
                  <p className="text-xs text-zinc-400">Overall Score</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-emerald-400">{resumeAnalysis.atsScore}</p>
                  <p className="text-xs text-zinc-400">ATS Score</p>
                </div>
              </div>
              <p className="text-sm text-zinc-300">{resumeAnalysis.summary}</p>
              {resumeAnalysis.improvements?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-yellow-400 mb-2">Improvements</p>
                  {resumeAnalysis.improvements.map((imp: string, i: number) => (
                    <p key={i} className="text-xs text-zinc-400">→ {imp}</p>
                  ))}
                </div>
              )}
              {resumeAnalysis.missingKeywords?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-red-400 mb-2">Missing Keywords</p>
                  <div className="flex flex-wrap gap-1">
                    {resumeAnalysis.missingKeywords.map((kw: string) => (
                      <Badge key={kw} className="bg-red-500/10 text-red-400 border-red-500/20 text-xs">{kw}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
