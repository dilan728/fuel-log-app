"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

interface DayData {
  date: string;
  label: string;
  calories: number;
  protein: number;
}

interface Goals {
  calories: number;
  protein: number;
}

export default function HistoryPage() {
  const [data, setData] = useState<DayData[]>([]);
  const [goals, setGoals] = useState<Goals>({ calories: 2000, protein: 150 });
  const [view, setView] = useState<"calories" | "protein">("calories");

  useEffect(() => {
    fetch("/api/history").then((r) => r.json()).then(setData);
    fetch("/api/goals").then((r) => r.json()).then(setGoals);
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white px-4 py-8">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="text-neutral-500 hover:text-white transition-colors text-sm">← Back</Link>
          <h1 className="text-2xl font-bold tracking-tight">Last 7 Days</h1>
        </div>

        {/* Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setView("calories")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === "calories" ? "bg-orange-400 text-black" : "bg-[#1a1a1a] text-neutral-400 border border-[#2a2a2a]"}`}
          >
            Calories
          </button>
          <button
            onClick={() => setView("protein")}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === "protein" ? "bg-cyan-400 text-black" : "bg-[#1a1a1a] text-neutral-400 border border-[#2a2a2a]"}`}
          >
            Protein
          </button>
        </div>

        {/* Chart */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5 mb-6">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data} barSize={28}>
              <XAxis
                dataKey="label"
                tick={{ fill: "#666", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, color: "#fff" }}
                cursor={{ fill: "#ffffff08" }}
                formatter={(val: number) => view === "calories" ? [`${val} kcal`, "Calories"] : [`${val}g`, "Protein"]}
              />
              <Bar dataKey={view} radius={[6, 6, 0, 0]}>
                {data.map((entry) => (
                  <Cell
                    key={entry.date}
                    fill={
                      entry.date === today
                        ? view === "calories" ? "#f97316" : "#22d3ee"
                        : view === "calories" ? "#7c3619" : "#0e5f6e"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-neutral-600 text-center mt-2">Brighter bar = today</p>
        </div>

        {/* Daily breakdown */}
        <div className="flex flex-col gap-2">
          {[...data].reverse().map((day) => {
            const calPct = Math.min(100, (day.calories / goals.calories) * 100);
            const protPct = Math.min(100, (day.protein / goals.protein) * 100);
            const isToday = day.date === today;
            return (
              <div key={day.date} className={`bg-[#1a1a1a] border rounded-xl px-4 py-3 ${isToday ? "border-orange-400/30" : "border-[#2a2a2a]"}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">{isToday ? "Today" : day.label}</span>
                  <div className="flex gap-3">
                    <span className="text-orange-400 text-sm font-semibold">{day.calories} kcal</span>
                    <span className="text-cyan-400 text-sm font-semibold">{day.protein}g</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 h-1 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div className="h-full bg-orange-400 rounded-full" style={{ width: `${calPct}%` }} />
                  </div>
                  <div className="flex-1 h-1 bg-[#2a2a2a] rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${protPct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
