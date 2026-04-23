"use client";
import { CodeEvaluation } from "@/types";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Lightbulb, Clock, Database } from "lucide-react";
import { cn } from "@/lib/utils";

interface EvaluationPanelProps {
  evaluation: CodeEvaluation;
}

function ScoreRing({ score }: { score: number }) {
  const color = score >= 8 ? "text-emerald-400" : score >= 6 ? "text-yellow-400" : "text-red-400";
  return (
    <div className="flex flex-col items-center">
      <div className={cn("text-4xl font-bold", color)}>{score.toFixed(1)}</div>
      <div className="text-xs text-zinc-400">/ 10</div>
    </div>
  );
}

export default function EvaluationPanel({ evaluation }: EvaluationPanelProps) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white">AI Evaluation</h3>
        <ScoreRing score={evaluation.score} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-zinc-800 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 mb-1">
            <Clock className="w-3 h-3" /> Time Complexity
          </div>
          <Badge variant="outline" className="border-violet-500/50 text-violet-300 text-xs">
            {evaluation.timeComplexity}
          </Badge>
        </div>
        <div className="bg-zinc-800 rounded-lg p-3">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 mb-1">
            <Database className="w-3 h-3" /> Space Complexity
          </div>
          <Badge variant="outline" className="border-blue-500/50 text-blue-300 text-xs">
            {evaluation.spaceComplexity}
          </Badge>
        </div>
      </div>

      <div>
        <p className="text-xs text-zinc-400 mb-2">Correctness</p>
        <Progress value={evaluation.correctness * 10} className="h-1.5" />
        <p className="text-xs text-zinc-500 mt-1">{evaluation.correctness}/10</p>
      </div>

      {evaluation.strengths?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-emerald-400 mb-2 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Strengths
          </p>
          <ul className="space-y-1">
            {evaluation.strengths.map((s, i) => (
              <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                <span className="text-emerald-500 mt-0.5">•</span>{s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {evaluation.weaknesses?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-red-400 mb-2 flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Weaknesses
          </p>
          <ul className="space-y-1">
            {evaluation.weaknesses.map((w, i) => (
              <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>{w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {evaluation.suggestions?.length > 0 && (
        <div>
          <p className="text-xs font-medium text-yellow-400 mb-2 flex items-center gap-1">
            <Lightbulb className="w-3 h-3" /> Suggestions
          </p>
          <ul className="space-y-1">
            {evaluation.suggestions.map((s, i) => (
              <li key={i} className="text-xs text-zinc-300 flex items-start gap-2">
                <span className="text-yellow-500 mt-0.5">→</span>{s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {evaluation.overallFeedback && (
        <div className="bg-violet-500/10 border border-violet-500/20 rounded-lg p-3">
          <p className="text-xs text-violet-300">{evaluation.overallFeedback}</p>
        </div>
      )}
    </div>
  );
}
