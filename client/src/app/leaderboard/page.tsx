"use client";
import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Loader2, Trophy, Flame, Medal } from "lucide-react";
import { cn } from "@/lib/utils";

interface LeaderboardEntry {
  _id: string;
  user: { name: string; avatar: string; streak: number };
  avgScore: number;
  totalInterviews: number;
}

const rankColors = ["text-yellow-400", "text-zinc-300", "text-orange-400"];
const rankIcons = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    api.get("/analytics/leaderboard")
      .then(({ data }) => setData(data))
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
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <Trophy className="w-10 h-10 text-yellow-400 mx-auto mb-2" />
          <h1 className="text-xl font-bold text-white">Leaderboard</h1>
          <p className="text-zinc-400 text-sm">Top performers this week</p>
        </div>

        {/* Top 3 */}
        {data.length >= 3 && (
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[data[1], data[0], data[2]].map((entry, i) => {
              const actualRank = i === 0 ? 2 : i === 1 ? 1 : 3;
              return (
                <div key={entry._id} className={cn("bg-zinc-900 border rounded-xl p-4 text-center", actualRank === 1 ? "border-yellow-500/40 bg-yellow-500/5" : "border-zinc-800")}>
                  <div className="text-2xl mb-2">{rankIcons[actualRank - 1]}</div>
                  <Avatar className="w-10 h-10 mx-auto mb-2">
                    <AvatarFallback className="bg-violet-600 text-white text-xs">
                      {entry.user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-xs font-medium text-white truncate">{entry.user.name}</p>
                  <p className={cn("text-lg font-bold mt-1", rankColors[actualRank - 1])}>{entry.avgScore}</p>
                  <p className="text-xs text-zinc-500">avg score</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Full List */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          {data.map((entry, index) => {
            const isCurrentUser = entry.user.name === user?.name;
            return (
              <div
                key={entry._id}
                className={cn(
                  "flex items-center gap-4 px-5 py-3.5 border-b border-zinc-800 last:border-0 transition-colors",
                  isCurrentUser ? "bg-violet-500/5 border-violet-500/20" : "hover:bg-zinc-800/50"
                )}
              >
                <span className={cn("w-6 text-sm font-bold text-center", index < 3 ? rankColors[index] : "text-zinc-500")}>
                  {index < 3 ? rankIcons[index] : index + 1}
                </span>
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-violet-600 text-white text-xs">
                    {entry.user.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white truncate">{entry.user.name}</p>
                    {isCurrentUser && <Badge className="bg-violet-500/20 text-violet-400 border-0 text-xs">You</Badge>}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Flame className="w-3 h-3 text-orange-400" />
                    <span className="text-xs text-zinc-500">{entry.user.streak} day streak</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{entry.avgScore}</p>
                  <p className="text-xs text-zinc-500">{entry.totalInterviews} interviews</p>
                </div>
              </div>
            );
          })}
          {data.length === 0 && (
            <div className="text-center py-12 text-zinc-500 text-sm">
              No data yet. Complete interviews to appear on the leaderboard!
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
