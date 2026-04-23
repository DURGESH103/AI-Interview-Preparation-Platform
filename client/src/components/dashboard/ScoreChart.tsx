"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";

interface ScoreChartProps {
  data: { date: string; score: number; type: string }[];
}

export default function ScoreChart({ data }: ScoreChartProps) {
  const formatted = data
    .slice()
    .reverse()
    .map((d) => ({ ...d, date: format(new Date(d.date), "MMM d") }));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-white mb-4">Score Over Time</h3>
      {formatted.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-zinc-500 text-sm">
          Complete interviews to see your progress
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={formatted}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 10]} tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: "#18181b", border: "1px solid #3f3f46", borderRadius: "8px" }}
              labelStyle={{ color: "#a1a1aa" }}
              itemStyle={{ color: "#a78bfa" }}
            />
            <Line type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={2} dot={{ fill: "#7c3aed", r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
