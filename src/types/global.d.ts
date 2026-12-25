import type {
  Project,
  Idea,
  Script,
  AnalyticsRecord,
  Settings,
  Competitor,
  BackupData,
} from "../lib/ipc";

export interface ElectronAPI {
  projects: {
    list: () => Promise<Project[]>;
    create: (project: Project) => Promise<void>;
    delete: (id: string) => Promise<void>;
  };
  ideas: {
    list: (projectId?: string) => Promise<Idea[]>;
    get: (id: string) => Promise<Idea | null>;
    create: (idea: Idea) => Promise<void>;
    update: (id: string, idea: Partial<Idea>) => Promise<void>;
    delete: (id: string) => Promise<void>;
  };
  scripts: {
    getByIdea: (ideaId: string) => Promise<Script | null>;
    update: (script: Script) => Promise<void>;
  };
  analytics: {
    get: () => Promise<AnalyticsRecord[]>;
    update: (data: AnalyticsRecord) => Promise<void>;
  };
  settings: {
    get: () => Promise<Settings | null>;
    update: (data: Partial<Settings>) => Promise<void>;
  };
  competitors: {
    list: () => Promise<Competitor[]>;
    create: (competitor: Competitor) => Promise<void>;
    delete: (id: string) => Promise<void>;
  };
  ai: {
    chat: (prompt: string) => Promise<string>;
    testConnection: (config: {
      provider: string;
      endpoint: string;
      model: string;
      key: string;
    }) => Promise<{ success: boolean; message: string }>;
  };
  db: {
    path: () => Promise<string>;
    backup: () => Promise<BackupData>;
    restore: (data: BackupData) => Promise<{ success: boolean }>;
    clear: () => Promise<{ success: boolean }>;
  };
  platform: string;
}

declare global {
  interface Window {
    electron?: ElectronAPI;
  }
}

export {};
