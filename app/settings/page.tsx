"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function SettingsPage() {
  const [calories, setCalories] = useState(2000);
  const [protein, setProtein] = useState(150);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/goals")
      .then((r) => r.json())
      .then((d) => {
        if (d.calories) setCalories(d.calories);
        if (d.protein) setProtein(d.protein);
      });
  }, []);

  async function save() {
    setSaving(true);
    await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ calories, protein }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <main className="min-h-screen bg-[#0f0f0f] text-white px-4 py-8">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="text-neutral-500 hover:text-white transition-colors text-sm">← Back</Link>
          <h1 className="text-2xl font-bold tracking-tight">Goals</h1>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 flex flex-col gap-6">

          <div>
            <label className="text-xs text-neutral-500 uppercase tracking-wider block mb-3">
              Daily Calorie Goal
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={500} max={5000} step={50}
                value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
                className="flex-1 accent-orange-400"
              />
              <span className="text-orange-400 font-bold text-lg w-20 text-right">{calories} kcal</span>
            </div>
          </div>

          <div>
            <label className="text-xs text-neutral-500 uppercase tracking-wider block mb-3">
              Daily Protein Goal
            </label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min={50} max={300} step={5}
                value={protein}
                onChange={(e) => setProtein(Number(e.target.value))}
                className="flex-1 accent-cyan-400"
              />
              <span className="text-cyan-400 font-bold text-lg w-20 text-right">{protein}g</span>
            </div>
          </div>

          <button
            onClick={save}
            disabled={saving}
            className="bg-orange-400 hover:bg-orange-300 disabled:bg-neutral-700 text-black font-semibold py-3 rounded-xl transition-all"
          >
            {saved ? "✓ Saved!" : saving ? "Saving…" : "Save Goals"}
          </button>
        </div>
      </div>
    </main>
  );
}
