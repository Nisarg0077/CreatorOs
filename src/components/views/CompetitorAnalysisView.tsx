"use client";

import React, { useEffect, useState } from "react";
import { 
  TrendingUp, 
  Plus, 
  Trash2, 
  Award,
  Video,
  Smile,
  Sliders
} from "lucide-react";
import { motion } from "framer-motion";
import { ipc, type Competitor } from "../../lib/ipc";

export default function CompetitorAnalysisView() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    ipc.competitors.list()
      .then((rows) => {
        if (!cancelled) setCompetitors(rows);
      })
      .catch((err) => {
        console.error("Failed to load competitors:", err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Form states
  const [channelName, setChannelName] = useState("");
  const [subscribers, setSubscribers] = useState("");
  const [strengths, setStrengths] = useState("");
  const [weaknesses, setWeaknesses] = useState("");
  const [thumbnailStyle, setThumbnailStyle] = useState("");
  const [editingStyle, setEditingStyle] = useState("");
  const [hookStyle, setHookStyle] = useState("");
  const [notes, setNotes] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) return;

    const id = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).substring(2, 11);
    const now = new Date().toISOString();
    const newComp: Competitor = {
      id,
      channelName: channelName.trim(),
      subscribers: subscribers || "N/A",
      strengths: strengths || "N/A",
      weaknesses: weaknesses || "N/A",
      thumbnailStyle: thumbnailStyle || "N/A",
      editingStyle: editingStyle || "N/A",
      hookStyle: hookStyle || "N/A",
      notes: notes || "N/A",
      createdAt: now,
      updatedAt: now,
    };

    try {
      await ipc.competitors.create(newComp);
      const updated = await ipc.competitors.list();
      setCompetitors(updated);
      setChannelName("");
      setSubscribers("");
      setStrengths("");
      setWeaknesses("");
      setThumbnailStyle("");
      setEditingStyle("");
      setHookStyle("");
      setNotes("");
      setShowAddForm(false);
    } catch (err) {
      console.error("Failed to save competitor:", err);
    }
  };

  const handleDeleteCompetitor = async (id: string) => {
    try {
      await ipc.competitors.delete(id);
      setCompetitors(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error("Failed to delete competitor:", err);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
            <span>Competitor Analysis</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-zinc-400">Track and study channels in your niche. Benchmark strengths, editing pacing, and thumbnail branding styles.</p>
        </div>

        <button
          onClick={() => setShowAddForm(prev => !prev)}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-[0_4px_12px_rgba(99,102,241,0.25)] transition duration-300"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Channel</span>
        </button>
      </div>

      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card rounded-2xl p-5 border border-[var(--card-border)] max-w-3xl space-y-4"
        >
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Register Competitor Channel</h3>
          <form onSubmit={handleAddCompetitor} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-500">Channel Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DesignCourse"
                  value={channelName}
                  onChange={e => setChannelName(e.target.value)}
                  className="w-full glass-input text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-500">Subscriber count</label>
                <input
                  type="text"
                  placeholder="e.g. 250K"
                  value={subscribers}
                  onChange={e => setSubscribers(e.target.value)}
                  className="w-full glass-input text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-500">Strengths</label>
                <textarea
                  placeholder="What do they do best? Pacing, animations..."
                  value={strengths}
                  onChange={e => setStrengths(e.target.value)}
                  className="w-full glass-input text-xs h-16"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-500">Weaknesses</label>
                <textarea
                  placeholder="Where are they lacking? Engagement, logic details..."
                  value={weaknesses}
                  onChange={e => setWeaknesses(e.target.value)}
                  className="w-full glass-input text-xs h-16"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-500">Thumbnail Style</label>
                <input
                  type="text"
                  placeholder="e.g. Neon text overlays"
                  value={thumbnailStyle}
                  onChange={e => setThumbnailStyle(e.target.value)}
                  className="w-full glass-input text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-500">Editing pacing</label>
                <input
                  type="text"
                  placeholder="e.g. Fast zooms, cinematic B-roll"
                  value={editingStyle}
                  onChange={e => setEditingStyle(e.target.value)}
                  className="w-full glass-input text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-zinc-500">Hook Pacing</label>
                <input
                  type="text"
                  placeholder="e.g. Asks question in 5s"
                  value={hookStyle}
                  onChange={e => setHookStyle(e.target.value)}
                  className="w-full glass-input text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-zinc-500">Internal Takeaways / Notes</label>
              <textarea
                placeholder="Specific ideas you can copy or apply..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full glass-input text-xs h-16"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="glass-button-secondary text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="glass-button-primary text-xs font-semibold"
              >
                Save Analysis
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Grid of Competitors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
        {loading ? (
          <div className="card col-span-2 rounded-2xl p-8 border border-[var(--card-border)] text-center text-xs text-slate-500 dark:text-zinc-400">
            Loading competitors...
          </div>
        ) : competitors.length === 0 ? (
          <div className="card col-span-2 rounded-2xl p-8 border border-[var(--card-border)] text-center text-xs text-slate-500 dark:text-zinc-400">
            No competitor channels registered. Press Add Channel above.
          </div>
        ) : (
          competitors.map((comp) => (
            <motion.div
              layout
              key={comp.id}
              className="card rounded-2xl p-5 border border-[var(--card-border)] flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start justify-between pb-3 border-b border-[var(--card-border)]">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{comp.channelName}</h3>
                    <span className="text-[9px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 font-semibold font-mono">
                      {comp.subscribers} Subs
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteCompetitor(comp.id)}
                  className="text-slate-400 dark:text-zinc-600 hover:text-rose-500 dark:hover:text-rose-400 p-1 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                    <Award className="h-3 w-3 text-emerald-500 dark:text-emerald-400" /> Strengths & Positioning
                  </span>
                  <p className="text-slate-700 dark:text-zinc-300 leading-relaxed text-[11px]">{comp.strengths}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                    <TrendingUp className="h-3 w-3 text-rose-500 dark:text-rose-400" /> Weaknesses & Gaps
                  </span>
                  <p className="text-slate-700 dark:text-zinc-300 leading-relaxed text-[11px]">{comp.weaknesses}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                    <Sliders className="h-3 w-3 text-fuchsia-500 dark:text-fuchsia-400" /> Thumbnail Style
                  </span>
                  <p className="text-slate-700 dark:text-zinc-300 leading-relaxed text-[11px]">{comp.thumbnailStyle}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                    <Video className="h-3 w-3 text-indigo-500 dark:text-indigo-400" /> Editing & Branding Pacing
                  </span>
                  <p className="text-slate-700 dark:text-zinc-300 leading-relaxed text-[11px]">{comp.editingStyle}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                    <Smile className="h-3 w-3 text-amber-500 dark:text-amber-400" /> Hook Structure Style
                  </span>
                  <p className="text-slate-700 dark:text-zinc-300 leading-relaxed text-[11px]">{comp.hookStyle}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-slate-500 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                    <Sliders className="h-3 w-3 text-slate-400 dark:text-zinc-400" /> Takeaway Notes
                  </span>
                  <p className="text-slate-600 dark:text-zinc-400 leading-relaxed text-[11px] font-mono italic">{comp.notes}</p>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
