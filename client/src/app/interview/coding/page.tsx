"use client";
import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import CodeEditor from "@/components/interview/CodeEditor";
import EvaluationPanel from "@/components/interview/EvaluationPanel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Question, Interview, CodeEvaluation } from "@/types";
import api from "@/lib/api";
import { toast } from "sonner";
import { Loader2, ChevronLeft, ChevronRight, CheckCircle, Building2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const COMPANIES = ["All", "Google", "Amazon", "Microsoft"];
const DIFFICULTIES = ["all", "easy", "medium", "hard"];

const difficultyColor = {
  easy: "bg-emerald-500/20 text-emerald-400",
  medium: "bg-yellow-500/20 text-yellow-400",
  hard: "bg-red-500/20 text-red-400",
};

export default function CodingInterviewPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [interview, setInterview] = useState<Interview | null>(null);
  const [evaluation, setEvaluation] = useState<CodeEvaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState("All");
  const [difficulty, setDifficulty] = useState("all");
  const [completing, setCompleting] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { type: "coding", limit: "10" };
      if (company !== "All") params.company = company;
      if (difficulty !== "all") params.difficulty = difficulty;
      const { data } = await api.get("/questions", { params });
      setQuestions(data.questions);
    } catch {
      toast.error("Failed to load questions");
    } finally {
      setLoading(false);
    }
  };

  const startInterview = async () => {
    if (!questions.length) return;
    try {
      const { data } = await api.post("/interviews/start", {
        type: "coding",
        company: company !== "All" ? company : undefined,
        questionIds: questions.slice(0, 5).map((q) => q._id),
      });
      setInterview(data);
      setCurrentIndex(0);
      setEvaluation(null);
      toast.success("Interview started!");
    } catch {
      toast.error("Failed to start interview");
    }
  };

  const handleComplete = async () => {
    if (!interview) return;
    setCompleting(true);
    try {
      await api.patch(`/interviews/${interview._id}/complete`);
      toast.success("Interview completed! Check analytics for your results.");
      setInterview(null);
    } catch {
      toast.error("Failed to complete interview");
    } finally {
      setCompleting(false);
    }
  };

  useEffect(() => { fetchQuestions(); }, [company, difficulty]);

  const currentQuestion = interview ? interview.questions[currentIndex] : questions[currentIndex];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Coding Interview</h1>
            <p className="text-zinc-400 text-sm">Practice with AI-powered evaluation</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={company} onValueChange={setCompany}>
              <SelectTrigger className="w-36 bg-zinc-800 border-zinc-700 text-white h-8 text-xs">
                <Building2 className="w-3 h-3 mr-1" /><SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700">
                {COMPANIES.map((c) => <SelectItem key={c} value={c} className="text-white text-xs">{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={difficulty} onValueChange={setDifficulty}>
              <SelectTrigger className="w-28 bg-zinc-800 border-zinc-700 text-white h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700">
                {DIFFICULTIES.map((d) => <SelectItem key={d} value={d} className="text-white text-xs capitalize">{d}</SelectItem>)}
              </SelectContent>
            </Select>
            {!interview ? (
              <Button size="sm" onClick={startInterview} disabled={loading || !questions.length} className="bg-violet-600 hover:bg-violet-700 h-8 text-xs">
                Start Interview
              </Button>
            ) : (
              <Button size="sm" onClick={handleComplete} disabled={completing} className="bg-emerald-600 hover:bg-emerald-700 h-8 text-xs">
                {completing ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <CheckCircle className="w-3 h-3 mr-1" />}
                Complete
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-6 h-6 animate-spin text-violet-500" />
          </div>
        ) : !currentQuestion ? (
          <div className="text-center py-20 text-zinc-500">No questions found for selected filters</div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_420px] gap-4 h-[calc(100vh-180px)]">
            {/* Left: Question + Editor */}
            <div className="flex flex-col gap-4 overflow-hidden">
              {/* Question Panel */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex-shrink-0">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-semibold text-white">{currentQuestion.title}</h2>
                    <Badge className={cn("text-xs border-0", difficultyColor[currentQuestion.difficulty])}>
                      {currentQuestion.difficulty}
                    </Badge>
                    <Badge className="bg-zinc-700 text-zinc-300 text-xs border-0 capitalize">
                      {currentQuestion.topic?.replace("-", " ")}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => { setCurrentIndex(Math.max(0, currentIndex - 1)); setEvaluation(null); }}
                      disabled={currentIndex === 0}
                      className="h-7 w-7 p-0 text-zinc-400"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-xs text-zinc-400">
                      {currentIndex + 1}/{interview ? interview.questions.length : questions.length}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => { setCurrentIndex(Math.min((interview ? interview.questions.length : questions.length) - 1, currentIndex + 1)); setEvaluation(null); }}
                      disabled={currentIndex === (interview ? interview.questions.length : questions.length) - 1}
                      className="h-7 w-7 p-0 text-zinc-400"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">{currentQuestion.description}</p>
                {currentQuestion.companies?.length > 0 && (
                  <div className="flex gap-1 mt-3 flex-wrap">
                    {currentQuestion.companies.map((c) => (
                      <Badge key={c} className="bg-zinc-800 text-zinc-400 text-xs border-zinc-700">{c}</Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Editor */}
              <div className="flex-1 overflow-hidden">
                {interview ? (
                  <CodeEditor
                    question={currentQuestion}
                    interviewId={interview._id}
                    onEvaluated={setEvaluation}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center bg-zinc-900 border border-zinc-800 rounded-xl">
                    <div className="text-center">
                      <p className="text-zinc-400 text-sm mb-3">Start an interview to enable code submission</p>
                      <Button size="sm" onClick={startInterview} className="bg-violet-600 hover:bg-violet-700 text-xs">
                        Start Interview
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Evaluation */}
            <div className="overflow-y-auto">
              {evaluation ? (
                <EvaluationPanel evaluation={evaluation} />
              ) : (
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 h-full flex items-center justify-center">
                  <div className="text-center text-zinc-500">
                    <Clock className="w-8 h-8 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">Submit your code to get AI evaluation</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
