"use client";
import { cn } from "@/lib/utils";

const DSA_TOPICS = [
  "arrays", "strings", "linked-list", "trees", "graphs",
  "dynamic-programming", "recursion", "sorting", "searching",
  "hashing", "stack-queue", "greedy", "backtracking", "math",
];

interface HeatmapProps {
  data: { topic: string; score: number; count: number }[];
}

function getColor(score: number | undefined) {
  if (!score) return "bg-zinc-800";
  if (score >= 8) return "bg-emerald-500";
  if (score >= 6) return "bg-yellow-500";
  if (score >= 4) return "bg-orange-500";
  return "bg-red-500";
}

export default function TopicHeatmap({ data }: HeatmapProps) {
  const scoreMap = Object.fromEntries(data.map((d) => [d.topic, d]));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Topic Performance Heatmap</h3>
      <div className="grid grid-cols-4 gap-2">
        {DSA_TOPICS.map((topic) => {
          const item = scoreMap[topic];
          return (
            <div
              key={topic}
              className={cn("rounded-lg p-2 text-center cursor-default group relative", getColor(item?.score))}
              title={item ? `${topic}: ${item.score}/10 (${item.count} attempts)` : `${topic}: No data`}
            >
              <p className="text-xs font-medium text-white/90 truncate capitalize">
                {topic.replace("-", " ")}
              </p>
              {item && (
                <p className="text-xs text-white/70">{item.score}/10</p>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-3 mt-4 text-xs text-zinc-400">
        <span>Score:</span>
        {[
          { label: "≥8", color: "bg-emerald-500" },
          { label: "6-8", color: "bg-yellow-500" },
          { label: "4-6", color: "bg-orange-500" },
          { label: "<4", color: "bg-red-500" },
          { label: "None", color: "bg-zinc-800" },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1">
            <div className={cn("w-3 h-3 rounded", color)} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
