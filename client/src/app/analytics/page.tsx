"use client";
import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import ScoreChart from "@/components/dashboard/ScoreChart";
import TopicHeatmap from "@/components/dashboard/TopicHeatmap";
import { Badge } from "@/components/ui/badge";
import { DashboardStats, Interview } from "@/types";
import api from "@/lib/api";
import { Loader2, Code2, Mic, Calendar, Clock } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [history, setHistory] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/analytics/dashboard"),
      api.get("/interviews/history?limit=20"),
    ]).then(([statsRes, historyRes]) => {
      setStats(statsRes.data);
      setHistory(historyRes.data.interviews);
    }).finally(() => setLoading(false));
  }, []);

  const radarData = stats?.heatmapData?.slice(0, 8).map((d) => ({
    topic: d.topic.replace("-", " "),
    score: d.score,
  })) || [];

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
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl font-bold text-white">Analytics</h1>
          <p className="text-zinc-400 text-sm">Track your performance and identify areas to improve</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <ScoreChart data={stats?.scoreOverTime || []} />

          {/* Radar Chart */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Skill Radar</h3>
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#27272a" />
                  <PolarAngleAxis dataKey="topic" tick={{ fill: "#71717a", fontSize: 10 }} />
                  <Radar dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} />
                  <Tooltip contentStyle={{ backgroundColor: "#18181b", border: "1px solid #3f3f46", borderRadius: "8px" }} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-zinc-500 text-sm">
                Complete interviews to see skill radar
              </div>
            )}
          </div>
        </div>

        <TopicHeatmap data={stats?.heatmapData || []} />

        {/* Interview History */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Interview History</h3>
          {history.length === 0 ? (
            <p className="text-sm text-zinc-500 text-center py-8">No completed interviews yet</p>
          ) : (
            <div className="space-y-2">
              {history.map((interview) => (
                <div key={interview._id} className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", interview.type === "coding" ? "bg-violet-500/10" : "bg-blue-500/10")}>
                      {interview.type === "coding" ? <Code2 className="w-4 h-4 text-violet-400" /> : <Mic className="w-4 h-4 text-blue-400" />}
                    </div>
                    <div>
                      <p className="text-sm text-white capitalize">{interview.type} Interview {interview.company && `– ${interview.company}`}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-zinc-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />{format(new Date(interview.createdAt), "MMM d, yyyy")}
                        </span>
                        {interview.duration > 0 && (
                          <span className="text-xs text-zinc-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />{interview.duration}m
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={cn("text-xs border-0", interview.status === "completed" ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-700 text-zinc-400")}>
                      {interview.status}
                    </Badge>
                    {interview.overallScore > 0 && (
                      <Badge className={cn("text-xs border-0", interview.overallScore >= 7 ? "bg-emerald-500/20 text-emerald-400" : interview.overallScore >= 5 ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400")}>
                        {interview.overallScore}/10
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
