"use client";

import React, { useEffect, useState } from "react";
import { useStore } from "../hooks/useStore";
import {
  LayoutDashboard,
  Lightbulb,
  Search,
  PenTool,
  TrendingUp,
  Settings,
  Sparkles,
  SearchCode,
  Clapperboard,
  Sun,
  Moon,
  FolderOpen,
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getResolvedPalette } from "../lib/theme-presets";
import { ipc } from "../lib/ipc";

interface SidebarItemProps {
  viewId: string;
  label: string;
  icon: React.ComponentType<any>;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { 
    activeView, 
    setActiveView, 
    settings, 
    updateSettings, 
    loadAll,
    projects,
    activeProject,
    selectProject,
    createProject,
    ideas,
    activeIdea,
    setActiveIdea
  } = useStore();
  
  const [searchOpen, setSearchOpen] = useState(false);
  const [aiOnline, setAiOnline] = useState<boolean | null>(null);

  // Custom project modal state
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");

  const handleCreateProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    
    await createProject(newProjectName.trim(), newProjectDesc.trim() || null);
    setNewProjectName("");
    setNewProjectDesc("");
    setIsNewProjectModalOpen(false);
  };

  useEffect(() => {
    loadAll();

    const checkAiStatus = async () => {
      try {
        const settings = await ipc.settings.get();
        const provider = settings?.aiProvider || "ollama";
        const endpoint = settings?.apiEndpoint;
        const apiKey = settings?.apiKey;

        let res: Response | null = null;

        if (provider === "ollama") {
          const base = endpoint || "http://127.0.0.1:11434";
          res = await fetch(`${base.replace(/\/+$/, "")}/api/tags`).catch(() => null);
        } else if (provider === "openrouter") {
          if (apiKey) {
            res = await fetch("https://openrouter.ai/api/v1/auth/key", {
              headers: {
                "Authorization": `Bearer ${apiKey}`,
                "HTTP-Referer": "https://creatoros.app",
                "X-Title": "CreatorOS"
              }
            }).catch(() => null);
          }
        } else if (provider === "gemini") {
          if (apiKey) {
            res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`).catch(() => null);
          }
        } else if (provider === "anthropic") {
          if (apiKey) {
            res = await fetch("https://api.anthropic.com/v1/messages", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-api-key": apiKey,
                "anthropic-version": "2023-06-01"
              },
              body: JSON.stringify({
                model: settings?.aiModel || "claude-3-5-sonnet-20241022",
                max_tokens: 5,
                messages: [{ role: "user", content: "Ping" }]
              })
            }).catch(() => null);
          }
        } else {
          // OpenAI, DeepSeek, Groq, OpenCode, Custom (OpenAI-compatible)
          const base = endpoint || "https://api.openai.com/v1";
          res = await fetch(`${base.replace(/\/+$/, "")}/chat/completions`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(apiKey ? { "Authorization": `Bearer ${apiKey}` } : {})
            },
            body: JSON.stringify({
              model: settings?.aiModel || "gpt-4o-mini",
              messages: [{ role: "user", content: "Ping" }],
              max_tokens: 5
            })
          }).catch(() => null);
        }

        setAiOnline(!!res && res.ok);
      } catch {
        setAiOnline(false);
      }
    };
    checkAiStatus();
    const interval = setInterval(checkAiStatus, 30000);
    return () => clearInterval(interval);
  }, [loadAll]);

  // Helper to get aurora gradient class based on palette
  const getAuroraGradient = (paletteId?: string) => {
    const palette = paletteId || "classic";

    if (palette === "emerald") {
      return isLight
        ? "bg-gradient-to-br from-emerald-400 via-teal-300 to-green-300"
        : "bg-gradient-to-br from-emerald-600 via-teal-700 to-green-600";
    }
    if (palette === "rose") {
      return isLight
        ? "bg-gradient-to-br from-rose-400 via-pink-300 to-red-300"
        : "bg-gradient-to-br from-rose-600 via-red-700 to-pink-600";
    }
    if (palette === "amber") {
      return isLight
        ? "bg-gradient-to-br from-amber-400 via-yellow-300 to-orange-300"
        : "bg-gradient-to-br from-amber-600 via-yellow-600 to-orange-700";
    }
    if (palette === "amethyst") {
      return isLight
        ? "bg-gradient-to-br from-purple-400 via-violet-300 to-fuchsia-300"
        : "bg-gradient-to-br from-purple-600 via-violet-700 to-fuchsia-600";
    }
    if (palette === "aurora") {
      return isLight
        ? "bg-gradient-to-br from-cyan-400 via-sky-300 to-teal-300"
        : "bg-gradient-to-br from-cyan-600 via-sky-700 to-teal-600";
    }
    // Classic Indigo default
    return isLight
      ? "bg-gradient-to-br from-indigo-500 via-sky-400 to-violet-400"
      : "bg-gradient-to-br from-indigo-600 via-purple-700 to-pink-600";
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const menuItems: SidebarItemProps[] = [
    { viewId: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { viewId: "ideas", label: "Idea Vault", icon: Lightbulb },
    { viewId: "workspace", label: "Research", icon: SearchCode },
    { viewId: "scripts", label: "Script Studio", icon: PenTool },
    { viewId: "metadata", label: "Metadata Studio", icon: Clapperboard },
    { viewId: "competitors", label: "Competitor Analysis", icon: TrendingUp },
    { viewId: "settings", label: "Settings", icon: Settings },
  ];

  // Toggle dynamic theme state handler
  const handleToggleTheme = async () => {
    const nextTheme = settings?.theme === "light" ? "dark" : "light";
    const nextIsLight = nextTheme === "light";

    // Synchronize brandColors so primary and secondary canvas switch reliably
    let updatedBrandColors: string | undefined = undefined;
    try {
      let pId = "classic";
      let pPrimary = "";
      let pSecondary = "";
      let existingObj: Record<string, any> = {};

      if (settings?.brandColors) {
        const parsed = JSON.parse(settings.brandColors);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          existingObj = parsed;
          pId = parsed.paletteId || "classic";
          pPrimary = parsed.primary;
          pSecondary = parsed.secondary;
        }
      }

      const resolved = getResolvedPalette(pId, pPrimary, pSecondary, nextIsLight);
      updatedBrandColors = JSON.stringify({
        ...existingObj,
        paletteId: pId,
        primary: resolved.primary,
        secondary: resolved.secondary
      });
    } catch {}

    await updateSettings({ 
      theme: nextTheme,
      ...(updatedBrandColors ? { brandColors: updatedBrandColors } : {})
    });
  };

  const isLight = settings?.theme === "light";

  // Sync theme class to root html element for Tailwind and CSS variables
  useEffect(() => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      if (isLight) {
        root.classList.remove("dark", "dark-theme");
        root.classList.add("light", "light-theme");
        root.style.colorScheme = "light";
      } else {
        root.classList.remove("light", "light-theme");
        root.classList.add("dark", "dark-theme");
        root.style.colorScheme = "dark";
      }
    }
  }, [isLight]);

  // Parse appearance attributes from brandColors json string
  const appearance = {
    paletteId: "classic",
    primary: isLight ? "#4f46e5" : "#6366f1",
    secondary: isLight ? "#f8fafc" : "#020204",
    fontSize: "14px",
    fontFamily: "Inter",
    glassBlur: "36px",
    glassOpacity: isLight ? "0.72" : "0.35",
    glowIntensity: isLight ? "0.32" : "0.28",
    borderWidth: "1px"
  };

  try {
    if (settings?.brandColors) {
      const parsed = JSON.parse(settings.brandColors);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        Object.assign(appearance, parsed);
      }
    }
  } catch (err) {
    // Fallback
  }

  // Guaranteed luminance integrity: resolve palette and canvas color for current theme
  const resolved = getResolvedPalette(appearance.paletteId, appearance.primary, appearance.secondary, isLight);
  const themeBg = resolved.secondary;
  const themePrimary = resolved.primary;

  const themeText = isLight ? "#0f172a" : "#f8fafc";
  const themeTextMuted = isLight ? "#475569" : "#cbd5e1"; // Highly readable secondary text in dark mode
  const themeGlassBg = isLight ? `rgba(255, 255, 255, ${appearance.glassOpacity})` : `rgba(15, 15, 25, ${appearance.glassOpacity})`;
  const themeGlassBorder = isLight 
    ? `color-mix(in srgb, ${themePrimary} 20%, rgba(15, 23, 42, 0.12))` 
    : `color-mix(in srgb, ${themePrimary} 35%, rgba(255, 255, 255, 0.08))`;
  const themeShadow = isLight 
    ? `0 10px 30px -10px rgba(15, 23, 42, 0.06), 0 4px 6px -2px rgba(15, 23, 42, 0.03)` 
    : `0 10px 40px 0 rgba(0, 0, 0, 0.6), 0 0 25px 0 color-mix(in srgb, ${themePrimary} 10%, transparent)`;
  const themeShadowInset = isLight ? `inset 0 1px 0 0 rgba(255, 255, 255, 0.95)` : `inset 0 1px 0 0 rgba(255, 255, 255, 0.12)`;

  // Keep document element and body synchronized with dynamic canvas color and variables
  useEffect(() => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      root.style.setProperty("--bg-canvas", themeBg);
      root.style.setProperty("--primary-color", themePrimary);
      root.style.setProperty("--text-main", themeText);
      root.style.setProperty("--text-sub", themeTextMuted);
      root.style.setProperty("--card-bg", themeGlassBg);
      root.style.setProperty("--card-border", themeGlassBorder);
      root.style.setProperty("--card-shadow", themeShadow);
      root.style.setProperty("--card-shadow-inset", themeShadowInset);
      root.style.backgroundColor = themeBg;
      if (document.body) {
        document.body.style.backgroundColor = themeBg;
      }
    }
  }, [themeBg, themePrimary, themeText, themeTextMuted, themeGlassBg, themeGlassBorder, themeShadow, themeShadowInset]);

  // Resolve font-family styling variables loaded in layout.tsx
  let fontVar = "var(--font-sans)";
  if (appearance.fontFamily === "Outfit") fontVar = "var(--font-outfit)";
  if (appearance.fontFamily === "Mono" || appearance.fontFamily === "JetBrains Mono") fontVar = "var(--font-mono)";
  if (appearance.fontFamily === "Serif" || appearance.fontFamily === "Playfair Display") fontVar = "var(--font-serif)";
  if (appearance.fontFamily === "Jakarta" || appearance.fontFamily === "Plus Jakarta Sans") fontVar = "var(--font-jakarta)";
  if (appearance.fontFamily === "Space" || appearance.fontFamily === "Space Grotesk") fontVar = "var(--font-space)";
  if (appearance.fontFamily === "Sora") fontVar = "var(--font-sora)";

  // CSS variables injected inline to allow real-time layout rendering adjustments
  const customStyles = {
    "--base-font-size": appearance.fontSize,
    "--card-bg": isLight ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.08)",
    "--card-border": isLight ? "rgba(15, 23, 42, 0.12)" : "rgba(255, 255, 255, 0.15)",
    "--card-shadow": themeShadow,
    "--card-shadow-inset": themeShadowInset,
    "--glow-opacity": isLight ? Math.max(parseFloat(appearance.glowIntensity || "0.25"), 0.28).toString() : appearance.glowIntensity,
    "--glass-border-width": appearance.borderWidth,
    "--primary-color": themePrimary,

    // Theme Variables mapping
    "--bg-canvas": themeBg,
    "--text-main": themeText,
    "--text-sub": themeTextMuted,
    fontFamily: fontVar,
    backgroundColor: themeBg,
  } as React.CSSProperties;

  return (
    <div className={`flex h-screen w-screen overflow-hidden relative transition-colors duration-300 ${isLight ? "light-theme light text-slate-800" : "dark-theme dark text-zinc-100"}`} style={customStyles}>
      {/* Electron Titlebar Drag Area */}
      <div className="titlebar-drag absolute top-0 left-0 right-0 h-9 z-50 pointer-events-none" />

      {/* Sidebar */}
      <aside className="w-64 border-r border-[var(--card-border)] bg-[var(--card-bg)] flex flex-col h-full z-40 select-none">
        {/* Top titlebar spacer */}
        <div className="h-10 w-full shrink-0" />

        {/* Logo Section */}
        <div className="px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div 
                className="h-3.5 w-3.5 rounded-full transition-all duration-300"
                style={{ 
                  backgroundColor: themePrimary,
                  boxShadow: `0 0 15px ${themePrimary}` 
                }}
              />
              <div 
                className="absolute inset-0 h-3.5 w-3.5 rounded-full blur-[2px] opacity-45 animate-pulse" 
                style={{ backgroundColor: themePrimary }}
              />
            </div>
            <span className={`font-bold tracking-wider text-sm bg-clip-text text-transparent bg-gradient-to-r ${
              isLight ? "from-slate-900 via-indigo-900 to-slate-900" : "from-white via-zinc-100 to-zinc-300"
            }`}>
              CreatorOS
            </span>
          </div>
          <span className="text-[9px] text-zinc-400 dark:text-zinc-400 font-mono border border-[var(--card-border)] rounded-full bg-[var(--card-bg)]/60 px-2 py-0.5 select-none font-bold">
            v0.1.0
          </span>
        </div>

        {/* Project Selector */}
        <div className="px-4 mb-4 shrink-0 titlebar-no-drag">
          <div className="flex flex-col gap-2 border-b border-[var(--card-border)] pb-3.5">
            <span className="text-[8px] uppercase tracking-widest font-bold text-slate-500 dark:text-zinc-300 px-1 flex items-center gap-1">
              <FolderOpen className="h-2.5 w-2.5" style={{ color: themePrimary }} /> Workspace Project
            </span>
            <select
              value={activeProject?.id || ""}
              onChange={(e) => selectProject(e.target.value)}
              className="w-full h-8 bg-[var(--card-bg)]/60 dark:bg-white/[0.03] border border-[var(--card-border)] rounded-xl px-3 py-0 text-xs font-bold text-slate-800 dark:text-zinc-200 outline-none hover:bg-[var(--card-bg)]/75 dark:hover:bg-white/[0.06] transition"
            >
              {projects.map((proj) => (
                <option key={proj.id} value={proj.id} className="bg-white dark:bg-[#0e0e13] text-slate-800 dark:text-zinc-200 font-sans">
                  📁 {proj.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => setIsNewProjectModalOpen(true)}
              className="w-full h-8 flex items-center justify-center gap-1.5 rounded-xl text-[10px] font-bold tracking-wider uppercase transition cursor-pointer"
              style={{
                backgroundColor: `color-mix(in srgb, ${themePrimary} 12%, transparent)`,
                border: `1px solid color-mix(in srgb, ${themePrimary} 25%, transparent)`,
                color: themePrimary,
              }}
              title="Create New Project"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Project</span>
            </button>
          </div>
        </div>

        {/* Global Search Button */}
        <div className="px-4 mb-4 shrink-0 titlebar-no-drag">
          <button
            onClick={() => setSearchOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[var(--card-border)] bg-[var(--card-bg)]/60 dark:bg-white/[0.03] hover:bg-[var(--card-bg)]/75 dark:hover:bg-white/[0.06] transition-all duration-300 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white text-xs shadow-inner"
          >
            <div className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-zinc-400" />
              <span className="font-semibold">Search Command</span>
            </div>
            <kbd className="text-[9px] font-mono bg-[var(--card-bg)]/70 dark:bg-white/[0.05] border border-[var(--card-border)] rounded px-1.5 py-0.5 text-slate-600 dark:text-zinc-300 shadow-sm font-bold">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto titlebar-no-drag">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.viewId;
            return (
              <button
                key={item.viewId}
                onClick={() => setActiveView(item.viewId)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 relative group ${
                  isActive 
                    ? "rounded-l-none font-bold" 
                    : isLight
                      ? "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
                      : "text-zinc-300 hover:text-white hover:bg-white/[0.04]"
                }`}
                style={isActive ? {
                  backgroundColor: `color-mix(in srgb, ${themePrimary} 15%, transparent)`,
                  borderLeft: `2.5px solid ${themePrimary}`,
                  color: isLight ? themePrimary : `color-mix(in srgb, ${themePrimary} 80%, white)`,
                } : undefined}
              >
                {isActive && (
                  <div 
                    className="absolute right-3 w-1.5 h-1.5 rounded-full blur-[0.5px]" 
                    style={{ backgroundColor: themePrimary, boxShadow: `0 0 8px ${themePrimary}` }}
                  />
                )}
                <Icon 
                  className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-105" 
                  style={{ color: isActive ? themePrimary : undefined }}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom AI Status bar */}
        <div className="p-4 border-t border-[var(--card-border)] bg-[var(--card-bg)]/60 dark:bg-[var(--card-bg)]/75 flex items-center justify-between text-xs shrink-0 select-none titlebar-no-drag">
          <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-300 font-semibold">
            <Sparkles className="h-3.5 w-3.5" style={{ color: aiOnline ? themePrimary : undefined }} />
            <span>Local AI Agent</span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Sun / Moon Toggle */}
            <button
              onClick={handleToggleTheme}
              className="p-1 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)]/70 dark:bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)]/85 dark:hover:bg-[var(--card-bg)]/90 text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              title={isLight ? "Dark Mode" : "Light Mode"}
            >
              {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>

            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${
                aiOnline === null ? "bg-amber-500/80" : aiOnline ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" : "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]"
              }`} />
              <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-zinc-300 uppercase tracking-wider">
                {aiOnline === null ? "check" : aiOnline ? "Online" : "Offline"}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Panel View Container */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative z-10 bg-transparent">
        {/* Top Navbar Header */}
        <header className="h-14 border-b border-[var(--card-border)] bg-[var(--card-bg)]/80 dark:bg-[var(--card-bg)]/90 flex items-center justify-between px-8 shrink-0 select-none titlebar-no-drag mt-9">
          <div className="flex items-center gap-3">
            <span 
              className="text-xs uppercase tracking-widest font-extrabold font-mono"
              style={{ color: themePrimary }}
            >
              {menuItems.find((item) => item.viewId === activeView)?.label || "Workspace"}
            </span>
          </div>

          {/* Active Video Context Selector */}
          {activeProject && (
            <div className="flex items-center gap-2 bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.04] px-3 py-1 rounded-xl">
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-slate-500 dark:text-zinc-300 font-mono">Scope:</span>
              <select
                value={activeIdea?.id || ""}
                onChange={(e) => {
                  const idea = ideas.find(i => i.id === e.target.value) || null;
                  setActiveIdea(idea);
                }}
                className="bg-transparent text-[10px] font-extrabold outline-none transition cursor-pointer"
                style={{ color: themePrimary }}
              >
                <option value="" className="bg-white dark:bg-[#0e0e13] text-zinc-500">
                  Select a video context...
                </option>
                {ideas.map((idea) => (
                  <option key={idea.id} value={idea.id} className="bg-white dark:bg-[#0e0e13] text-slate-800 dark:text-zinc-200">
                    🎬 {idea.title} [{idea.status}]
                  </option>
                ))}
              </select>
            </div>
          )}
        </header>

        {/* Search Command Overlay */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="absolute inset-0 bg-black/50 dark:bg-black/60 z-50 flex items-start justify-center pt-24"
            >
              <motion.div
                initial={{ scale: 0.95, y: -20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: -20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg bg-[var(--card-bg)]/95 dark:bg-[#0e0e13]/90 border border-[var(--card-border)] rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden"
              >
                <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-white/[0.04]">
                  <Search className="h-4.5 w-4.5 text-zinc-400 dark:text-zinc-500 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Search anything (ideas, scripts, notes)..."
                    className="w-full bg-transparent border-0 outline-none text-sm text-slate-800 dark:text-zinc-200 placeholder-zinc-400 dark:placeholder-zinc-500"
                    autoFocus
                  />
                  <button 
                    onClick={() => setSearchOpen(false)}
                    className="text-[9px] font-mono font-bold bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.06] rounded px-1.5 py-0.5 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  >
                    ESC
                  </button>
                </div>
                <div className="p-5 text-center text-xs text-zinc-400 dark:text-zinc-500">
                  Global search indexing database...
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create Project Modal */}
        <AnimatePresence>
          {isNewProjectModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewProjectModalOpen(false)}
              className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4 titlebar-no-drag"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-[var(--card-bg)]/95 dark:bg-[#0e0e13]/90 border border-[var(--card-border)] rounded-2xl p-6 space-y-4 shadow-2xl"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/[0.04]">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5 font-sans">
                    <FolderOpen className="h-4.5 w-4.5 text-indigo-500" />
                    <span>Create Workspace Project</span>
                  </h3>
                  <button 
                    onClick={() => setIsNewProjectModalOpen(false)}
                    className="text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200 text-xs font-bold"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleCreateProjectSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 font-sans">Project Channel Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Design vlog channel"
                      value={newProjectName}
                      onChange={e => setNewProjectName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#050508]/80 border border-slate-200 dark:border-white/[0.05] rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none focus:border-indigo-500/40 font-sans"
                      autoFocus
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-500 font-sans">Overview Description</label>
                    <textarea
                      placeholder="Describe content target or channel category..."
                      value={newProjectDesc}
                      onChange={e => setNewProjectDesc(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-[#050508]/60 border border-slate-200 dark:border-white/[0.04] rounded-xl p-3 text-xs outline-none text-slate-800 dark:text-zinc-300 h-20 resize-none font-sans"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsNewProjectModalOpen(false)}
                      className="border border-slate-200 dark:border-white/5 text-slate-600 dark:text-zinc-400 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/[0.03] transition font-sans"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-[0_4px_12px_rgba(99,102,241,0.2)] transition font-sans"
                    >
                      Create Project
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View container */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          {children}
        </div>
      </main>
    </div>
  );
}
