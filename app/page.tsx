"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  createdAt: string;
  date: string;
}

interface Goals {
  calories: number;
  protein: number;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function Home() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [goals, setGoals] = useState<Goals>({ calories: 2000, protein: 150 });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMeals();
    fetch("/api/goals")
      .then((r) => r.json())
      .then((d) => { if (d.calories) setGoals(d); });
  }, []);

  async function fetchMeals() {
    setFetching(true);
    try {
      const res = await fetch(`/api/meals?date=${todayKey()}`);
      const data = await res.json();
      setMeals(Array.isArray(data) ? data : []);
    } finally {
      setFetching(false);
    }
  }

  async function logFood() {
    if (!input.trim() || loading) return;
    setLoading(true);
    setError("");

    try {
      const parseRes = await fetch("/api/parse-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      if (!parseRes.ok) throw new Error();
      const { name, calories, protein } = await parseRes.json();

      const saveRes = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, calories, protein, date: todayKey() }),
      });
      if (!saveRes.ok) throw new Error();
      const meal = await saveRes.json();

      setMeals((prev) => [...prev, meal]);
      setInput("");
    } catch {
      setError("Couldn't log that — try being more specific.");
    } finally {
      setLoading(false);
    }
  }

  async function deleteMeal(id: string) {
    setMeals((prev) => prev.filter((m) => m.id !== id));
    await fetch("/api/meals", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  }

  const totalCal = meals.reduce((s, m) => s + m.calories, 0);
  const totalProt = meals.reduce((s, m) => s + m.protein, 0);
  const calPct = Math.min(100, (totalCal / goals.calories) * 100);
  const protPct = Math.min(100, (totalProt / goals.protein) * 100);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white px-4 py-8">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <div className="flex items-baseline justify-between mb-8">
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-bold tracking-tight">FuelLog</h1>
            <span className="text-sm text-neutral-500">{today}</span>
          </div>
          <div className="flex gap-4 text-sm">
            <Link href="/history" className="text-neutral-500 hover:text-white transition-colors">History</Link>
            <Link href="/settings" className="text-neutral-500 hover:text-white transition-colors">Goals</Link>
          </div>
        </div>

        {/* Macro cards */}
        <div className="grid grid-cols-2 gap-3 mb-7">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5">
            <p className="text-xs text-neutral-500 uppercase tracking-wider">Calories</p>
            <p className="text-3xl font-bold text-orange-400 my-1">{totalCal}</p>
            <p className="text-xs text-neutral-600">of {goals.calories} kcal</p>
            <div className="h-1 bg-[#2a2a2a] rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-orange-400 rounded-full transition-all duration-500" style={{ width: `${calPct}%` }} />
            </div>
          </div>
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5">
            <p className="text-xs text-neutral-500 uppercase tracking-wider">Protein</p>
            <p className="text-3xl font-bold text-cyan-400 my-1">
              {totalProt}<span className="text-base font-normal">g</span>
            </p>
            <p className="text-xs text-neutral-600">of {goals.protein}g target</p>
            <div className="h-1 bg-[#2a2a2a] rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-cyan-400 rounded-full transition-all duration-500" style={{ width: `${protPct}%` }} />
            </div>
          </div>
        </div>

        {/* Input */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-4 mb-6">
          <div className="flex gap-3 items-end">
            <textarea
              className="flex-1 bg-[#111] border border-[#333] focus:border-[#555] rounded-xl text-white text-sm px-4 py-3 resize-none outline-none transition-all min-h-[48px] placeholder-neutral-600 leading-relaxed"
              placeholder={`"2 eggs and toast", "large chicken burrito", "protein shake"…`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); logFood(); }
              }}
              rows={1}
            />
            <button
              onClick={logFood}
              disabled={loading || !input.trim()}
              className="bg-orange-400 hover:bg-orange-300 disabled:bg-neutral-700 disabled:text-neutral-500 text-black font-semibold text-sm px-5 py-3 rounded-xl transition-all h-12 whitespace-nowrap"
            >
              {loading ? "…" : "Log"}
            </button>
          </div>
          {loading && (
            <p className="text-xs text-neutral-500 mt-3 flex items-center gap-2">
              <span className="inline-block w-3 h-3 border-2 border-neutral-600 border-t-neutral-300 rounded-full animate-spin" />
              Claude is estimating nutrition…
            </p>
          )}
          {error && <p className="text-xs text-red-400 mt-3">{error}</p>}
          <p className="text-xs text-neutral-700 mt-3">Type what you ate — Claude estimates the nutrition</p>
        </div>

        {/* Log */}
        <p className="text-xs text-neutral-600 uppercase tracking-wider mb-3">Today&apos;s Log</p>

        {fetching ? (
          <p className="text-center text-neutral-600 text-sm py-10">Loading…</p>
        ) : meals.length === 0 ? (
          <p className="text-center text-neutral-600 text-sm py-10">No meals logged yet. Add something above.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {[...meals].reverse().map((meal) => (
              <div key={meal.id} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm">{meal.name}</p>
                  <p className="text-xs text-neutral-600 mt-0.5">{formatTime(meal.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-orange-400 text-sm font-semibold">{meal.calories} kcal</span>
                  <span className="text-cyan-400 text-sm font-semibold">{meal.protein}g</span>
                  <button onClick={() => deleteMeal(meal.id)} className="text-neutral-700 hover:text-red-400 text-lg leading-none px-1 transition-colors">×</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
