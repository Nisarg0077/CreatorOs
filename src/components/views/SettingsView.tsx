"use client";

import React, { useEffect, useState } from "react";
import { useStore } from "../../hooks/useStore";
import {
  Settings as SettingsIcon,
  Bot,
  Youtube,
  Save,
  CheckCircle,
  AlertCircle,
  Database,
  HelpCircle,
  Eye,
  EyeOff,
  Download,
  Upload,
  Trash2,
  Palette,
  RefreshCw,
  Type,
  Layout,
  Check,
  Sun,
  Moon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ipc } from "../../lib/ipc";
import { AI_PROVIDERS, getProviderConfig } from "../../lib/ai-providers";
import { THEME_PRESETS, ThemePreset, getResolvedPalette } from "../../lib/theme-presets";

type TabId = "ai" | "youtube" | "database" | "appearance";

interface PresetPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
}

export default function SettingsView() {
  const { settings, updateSettings, loadAll } = useStore();

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<TabId>("ai");

  // Form fields
  const [theme, setTheme] = useState("dark");
  const [aiProvider, setAiProvider] = useState("ollama");
  const [aiModel, setAiModel] = useState("llama3.2");
  const [apiEndpoint, setApiEndpoint] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [defaultDescription, setDefaultDescription] = useState("");
  const [youtubeChannelId, setYoutubeChannelId] = useState("");
  const [youtubeApiKey, setYoutubeApiKey] = useState("");

  // Appearance & Styling configurations
  const [paletteId, setPaletteId] = useState("classic");
  const [primaryColor, setPrimaryColor] = useState("#6366f1");
  const [secondaryColor, setSecondaryColor] = useState("#020204");
  const [fontSize, setFontSize] = useState("14px");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [glowIntensity, setGlowIntensity] = useState("0.25");
  const [borderWidth, setBorderWidth] = useState("1px");

  // Masking toggles
  const [showApiKey, setShowApiKey] = useState(false);
  const [showYtKey, setShowYtKey] = useState(false);

  const currentProviderConfig = getProviderConfig(aiProvider);

  // States
  const [dbPath, setDbPath] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [aiTestStatus, setAiTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [aiTestMessage, setAiTestMessage] = useState("");
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const isLight = theme === "light";

  // Load database path and sync state
  useEffect(() => {
    loadAll();
    const fetchDbPath = async () => {
      try {
        const pathStr = await ipc.db.path();
        setDbPath(pathStr);
      } catch {
        setDbPath("creatoros.db");
      }
    };
    fetchDbPath();
  }, [loadAll]);

  // Load database values into local forms
  useEffect(() => {
    if (settings) {
      setTheme(settings.theme || "dark");
      setAiProvider(settings.aiProvider || "ollama");
      setAiModel(settings.aiModel || "llama3.2");
      setApiEndpoint(settings.apiEndpoint || "http://127.0.0.1:11434");
      setApiKey(settings.apiKey || "");
      setDefaultDescription(settings.defaultDescription || "");

      // Parse Youtube credentials
      try {
        if (settings.brandFonts) {
          const ytObj = JSON.parse(settings.brandFonts);
          setYoutubeChannelId(ytObj.channelId || "");
          setYoutubeApiKey(ytObj.apiKey || "");
        }
      } catch {
        // Fallback
      }

      // Parse Brand & Appearance variables
      try {
        if (settings.brandColors) {
          const appObj = JSON.parse(settings.brandColors);
          const isL = (settings.theme || "dark") === "light";
          const pId = appObj.paletteId || "classic";
          const resolved = getResolvedPalette(pId, appObj.primary, appObj.secondary, isL);
          setPaletteId(pId);
          setPrimaryColor(resolved.primary);
          setSecondaryColor(resolved.secondary);
          setFontSize(appObj.fontSize || "14px");
          setFontFamily(appObj.fontFamily || "Inter");
          setGlowIntensity(appObj.glowIntensity || (isL ? "0.32" : "0.28"));
          setBorderWidth(appObj.borderWidth || "1px");
        }
      } catch {
        // Fallback
      }
    }
  }, [settings]);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaveStatus("saving");

    try {
      const youtubeInfoJson = JSON.stringify({
        channelId: youtubeChannelId,
        apiKey: youtubeApiKey
      });

      const appearanceJson = JSON.stringify({
        paletteId,
        primary: primaryColor,
        secondary: secondaryColor,
        fontSize,
        fontFamily,
        glowIntensity,
        borderWidth
      });

      await updateSettings({
        theme,
        aiProvider,
        aiModel,
        apiEndpoint,
        apiKey: apiKey || null,
        defaultDescription,
        brandFonts: youtubeInfoJson,
        brandColors: appearanceJson,
      });

      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2500);
    } catch (err) {
      console.error("Save settings error:", err);
      setSaveStatus("idle");
    }
  };

  const handleThemeChange = async (newTheme: "dark" | "light") => {
    setTheme(newTheme);
    const newIsLight = newTheme === "light";
    const resolved = getResolvedPalette(paletteId, primaryColor, secondaryColor, newIsLight);

    setPrimaryColor(resolved.primary);
    setSecondaryColor(resolved.secondary);

    const appearanceJson = JSON.stringify({
      paletteId,
      primary: resolved.primary,
      secondary: resolved.secondary,
      fontSize,
      fontFamily,
      glowIntensity,
      borderWidth
    });

    await updateSettings({
      theme: newTheme,
      brandColors: appearanceJson
    });
  };

  const handleApplyPreset = async (preset: ThemePreset) => {
    setPaletteId(preset.id);
    const isL = theme === "light";
    const colors = isL ? preset.light : preset.dark;
    setPrimaryColor(colors.primary);
    setSecondaryColor(colors.secondary);

    const appearanceJson = JSON.stringify({
      paletteId: preset.id,
      primary: colors.primary,
      secondary: colors.secondary,
      fontSize,
      fontFamily,
      glowIntensity,
      borderWidth
    });

    await updateSettings({
      brandColors: appearanceJson
    });
  };

  const handleProviderSelect = (newProviderId: string) => {
    setAiProvider(newProviderId);
    const newConfig = getProviderConfig(newProviderId);

    // Auto-fill default endpoint if empty or using another provider's default
    const isDefaultEndpoint = AI_PROVIDERS.some(p => p.defaultEndpoint === apiEndpoint) || !apiEndpoint;
    if (isDefaultEndpoint) {
      setApiEndpoint(newConfig.defaultEndpoint);
    }

    // Auto-fill default model if empty or using another provider's default
    const isDefaultModel = AI_PROVIDERS.some(p => p.defaultModel === aiModel) || !aiModel;
    if (isDefaultModel) {
      setAiModel(newConfig.defaultModel);
    }
  };

  const handleTestConnection = async () => {
    setAiTestStatus("testing");
    setAiTestMessage("");
    try {
      const res = await ipc.ai.testConnection({
        provider: aiProvider,
        endpoint: apiEndpoint,
        model: aiModel,
        key: apiKey
      });

      if (res.success) {
        setAiTestStatus("success");
        setAiTestMessage(res.message);
      } else {
        setAiTestStatus("error");
        setAiTestMessage(res.message);
      }
    } catch (err) {
      setAiTestStatus("error");
      setAiTestMessage(`Test failed: ${(err as Error).message}`);
    }
  };

  const handleBackup = async () => {
    try {
      const backupData = await ipc.db.backup();
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupData, null, 2)
      )}`;
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", jsonString);
      downloadAnchor.setAttribute("download", `creatoros_backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (error) {
      alert(`Database backup failed: ${(error as Error).message}`);
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;

    fileReader.onload = async (event) => {
      try {
        const fileContent = event.target?.result as string;
        const backupData = JSON.parse(fileContent);
        const res = await ipc.db.restore(backupData);
        if (res.success) {
          alert("Database restored successfully! Reloading...");
          window.location.reload();
        }
      } catch (err) {
        alert(`Failed to parse and restore backup: ${(err as Error).message}`);
      }
    };
    fileReader.readAsText(files[0]);
  };

  const handleClearDatabase = async () => {
    try {
      const res = await ipc.db.clear();
      if (res.success) {
        setShowClearConfirm(false);
        alert("Database has been reset completely. Reloading...");
        window.location.reload();
      }
    } catch (err) {
      alert(`Failed to clear database: ${(err as Error).message}`);
    }
  };

  const tabs = [
    { id: "ai", label: "AI Models Setup", icon: Bot },
    { id: "youtube", label: "YouTube Studio API", icon: Youtube },
    { id: "database", label: "Database Console", icon: Database },
    { id: "appearance", label: "Appearance & Themes", icon: Palette },
  ];

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <SettingsIcon className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
            <span>Settings Engine</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-zinc-400 font-medium">Configure credentials parameters, database files, and dynamic custom themes.</p>
        </div>

        <button
          onClick={() => handleSave()}
          disabled={saveStatus === "saving"}
          className="flex items-center gap-1.5 text-white px-4 py-2 rounded-xl text-xs font-semibold transition duration-300 cursor-pointer disabled:opacity-50 hover:brightness-110"
          style={{
            backgroundColor: "var(--primary-color)",
            boxShadow: "0 4px 16px color-mix(in srgb, var(--primary-color) 35%, transparent)"
          }}
        >
          {saveStatus === "saved" ? (
            <>
              <CheckCircle className="h-3.5 w-3.5 text-emerald-300" />
              <span className="text-emerald-200">Settings Saved</span>
            </>
          ) : (
            <>
              <Save className="h-3.5 w-3.5" />
              <span>{saveStatus === "saving" ? "Saving..." : "Save Settings"}</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-[calc(100vh-210px)] select-none">
        {/* Left tabs selector panel */}
        <div className="md:col-span-1 border border-slate-200/80 dark:border-white/[0.03] bg-white/70 dark:bg-zinc-950/20 rounded-2xl p-3 flex flex-col gap-1 shrink-0 h-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabId)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition duration-300 cursor-pointer ${isActive
                  ? "font-bold shadow-sm"
                  : isLight ? "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60" : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.02]"
                  }`}
                style={isActive ? {
                  backgroundColor: "color-mix(in srgb, var(--primary-color) 12%, transparent)",
                  border: "1px solid color-mix(in srgb, var(--primary-color) 30%, transparent)",
                  color: isLight ? "var(--primary-color)" : "color-mix(in srgb, var(--primary-color) 80%, white)"
                } : undefined}
              >
                <Icon className="h-4 w-4 shrink-0 transition-colors" style={{ color: isActive ? "var(--primary-color)" : undefined }} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Content Tab View - Card Style */}
        <div className="md:col-span-3 h-full overflow-y-auto pr-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 5 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -5 }}
              transition={{ duration: 0.15 }}
              className="card rounded-2xl p-6 border border-[var(--card-border)] space-y-5 h-full overflow-y-auto"
            >
              {/* TAB 1: AI MODELS SETUP */}
              {activeTab === "ai" && (
                <div className="space-y-4">
                  <div className="pb-2 border-b border-white/[0.04] flex items-center justify-between">
                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                      <Bot className="h-4 w-4 text-indigo-400" />
                      <span>Local / Cloud LLM Setup</span>
                    </h3>
                    <span className="text-[10px] text-zinc-500 font-mono">
                      {currentProviderConfig.category === "aggregator" ? "Multi-Model Gateway" : currentProviderConfig.category === "local" ? "Offline Local LLM" : "Cloud API"}
                    </span>
                  </div>

                  {/* Provider description banner */}
                  <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-200 flex items-start gap-2.5">
                    <Bot className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
                    <div className="space-y-0.5">
                      <p className="font-semibold text-indigo-300">{currentProviderConfig.name}</p>
                      <p className="text-[11px] text-zinc-400 leading-relaxed">{currentProviderConfig.description}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-500">AI Provider</label>
                      <select
                        value={aiProvider}
                        onChange={e => handleProviderSelect(e.target.value)}
                        className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                      >
                        {AI_PROVIDERS.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] uppercase font-bold text-zinc-500">Target Model Name</label>
                      </div>
                      <input
                        type="text"
                        value={aiModel}
                        onChange={e => setAiModel(e.target.value)}
                        placeholder={currentProviderConfig.placeholderModel}
                        className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                      />
                      {/* Quick Model Selector Pills */}
                      {currentProviderConfig.popularModels?.length > 0 && (
                        <div className="pt-1.5 flex flex-wrap gap-1.5 items-center">
                          <span className="text-[9px] uppercase font-bold text-zinc-500 mr-1">Quick Select:</span>
                          {currentProviderConfig.popularModels.map(m => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setAiModel(m)}
                              className={`text-[10px] px-2 py-0.5 rounded-md border transition ${aiModel === m
                                ? "bg-indigo-500/20 border-indigo-500/40 text-indigo-600 dark:text-indigo-300 font-medium"
                                : "bg-slate-100 dark:bg-white/[0.02] border-slate-200 dark:border-white/[0.05] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200 hover:bg-slate-200/60 dark:hover:bg-white/[0.06]"
                                }`}
                            >
                              {m.split("/").pop()}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] uppercase font-bold text-zinc-500">API Endpoint Base URL</label>
                      {apiEndpoint !== currentProviderConfig.defaultEndpoint && (
                        <button
                          type="button"
                          onClick={() => setApiEndpoint(currentProviderConfig.defaultEndpoint)}
                          className="text-[10px] text-indigo-500 dark:text-indigo-400 hover:underline"
                        >
                          Reset to default
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={apiEndpoint}
                      onChange={e => setApiEndpoint(e.target.value)}
                      placeholder={currentProviderConfig.defaultEndpoint}
                      className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                    />
                  </div>

                  {(currentProviderConfig.requiresKey || aiProvider !== "ollama") && (
                    <div className="space-y-1 relative">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] uppercase font-bold text-zinc-500">
                          API Key / Access Token {currentProviderConfig.requiresKey ? "(Required)" : "(Optional for local)"}
                        </label>
                        {aiProvider === "openrouter" && (
                          <a
                            href="https://openrouter.ai/keys"
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-indigo-500 dark:text-indigo-400 hover:underline"
                          >
                            Get OpenRouter Key &rarr;
                          </a>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type={showApiKey ? "text" : "password"}
                          value={apiKey}
                          onChange={e => setApiKey(e.target.value)}
                          placeholder={currentProviderConfig.keyPlaceholder}
                          className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl pl-3.5 pr-10 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowApiKey(!showApiKey)}
                          className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                        >
                          {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Testing Connection controls */}
                  <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.04] space-y-3 shrink-0">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Validate Setup Connection</span>
                      <button
                        type="button"
                        onClick={handleTestConnection}
                        disabled={aiTestStatus === "testing"}
                        className="flex items-center gap-1.5 border border-slate-200 dark:border-white/5 bg-slate-100/70 hover:bg-slate-200/70 dark:bg-white/[0.02] dark:hover:bg-white/[0.07] text-slate-700 dark:text-zinc-300 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
                      >
                        {aiTestStatus === "testing" && <RefreshCw className="h-3 w-3 animate-spin text-indigo-500" />}
                        <span>{aiTestStatus === "testing" ? "Testing Connection..." : "Test AI Connection"}</span>
                      </button>
                    </div>

                    {aiTestStatus !== "idle" && (
                      <div className={`p-3 rounded-xl text-xs flex gap-2 border ${aiTestStatus === "success"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                        : aiTestStatus === "error"
                          ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                          : "bg-slate-100 dark:bg-white/[0.01] border-slate-200 dark:border-white/[0.03] text-slate-600 dark:text-zinc-400"
                        }`}>
                        {aiTestStatus === "success" ? (
                          <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                        )}
                        <p className="font-mono text-[10px] leading-relaxed">{aiTestMessage}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: YOUTUBE STUDIO API */}
              {activeTab === "youtube" && (
                <div className="space-y-4">
                  <div className="pb-2 border-b border-slate-200/80 dark:border-white/[0.04]">
                    <h3 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                      <Youtube className="h-4 w-4 text-rose-500" />
                      <span>YouTube Integration Configuration</span>
                    </h3>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Channel ID</label>
                    <input
                      type="text"
                      value={youtubeChannelId}
                      onChange={e => setYoutubeChannelId(e.target.value)}
                      placeholder="e.g. UCXyYyZzZ..."
                      className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                    />
                  </div>

                  <div className="space-y-1 relative">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">YouTube Data API Key</label>
                    <div className="relative">
                      <input
                        type={showYtKey ? "text" : "password"}
                        value={youtubeApiKey}
                        onChange={e => setYoutubeApiKey(e.target.value)}
                        placeholder="AIzaSy..."
                        className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl pl-3.5 pr-10 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowYtKey(!showYtKey)}
                        className="absolute right-3 top-2.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                      >
                        {showYtKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Default Upload Description Template</label>
                    <textarea
                      value={defaultDescription}
                      onChange={e => setDefaultDescription(e.target.value)}
                      placeholder="Links, social profiles, affiliate info, default brand text..."
                      className="w-full bg-slate-100/90 dark:bg-black/30 border border-slate-200/80 dark:border-white/[0.04] rounded-xl p-3 text-xs outline-none text-slate-800 dark:text-zinc-200 h-28 resize-none focus:border-indigo-500/40"
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: DATABASE CONSOLE */}
              {activeTab === "database" && (
                <div className="space-y-4">
                  <div className="pb-2 border-b border-slate-200/80 dark:border-white/[0.04]">
                    <h3 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                      <Database className="h-4 w-4 text-emerald-500" />
                      <span>Local SQLite Database Console</span>
                    </h3>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-zinc-500">Database filepath</label>
                    <div className="p-3 bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl font-mono text-[9px] text-slate-700 dark:text-zinc-400 select-all leading-relaxed">
                      {dbPath || "resolving..."}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.04] space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">Data Backup / Export</h4>
                        <p className="text-[10px] text-slate-600 dark:text-zinc-500 mt-0.5">Save all logged ideas, scripts, and parameters to a JSON file.</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleBackup}
                        className="flex items-center gap-1.5 border border-slate-200 dark:border-white/5 bg-slate-100/70 hover:bg-slate-200/70 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] text-slate-700 dark:text-zinc-300 px-3.5 py-2 rounded-xl text-xs font-semibold transition"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Export Backup JSON</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">Data Recovery / Restore</h4>
                        <p className="text-[10px] text-slate-600 dark:text-zinc-500 mt-0.5">Overwrite tables using a previously generated JSON backup file.</p>
                      </div>
                      <label className="flex items-center gap-1.5 border border-slate-200 dark:border-white/5 bg-slate-100/70 hover:bg-slate-200/70 dark:bg-white/[0.02] dark:hover:bg-white/[0.06] text-slate-700 dark:text-zinc-300 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload JSON File</span>
                        <input
                          type="file"
                          accept=".json"
                          onChange={handleRestoreFile}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-white/[0.03]">
                      <div>
                        <h4 className="text-xs font-bold text-rose-400">Database Wipe Reset</h4>
                        <p className="text-[10px] text-zinc-500 mt-0.5">Wipe all schemas completely. Action cannot be undone.</p>
                      </div>

                      {showClearConfirm ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleClearDatabase}
                            className="bg-rose-600 hover:bg-rose-500 text-white px-3 py-1.5 rounded-xl text-xs font-semibold transition"
                          >
                            Yes, Reset Database
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowClearConfirm(false)}
                            className="border border-white/5 text-zinc-400 px-3 py-1.5 rounded-xl text-xs font-semibold hover:bg-white/[0.03]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowClearConfirm(true)}
                          className="flex items-center gap-1.5 bg-rose-950/20 hover:bg-rose-900/30 border border-rose-500/20 text-rose-400 px-3.5 py-2 rounded-xl text-xs font-semibold transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Clear Tables Data</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: APPEARANCE & THEMES */}
              {activeTab === "appearance" && (
                <div className="space-y-4">
                  <div className="pb-2 border-b border-white/[0.04]">
                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                      <Palette className="h-4 w-4 text-indigo-400" />
                      <span>Appearance & Typography Model</span>
                    </h3>
                  </div>

                  {/* THEME SELECTOR: DARK / LIGHT */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-zinc-500">Interface Theme</span>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleThemeChange("dark")}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border transition cursor-pointer ${theme === "dark"
                          ? "font-semibold shadow-sm"
                          : "bg-slate-100/60 dark:bg-black/20 border-slate-200 dark:border-white/[0.04] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                          }`}
                        style={theme === "dark" ? {
                          backgroundColor: "color-mix(in srgb, var(--primary-color) 15%, transparent)",
                          borderColor: "color-mix(in srgb, var(--primary-color) 50%, transparent)",
                          color: "color-mix(in srgb, var(--primary-color) 80%, white)"
                        } : undefined}
                      >
                        <Moon className="h-4 w-4 shrink-0" style={{ color: theme === "dark" ? "var(--primary-color)" : undefined }} />
                        <div className="text-left">
                          <p className="text-xs font-semibold">Dark Mode</p>
                          <p className="text-[10px] text-zinc-500">Deep obsidian & liquid glow</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleThemeChange("light")}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border transition cursor-pointer ${theme === "light"
                          ? "font-semibold shadow-sm"
                          : "bg-slate-100/60 dark:bg-black/20 border-slate-200 dark:border-white/[0.04] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                          }`}
                        style={theme === "light" ? {
                          backgroundColor: "color-mix(in srgb, var(--primary-color) 15%, transparent)",
                          borderColor: "color-mix(in srgb, var(--primary-color) 50%, transparent)",
                          color: "var(--primary-color)"
                        } : undefined}
                      >
                        <Sun className="h-4 w-4 text-amber-500 shrink-0" />
                        <div className="text-left">
                          <p className="text-xs font-semibold">Light Mode</p>
                          <p className="text-[10px] text-zinc-500">Crisp clean card style</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* PREMIUM COLOR PRESETS */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold text-zinc-500">Premium Dribbble-inspired Color Palettes</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {THEME_PRESETS.map((preset) => {
                        const colors = isLight ? preset.light : preset.dark;
                        const isSelected = paletteId === preset.id || (primaryColor.toLowerCase() === colors.primary.toLowerCase() && secondaryColor.toLowerCase() === colors.secondary.toLowerCase());
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleApplyPreset(preset)}
                            className={`p-2.5 rounded-xl border flex flex-col gap-1.5 transition text-left cursor-pointer ${isSelected
                              ? "shadow-sm font-semibold"
                              : "bg-slate-100/60 dark:bg-black/30 border-slate-200 dark:border-white/[0.03] text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-white/[0.08]"
                              }`}
                            style={isSelected ? {
                              backgroundColor: `color-mix(in srgb, ${colors.primary} 12%, transparent)`,
                              borderColor: `color-mix(in srgb, ${colors.primary} 50%, transparent)`,
                              color: isLight ? colors.primary : `color-mix(in srgb, ${colors.primary} 85%, white)`
                            } : undefined}
                          >
                            <div className="flex justify-between items-center w-full">
                              <span className="text-[10px] font-bold truncate leading-none">{preset.name}</span>
                              {isSelected && <Check className="h-3 w-3 shrink-0" style={{ color: colors.primary }} />}
                            </div>
                            <div className="flex gap-1 items-center">
                              {/* Color chips preview */}
                              <div className="h-3.5 w-3.5 rounded-full border border-black/10 dark:border-white/10" style={{ backgroundColor: colors.primary }} />
                              <div className="h-3.5 w-3.5 rounded-full border border-black/10 dark:border-white/10" style={{ backgroundColor: colors.secondary }} />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom color picker overrides */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/[0.03]">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-500">Custom Accent Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={primaryColor}
                          onChange={e => {
                            setPaletteId("custom");
                            setPrimaryColor(e.target.value);
                          }}
                          className="h-8 w-8 rounded-lg border border-white/[0.05] bg-transparent cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={primaryColor}
                          onChange={e => {
                            setPaletteId("custom");
                            setPrimaryColor(e.target.value);
                          }}
                          className="flex-1 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.05] rounded-xl px-3.5 py-1.5 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-500">Custom Background Canvas</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={secondaryColor}
                          onChange={e => {
                            setPaletteId("custom");
                            setSecondaryColor(e.target.value);
                          }}
                          className="h-8 w-8 rounded-lg border border-white/[0.05] bg-transparent cursor-pointer shrink-0"
                        />
                        <input
                          type="text"
                          value={secondaryColor}
                          onChange={e => {
                            setPaletteId("custom");
                            setSecondaryColor(e.target.value);
                          }}
                          className="flex-1 bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.05] rounded-xl px-3.5 py-1.5 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Fonts and Sizes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/[0.03]">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 flex items-center gap-1.5">
                        <Type className="h-3.5 w-3.5" /> Font Family
                      </span>
                      <select
                        value={fontFamily}
                        onChange={e => setFontFamily(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.05] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-zinc-300 outline-none"
                      >
                        <option value="Inter">Inter (Sleek Clean Sans)</option>
                        <option value="Outfit">Outfit (Rounded Modern Geometric)</option>
                        <option value="Jakarta">Plus Jakarta Sans (Modern Executive Sans)</option>
                        <option value="Space">Space Grotesk (Tech Editorial Neo-Grotesque)</option>
                        <option value="Sora">Sora (Futuristic Geometric)</option>
                        <option value="Mono">JetBrains Mono (Developer Console)</option>
                        <option value="Serif">Playfair Display (Luxury Editorial Serif)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold text-zinc-500 flex items-center gap-1.5">
                        <Layout className="h-3.5 w-3.5" /> Font Size Scale
                      </span>
                      <select
                        value={fontSize}
                        onChange={e => setFontSize(e.target.value)}
                        className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                      >
                        <option value="12px">Compact Ultra (12px)</option>
                        <option value="14px">Sleek Medium (14px - Default)</option>
                        <option value="15px">Comfortable (15px)</option>
                        <option value="16px">Large Scale (16px)</option>
                      </select>
                    </div>
                  </div>

                  {/* Card Border Stroke */}
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-500">Card Border Stroke</label>
                      <select
                        value={borderWidth}
                        onChange={e => setBorderWidth(e.target.value)}
                        className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                      >
                        <option value="0px">Border-Free Panels (0px)</option>
                        <option value="1px">Hairline Saturated (1px)</option>
                        <option value="2px">Vibrant Outline (2px)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-zinc-500">Card Ambient Glow</label>
                      <select
                        value={glowIntensity}
                        onChange={e => setGlowIntensity(e.target.value)}
                        className="w-full bg-slate-100/90 dark:bg-black/40 border border-slate-200/80 dark:border-white/[0.05] rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-zinc-200 outline-none"
                      >
                        <option value="0.0">No Glow (0%)</option>
                        <option value="0.12">Dim Glow (12%)</option>
                        <option value="0.25">Standard Glow (25%)</option>
                        <option value="0.45">Bright Glow (45%)</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3 bg-white/[0.01] border border-white/[0.02] rounded-xl text-[10px] text-zinc-500 flex gap-2">
                    <HelpCircle className="h-4 w-4 text-zinc-500 shrink-0" />
                    <p>Appearance settings update CSS custom properties globally. Scaling applies immediately upon clicking **Save Settings**.</p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div >
  );
}
