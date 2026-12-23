import { app, BrowserWindow, ipcMain, protocol } from "electron";
import fs from "fs";
import path from "path";
import { initDatabase, getDb } from "./db/client";
import * as schema from "./db/schema";
import { eq, desc } from "drizzle-orm";
import { executeAiChat, testAiConnection } from "./ai/service";

// Register custom privileged scheme before app ready so that styles, fonts, and scripts load
protocol.registerSchemesAsPrivileged([
  {
    scheme: "app",
    privileges: {
      standard: true,
      secure: true,
      allowServiceWorkers: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || "application/octet-stream";
}

let mainWindow: BrowserWindow | null = null;

async function waitForDevServer(url: string, maxRetries = 30, delayMs = 1000): Promise<void> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        console.log("[Dev] Next.js dev server is ready");
        return;
      }
    } catch {
      // Server not ready yet
    }
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
  console.warn("[Dev] Next.js dev server did not become ready in time, proceeding anyway");
}

function createWindow() {
  const isDev = !app.isPackaged && process.env.NODE_ENV !== "production";

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: "hiddenInset", // Sleek macOS style window controls
    backgroundColor: "#020204", // Match Tailwind background
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    // Wait for Next.js dev server to be ready before loading
    waitForDevServer("http://localhost:3000").then(() => {
      mainWindow?.loadURL("http://localhost:3000");
      mainWindow?.webContents.openDevTools();
    });
  } else {
    // In production, load the Next.js exported build via the privileged app:// scheme
    // This allows absolute paths like /_next/static/css/... to resolve properly
    mainWindow.loadURL("app://creator-os/index.html");
  }

  // Allow toggling DevTools with F12 or Ctrl+Shift+I in both dev and production
  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.key === "F12" || (input.control && input.shift && input.key.toLowerCase() === "i")) {
      mainWindow?.webContents.toggleDevTools();
      event.preventDefault();
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// App lifecycle
app.whenReady().then(async () => {
  // Protocol handler for app:// scheme to serve Next.js exported assets
  protocol.handle("app", async (request) => {
    try {
      const url = new URL(request.url);
      let decodedPath = decodeURIComponent(url.pathname);

      if (decodedPath === "/" || decodedPath === "") {
        decodedPath = "/index.html";
      }

      const cleanPath = decodedPath.startsWith("/") ? decodedPath.slice(1) : decodedPath;
      const outDir = path.join(app.getAppPath(), "out");
      let targetFile = path.join(outDir, cleanPath);

      // Handle directories and extension fallbacks for Next.js routes
      if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
        const htmlVariation = targetFile.endsWith(".html") ? targetFile : targetFile + ".html";
        const indexVariation = path.join(targetFile, "index.html");

        if (fs.existsSync(htmlVariation)) {
          targetFile = htmlVariation;
        } else if (fs.existsSync(indexVariation)) {
          targetFile = indexVariation;
        } else {
          // Fallback to index.html for SPA client-side routes
          targetFile = path.join(outDir, "index.html");
        }
      }

      const data = await fs.promises.readFile(targetFile);
      const mimeType = getMimeType(targetFile);

      return new Response(data, {
        status: 200,
        headers: {
          "Content-Type": mimeType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch (err) {
      console.error("[Protocol app] Error serving resource:", request.url, err);
      return new Response("Not found", { status: 404 });
    }
  });

  // Initialize Database asynchronously
  await initDatabase();

  // Register IPC listeners
  registerIpcHandlers();

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Register IPC handlers for database and AI services
function registerIpcHandlers() {
  // Get database path display
  ipcMain.handle("db:path", async () => {
    const isDev = !app.isPackaged;
    const dbFolder = isDev ? process.cwd() : app.getPath("userData");
    return path.join(dbFolder, "creatoros.db");
  });

  // Projects Handlers
  ipcMain.handle("projects:list", async () => {
    try {
      const db = getDb();
      return await db.select().from(schema.projects).orderBy(desc(schema.projects.updatedAt)).all();
    } catch (error) {
      console.error("[IPC] projects:list error:", error);
      throw error;
    }
  });

  ipcMain.handle("projects:create", async (_, project: typeof schema.projects.$inferInsert) => {
    try {
      const db = getDb();
      return await db.insert(schema.projects).values(project).run();
    } catch (error) {
      console.error("[IPC] projects:create error:", error);
      throw error;
    }
  });

  ipcMain.handle("projects:delete", async (_, id: string) => {
    try {
      const db = getDb();
      return await db.delete(schema.projects).where(eq(schema.projects.id, id)).run();
    } catch (error) {
      console.error("[IPC] projects:delete error:", error);
      throw error;
    }
  });

  // Ideas Handlers
  ipcMain.handle("ideas:list", async (_, projectId?: string) => {
    try {
      const db = getDb();
      if (projectId) {
        return await db.select().from(schema.ideas).where(eq(schema.ideas.projectId, projectId)).orderBy(desc(schema.ideas.updatedAt)).all();
      }
      return await db.select().from(schema.ideas).orderBy(desc(schema.ideas.updatedAt)).all();
    } catch (error) {
      console.error("[IPC] ideas:list error:", error);
      throw error;
    }
  });

  ipcMain.handle("ideas:get", async (_, id: string) => {
    try {
      const db = getDb();
      const results = await db.select().from(schema.ideas).where(eq(schema.ideas.id, id)).all();
      return results[0] || null;
    } catch (error) {
      console.error(`[IPC] ideas:get error for id ${id}:`, error);
      throw error;
    }
  });

  ipcMain.handle("ideas:create", async (_, idea: typeof schema.ideas.$inferInsert) => {
    try {
      const db = getDb();
      return await db.insert(schema.ideas).values(idea).run();
    } catch (error) {
      console.error("[IPC] ideas:create error:", error);
      throw error;
    }
  });

  ipcMain.handle("ideas:update", async (_, id: string, idea: Partial<typeof schema.ideas.$inferInsert>) => {
    try {
      const db = getDb();
      return await db.update(schema.ideas).set({ ...idea, updatedAt: new Date().toISOString() }).where(eq(schema.ideas.id, id)).run();
    } catch (error) {
      console.error(`[IPC] ideas:update error for id ${id}:`, error);
      throw error;
    }
  });

  ipcMain.handle("ideas:delete", async (_, id: string) => {
    try {
      const db = getDb();
      return await db.delete(schema.ideas).where(eq(schema.ideas.id, id)).run();
    } catch (error) {
      console.error(`[IPC] ideas:delete error for id ${id}:`, error);
      throw error;
    }
  });

  // Scripts Handlers
  ipcMain.handle("scripts:getByIdea", async (_, ideaId: string) => {
    try {
      const db = getDb();
      const results = await db.select().from(schema.scripts).where(eq(schema.scripts.ideaId, ideaId)).all();
      return results[0] || null;
    } catch (error) {
      console.error(`[IPC] scripts:getByIdea error for ideaId ${ideaId}:`, error);
      throw error;
    }
  });

  ipcMain.handle("scripts:update", async (_, script: typeof schema.scripts.$inferInsert) => {
    try {
      const db = getDb();
      // Use helper checking if script exists to update it, otherwise insert it
      const results = await db.select({ id: schema.scripts.id }).from(schema.scripts).where(eq(schema.scripts.id, script.id)).all();
      if (results.length > 0) {
        return await db.update(schema.scripts).set({
          title: script.title,
          content: script.content,
          durationEstimated: script.durationEstimated,
          readingTime: script.readingTime,
          status: script.status,
          updatedAt: new Date().toISOString()
        }).where(eq(schema.scripts.id, script.id)).run();
      } else {
        return await db.insert(schema.scripts).values(script).run();
      }
    } catch (error) {
      console.error("[IPC] scripts:update error:", error);
      throw error;
    }
  });

  // Analytics Handlers
  ipcMain.handle("analytics:get", async () => {
    try {
      const db = getDb();
      return await db.select().from(schema.analytics).all();
    } catch (error) {
      console.error("[IPC] analytics:get error:", error);
      throw error;
    }
  });

  ipcMain.handle("analytics:update", async (_, record: typeof schema.analytics.$inferInsert) => {
    try {
      const db = getDb();
      return await db.insert(schema.analytics).values(record).onConflictDoUpdate({
        target: schema.analytics.id,
        set: {
          views: record.views,
          ctr: record.ctr,
          retention: record.retention,
          subscribers: record.subscribers,
          rpm: record.rpm,
          watchTime: record.watchTime,
        }
      }).run();
    } catch (error) {
      console.error("[IPC] analytics:update error:", error);
      throw error;
    }
  });

  // Settings Handlers
  ipcMain.handle("settings:get", async () => {
    try {
      const db = getDb();
      const results = await db.select().from(schema.settings).where(eq(schema.settings.id, "global")).all();
      return results[0] || null;
    } catch (error) {
      console.error("[IPC] settings:get error:", error);
      throw error;
    }
  });

  ipcMain.handle("settings:update", async (_, records: Partial<typeof schema.settings.$inferInsert>) => {
    try {
      const db = getDb();
      return await db.update(schema.settings).set({ ...records, updatedAt: new Date().toISOString() }).where(eq(schema.settings.id, "global")).run();
    } catch (error) {
      console.error("[IPC] settings:update error:", error);
      throw error;
    }
  });

  // AI Chat Handler (tunnel to Ollama, OpenRouter, OpenCode, OpenAI, Gemini, Claude, etc.)
  ipcMain.handle("ai:chat", async (_, prompt: string) => {
    try {
      const db = getDb();
      const settingsList = await db.select().from(schema.settings).where(eq(schema.settings.id, "global")).all();
      const userSettings = settingsList[0];

      const provider = userSettings?.aiProvider || "ollama";
      const model = userSettings?.aiModel || "llama3.2";
      const endpoint = userSettings?.apiEndpoint || "";
      const apiKey = userSettings?.apiKey || "";

      return await executeAiChat({
        provider,
        model,
        endpoint,
        apiKey,
        prompt,
      });
    } catch (error) {
      console.error("[IPC] ai:chat error:", error);
      return `Error in AI processing: ${(error as Error).message}`;
    }
  });

  // AI Test Connection Handler
  ipcMain.handle("ai:test-connection", async (_, config: { provider: string; endpoint: string; model: string; key: string }) => {
    try {
      return await testAiConnection({
        provider: config.provider,
        endpoint: config.endpoint,
        model: config.model,
        key: config.key,
      });
    } catch (error) {
      return { success: false, message: `AI connection test error: ${(error as Error).message}` };
    }
  });

  // Database Backup Handler
  ipcMain.handle("db:backup", async () => {
    try {
      const db = getDb();
      const ideasList = await db.select().from(schema.ideas).all();
      const scriptsList = await db.select().from(schema.scripts).all();
      const settingsList = await db.select().from(schema.settings).all();
      const analyticsList = await db.select().from(schema.analytics).all();

      return {
        ideas: ideasList,
        scripts: scriptsList,
        settings: settingsList,
        analytics: analyticsList
      };
    } catch (error) {
      console.error("[Database Backup] Failed to backup database:", error);
      throw error;
    }
  });

  // Database Restore Handler
  ipcMain.handle("db:restore", async (_, backupData: any) => {
    try {
      const db = getDb();
      
      // Truncate tables first
      await db.delete(schema.ideas).run();
      await db.delete(schema.scripts).run();
      await db.delete(schema.analytics).run();
      await db.delete(schema.settings).run();

      // Restore ideas
      if (backupData.ideas?.length > 0) {
        for (const idea of backupData.ideas) {
          await db.insert(schema.ideas).values(idea).run();
        }
      }

      // Restore scripts
      if (backupData.scripts?.length > 0) {
        for (const script of backupData.scripts) {
          await db.insert(schema.scripts).values(script).run();
        }
      }

      // Restore analytics
      if (backupData.analytics?.length > 0) {
        for (const analytic of backupData.analytics) {
          await db.insert(schema.analytics).values(analytic).run();
        }
      }

      // Restore settings
      if (backupData.settings?.length > 0) {
        for (const setting of backupData.settings) {
          await db.insert(schema.settings).values(setting).run();
        }
      } else {
        // Fallback seed
        await db.insert(schema.settings).values({
          id: "global",
          theme: "dark",
          aiProvider: "ollama",
          aiModel: "llama3.2",
          updatedAt: new Date().toISOString(),
        }).run();
      }

      return { success: true };
    } catch (error) {
      console.error("[Database Restore] Failed to restore database:", error);
      throw error;
    }
  });

  // Database Clear Handler
  ipcMain.handle("db:clear", async () => {
    try {
      const db = getDb();
      
      await db.delete(schema.ideas).run();
      await db.delete(schema.scripts).run();
      await db.delete(schema.analytics).run();
      await db.delete(schema.settings).run();

      // Seed settings default
      await db.insert(schema.settings).values({
        id: "global",
        theme: "dark",
        aiProvider: "ollama",
        aiModel: "llama3.2",
        updatedAt: new Date().toISOString(),
      }).run();

      return { success: true };
    } catch (error) {
      console.error("[Database Clear] Failed to clear database:", error);
      throw error;
    }
  });
}
