"use client";
import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StudyPlan } from "@/types";
import api from "@/lib/api";
import { toast } from "sonner";
import { Loader2, BookOpen, CheckCircle, Circle, Sparkles, ExternalLink, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export default function StudyPlanPage() {
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api.get("/study-plan/active")
      .then(({ data }) => setPlan(data))
      .finally(() => setLoading(false));
  }, []);

  const generatePlan = async () => {
    setGenerating(true);
    try {
      const { data } = await api.post("/study-plan/generate", {});
      setPlan(data);
      toast.success("Study plan generated!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to generate plan");
    } finally {
      setGenerating(false);
    }
  };

  const markComplete = async (dayNumber: number) => {
    if (!plan) return;
    try {
      const { data } = await api.patch(`/study-plan/${plan._id}/day/${dayNumber}/complete`);
      setPlan(data);
      toast.success(`Day ${dayNumber} completed!`);
    } catch {
      toast.error("Failed to mark complete");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Study Plan</h1>
            <p className="text-zinc-400 text-sm">AI-generated personalized preparation plan</p>
          </div>
          <Button onClick={generatePlan} disabled={generating} className="bg-violet-600 hover:bg-violet-700">
            {generating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {plan ? "Regenerate Plan" : "Generate Plan"}
          </Button>
        </div>

        {!plan ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center">
            <BookOpen className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-white mb-2">No Active Study Plan</h2>
            <p className="text-zinc-400 text-sm max-w-sm mx-auto mb-6">
              Complete some interviews first, then generate a personalized 7-day plan based on your weak areas.
            </p>
            <Button onClick={generatePlan} disabled={generating} className="bg-violet-600 hover:bg-violet-700">
              {generating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
              Generate My Plan
            </Button>
          </div>
        ) : (
          <>
            {/* Plan Header */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="font-semibold text-white">{plan.title}</h2>
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {plan.weakAreas.map((area) => (
                      <Badge key={area} className="bg-red-500/10 text-red-400 border-red-500/20 text-xs capitalize">
                        {area.replace("-", " ")}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-violet-400">{plan.completionPercentage}%</p>
                  <p className="text-xs text-zinc-400">Complete</p>
                </div>
              </div>
              <Progress value={plan.completionPercentage} className="h-2" />
            </div>

            {/* Days */}
            <div className="space-y-3">
              {plan.days.map((day) => (
                <div
                  key={day.day}
                  className={cn(
                    "bg-zinc-900 border rounded-xl p-5 transition-colors",
                    day.completed ? "border-emerald-500/30" : "border-zinc-800"
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0", day.completed ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-400")}>
                        {day.day}
                      </div>
                      <div>
                        <h3 className="font-medium text-white capitalize">{day.topic.replace("-", " ")}</h3>
                        <p className="text-xs text-zinc-400 mt-0.5">{day.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {day.estimatedHours && (
                        <span className="text-xs text-zinc-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />{day.estimatedHours}h
                        </span>
                      )}
                      <Button
                        size="sm"
                        variant={day.completed ? "ghost" : "outline"}
                        onClick={() => !day.completed && markComplete(day.day)}
                        disabled={day.completed}
                        className={cn("h-7 text-xs", day.completed ? "text-emerald-400" : "border-zinc-700 text-zinc-300 hover:text-white")}
                      >
                        {day.completed ? <CheckCircle className="w-3 h-3 mr-1" /> : <Circle className="w-3 h-3 mr-1" />}
                        {day.completed ? "Done" : "Mark Done"}
                      </Button>
                    </div>
                  </div>

                  {day.problems?.length > 0 && (
                    <div className="flex gap-2 flex-wrap mt-2">
                      {day.problems.map((problem) => (
                        <Badge key={problem._id} className={cn("text-xs border-0", problem.difficulty === "easy" ? "bg-emerald-500/10 text-emerald-400" : problem.difficulty === "medium" ? "bg-yellow-500/10 text-yellow-400" : "bg-red-500/10 text-red-400")}>
                          {problem.title}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {day.resources?.length > 0 && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                      {day.resources.map((r, i) => (
                        <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
                          <ExternalLink className="w-3 h-3" />{r.title}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
