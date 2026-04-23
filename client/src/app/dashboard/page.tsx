"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AppLayout from "@/components/layout/AppLayout";
import StatCard from "@/components/dashboard/StatCard";
import ScoreChart from "@/components/dashboard/ScoreChart";
import TopicHeatmap from "@/components/dashboard/TopicHeatmap";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/authStore";
import { DashboardStats } from "@/types";
import api from "@/lib/api";
import {
  BarChart3, Code2, Mic, Flame, Trophy, ArrowRight,
  TrendingUp, AlertTriangle, Loader2,
} from "lucide-react";
import { format } from "date-fns";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/analytics/dashboard")
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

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
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p className="text-zinc-400 text-sm mt-1">Ready to crush your next interview?</p>
          </div>
          <div className="flex gap-3">
            <Link href="/interview/coding">
              <Button size="sm" className="bg-violet-600 hover:bg-violet-700">
                <Code2 className="w-4 h-4 mr-2" /> Coding Interview
              </Button>
            </Link>
            <Link href="/interview/hr">
              <Button size="sm" variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white">
                <Mic className="w-4 h-4 mr-2" /> HR Interview
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Interviews" value={stats?.totalInterviews || 0} icon={BarChart3} color="violet" />
          <StatCard title="Average Score" value={`${stats?.averageScore || 0}/10`} icon={TrendingUp} color="emerald" />
          <StatCard title="Day Streak" value={user?.streak || 0} subtitle="Keep it up!" icon={Flame} color="orange" />
          <StatCard title="Weak Areas" value={stats?.weakAreas?.length || 0} subtitle="Topics to improve" icon={AlertTriangle} color="blue" />
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          <ScoreChart data={stats?.scoreOverTime || []} />
          <TopicHeatmap data={stats?.heatmapData || []} />
        </div>

        {/* Weak Areas + Recent Interviews */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Weak Areas */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white text-sm">Weak Areas</h3>
              <Link href="/study-plan">
                <Button size="sm" variant="ghost" className="text-violet-400 hover:text-violet-300 h-7 text-xs">
                  Generate Plan <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
            {stats?.weakAreas?.length ? (
              <div className="space-y-3">
                {stats.weakAreas.map(({ topic, avgScore, count }) => (
                  <div key={topic} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-white capitalize">{topic.replace("-", " ")}</p>
                      <p className="text-xs text-zinc-500">{count} attempts</p>
                    </div>
                    <Badge className={`text-xs ${avgScore < 4 ? "bg-red-500/20 text-red-400" : "bg-orange-500/20 text-orange-400"} border-0`}>
                      {avgScore}/10
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-zinc-500">Complete interviews to identify weak areas</p>
            )}
          </div>

          {/* Recent Interviews */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white text-sm">Recent Interviews</h3>
              <Link href="/analytics">
                <Button size="sm" variant="ghost" className="text-violet-400 hover:text-violet-300 h-7 text-xs">
                  View All <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </div>
            {stats?.recentInterviews?.length ? (
              <div className="space-y-3">
                {stats.recentInterviews.slice(0, 5).map((interview) => (
                  <div key={interview._id} className="flex items-center justify-between py-2 border-b border-zinc-800 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${interview.type === "coding" ? "bg-violet-500/10" : "bg-blue-500/10"}`}>
                        {interview.type === "coding" ? <Code2 className="w-4 h-4 text-violet-400" /> : <Mic className="w-4 h-4 text-blue-400" />}
                      </div>
                      <div>
                        <p className="text-sm text-white capitalize">{interview.type} Interview</p>
                        <p className="text-xs text-zinc-500">{format(new Date(interview.createdAt), "MMM d, yyyy")}</p>
                      </div>
                    </div>
                    <Badge className={`text-xs border-0 ${interview.overallScore >= 7 ? "bg-emerald-500/20 text-emerald-400" : interview.overallScore >= 5 ? "bg-yellow-500/20 text-yellow-400" : "bg-red-500/20 text-red-400"}`}>
                      {interview.overallScore}/10
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-zinc-500 mb-3">No interviews yet</p>
                <Link href="/interview/coding">
                  <Button size="sm" className="bg-violet-600 hover:bg-violet-700 text-xs">Start First Interview</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
