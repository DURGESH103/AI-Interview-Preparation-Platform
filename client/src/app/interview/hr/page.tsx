"use client";
import { useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import HRInterview from "@/components/interview/HRInterview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { HREvaluation } from "@/types";
import api from "@/lib/api";
import { toast } from "sonner";
import { Mic, CheckCircle, TrendingUp, MessageSquare, Loader2, Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface EvalHistory {
  question: string;
  evaluation: HREvaluation;
}

export default function HRInterviewPage() {
  const [interview, setInterview] = useState<{ _id: string } | null>(null);
  const [evaluations, setEvaluations] = useState<EvalHistory[]>([]);
  const [starting, setStarting] = useState(false);
  const [completing, setCompleting] = useState(false);

  const startInterview = async () => {
    setStarting(true);
    try {
      const { data } = await api.post("/interviews/start", { type: "hr" });
      setInterview(data);
      setEvaluations([]);
    } catch {
      toast.error("Failed to start interview");
    } finally {
      setStarting(false);
    }
  };

  const handleEvaluated = (evaluation: HREvaluation, question: string) => {
    setEvaluations((prev) => [...prev, { question, evaluation }]);
  };

  const handleComplete = async () => {
    if (!interview) return;
    setCompleting(true);
    try {
      await api.patch(`/interviews/${interview._id}/complete`);
      toast.success("Interview completed! Check analytics for results.");
      setInterview(null);
    } catch {
      toast.error("Failed to complete interview");
    } finally {
      setCompleting(false);
    }
  };

  const avgScore = evaluations.length
    ? evaluations.reduce((a, b) => a + b.evaluation.score, 0) / evaluations.length
    : 0;

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">HR Interview</h1>
            <p className="text-zinc-400 text-sm">AI-powered behavioral interview with voice support</p>
          </div>
          <div className="flex gap-3">
            {!interview ? (
              <Button onClick={startInterview} disabled={starting} className="bg-violet-600 hover:bg-violet-700">
                {starting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                Start HR Interview
              </Button>
            ) : (
              <Button onClick={handleComplete} disabled={completing} className="bg-emerald-600 hover:bg-emerald-700">
                {completing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                End Interview
              </Button>
            )}
          </div>
        </div>

        {!interview ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center">
            <div className="w-16 h-16 bg-violet-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mic className="w-8 h-8 text-violet-400" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">Ready for your HR Interview?</h2>
            <p className="text-zinc-400 text-sm max-w-md mx-auto mb-6">
              Our AI interviewer will ask behavioral questions and evaluate your confidence, clarity, and content quality in real-time.
            </p>
            <div className="flex justify-center gap-4 text-sm text-zinc-400 mb-8">
              {["Voice or text input", "Real-time AI evaluation", "Confidence scoring", "Improvement tips"].map((f) => (
                <div key={f} className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />{f}
                </div>
              ))}
            </div>
            <Button onClick={startInterview} disabled={starting} size="lg" className="bg-violet-600 hover:bg-violet-700">
              {starting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Play className="w-4 h-4 mr-2" />}
              Start Interview
            </Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_380px] gap-4 h-[calc(100vh-180px)]">
            {/* Chat */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col overflow-hidden">
              <HRInterview
                interviewId={interview._id}
                onEvaluated={handleEvaluated}
              />
            </div>

            {/* Scores Panel */}
            <div className="overflow-y-auto space-y-4">
              {/* Live Score */}
              {evaluations.length > 0 && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-violet-400" /> Live Performance
                  </h3>
                  <div className="text-center mb-4">
                    <div className={cn("text-4xl font-bold", avgScore >= 7 ? "text-emerald-400" : avgScore >= 5 ? "text-yellow-400" : "text-red-400")}>
                      {avgScore.toFixed(1)}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">Average Score / 10</p>
                  </div>
                  <div className="space-y-2">
                    {["confidenceScore", "clarityScore", "contentScore"].map((key) => {
                      const avg = evaluations.reduce((a, b) => a + (b.evaluation[key as keyof HREvaluation] as number || 0), 0) / evaluations.length;
                      const label = key.replace("Score", "").replace(/([A-Z])/g, " $1").trim();
                      return (
                        <div key={key}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-zinc-400 capitalize">{label}</span>
                            <span className="text-white">{avg.toFixed(1)}/10</span>
                          </div>
                          <Progress value={avg * 10} className="h-1.5" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Question History */}
              {evaluations.map(({ question, evaluation }, i) => (
                <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-zinc-300 line-clamp-2">{question}</p>
                    </div>
                    <Badge className={cn("text-xs border-0 ml-2 flex-shrink-0", evaluation.score >= 7 ? "bg-emerald-500/20 text-emerald-400" : evaluation.score >= 5 ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400")}>
                      {evaluation.score}/10
                    </Badge>
                  </div>
                  {evaluation.feedback && (
                    <p className="text-xs text-zinc-500 mt-2 line-clamp-3">{evaluation.feedback}</p>
                  )}
                  {evaluation.suggestions?.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {evaluation.suggestions.slice(0, 2).map((s, j) => (
                        <p key={j} className="text-xs text-yellow-400/80">→ {s}</p>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {evaluations.length === 0 && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center">
                  <p className="text-sm text-zinc-500">Answer questions to see your scores here</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
