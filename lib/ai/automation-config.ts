import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import { AiProviderKey } from "./types";

export interface AutomationConfig {
  enabled: boolean;
  scheduleTime: string; // e.g. "09:00"
  timezone: string; // e.g. "UTC"
  language: "bn" | "en"; // "bn" for Bengali, "en" for English
  niche: string;
  targetKeywords: string[];
  preferredEngine: AiProviderKey;
  researchProvider: "gemini-grounding" | "tavily" | "smart-offline";
  targetWordCount: number; // default 1200
  autoPublish: boolean; // true = publish live, false = save as draft
  pendingTopic?: string; // optional queued title for scheduled cron; automation stays off when empty
}

export interface AutomationLog {
  id: string;
  timestamp: string;
  topic: string;
  slug?: string;
  status: "published" | "draft" | "failed";
  engine: string;
  wordCount: number;
  sourcesCount: number;
  sources: { title: string; url: string }[];
  executionTimeMs: number;
  error?: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const CONFIG_FILE = path.join(DATA_DIR, "automation-config.json");
const LOGS_FILE = path.join(DATA_DIR, "automation-logs.json");

const DEFAULT_CONFIG: AutomationConfig = {
  enabled: false,
  scheduleTime: "14:30",
  timezone: "Asia/Dhaka",
  language: "bn",
  niche: "AI & Tech, Education, Islam, and Narsingdi Local Guides in Bangla",
  targetKeywords: [
    "AI & Tech",
    "Education & Learning",
    "Islamic Lifestyle",
    "Narsingdi Guide",
    "Next.js",
    "Productivity",
  ],
  preferredEngine: "gemini",
  researchProvider: "gemini-grounding",
  targetWordCount: 1200,
  autoPublish: true,
  pendingTopic: "",
};

// In-memory fallbacks
let memoryConfig: AutomationConfig = { ...DEFAULT_CONFIG };
let memoryLogs: AutomationLog[] = [];
let neonTablesInitialized = false;

function getNeonClient() {
  const dbUrl = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
  if (!dbUrl) return null;
  try {
    return neon(dbUrl);
  } catch (err) {
    console.warn("Could not initialize Neon client for automation:", err);
    return null;
  }
}

async function ensureNeonTables(sql: any) {
  if (neonTablesInitialized) return;
  await sql`
    CREATE TABLE IF NOT EXISTS automation_config (
      id TEXT PRIMARY KEY,
      config JSONB NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS automation_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      topic TEXT NOT NULL,
      slug TEXT,
      status TEXT NOT NULL,
      engine TEXT,
      word_count INT DEFAULT 0,
      sources_count INT DEFAULT 0,
      sources JSONB DEFAULT '[]'::jsonb,
      execution_time_ms INT DEFAULT 0,
      error TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;
  neonTablesInitialized = true;
}

function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.warn("Could not create data directory for automation:", err);
  }
}

function readLocalConfig(): AutomationConfig {
  try {
    ensureDataDir();
    if (fs.existsSync(CONFIG_FILE)) {
      const content = fs.readFileSync(CONFIG_FILE, "utf-8");
      const parsed = JSON.parse(content);
      if (parsed && typeof parsed === "object") {
        return { ...DEFAULT_CONFIG, ...parsed };
      }
    }
  } catch (err) {
    console.warn("Error reading automation-config.json:", err);
  }
  return memoryConfig;
}

function writeLocalConfig(config: AutomationConfig): void {
  memoryConfig = config;
  try {
    ensureDataDir();
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
  } catch (err) {
    console.warn("Error writing automation-config.json:", err);
  }
}

function readLocalLogs(): AutomationLog[] {
  try {
    ensureDataDir();
    if (fs.existsSync(LOGS_FILE)) {
      const content = fs.readFileSync(LOGS_FILE, "utf-8");
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Error reading automation-logs.json:", err);
  }
  return memoryLogs;
}

function writeLocalLogs(logs: AutomationLog[]): void {
  memoryLogs = logs;
  try {
    ensureDataDir();
    fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2), "utf-8");
  } catch (err) {
    console.warn("Error writing automation-logs.json:", err);
  }
}

export async function getAutomationConfig(): Promise<AutomationConfig> {
  const sql = getNeonClient();
  if (sql) {
    try {
      await ensureNeonTables(sql);
      const rows = (await sql`
        SELECT config FROM automation_config WHERE id = 'default' LIMIT 1
      `) as Array<{ config: Partial<AutomationConfig> }>;
      if (rows.length > 0 && rows[0].config && typeof rows[0].config === "object") {
        const merged = { ...DEFAULT_CONFIG, ...rows[0].config };
        memoryConfig = merged;
        return merged;
      }
    } catch (err) {
      console.warn("Failed fetching automation config from Neon, using file fallback:", err);
    }
  }

  return readLocalConfig();
}

export async function updateAutomationConfig(
  partial: Partial<AutomationConfig>
): Promise<AutomationConfig> {
  const current = await getAutomationConfig();
  const updated: AutomationConfig = { ...current, ...partial };
  memoryConfig = updated;

  const sql = getNeonClient();
  let savedToNeon = false;
  if (sql) {
    try {
      await ensureNeonTables(sql);
      await sql`
        INSERT INTO automation_config (id, config, updated_at)
        VALUES ('default', ${JSON.stringify(updated)}::jsonb, CURRENT_TIMESTAMP)
        ON CONFLICT (id) DO UPDATE SET
          config = EXCLUDED.config,
          updated_at = CURRENT_TIMESTAMP
      `;
      savedToNeon = true;
    } catch (err) {
      console.warn("Failed saving automation config to Neon, using file fallback:", err);
    }
  }

  if (!savedToNeon) {
    writeLocalConfig(updated);
  }
  return updated;
}

export async function getAutomationLogs(limit = 20): Promise<AutomationLog[]> {
  const safeLimit = Math.max(1, Math.min(200, Math.floor(limit) || 20));
  const sql = getNeonClient();
  if (sql) {
    try {
      await ensureNeonTables(sql);
      interface AutomationLogRow {
        id: string;
        timestamp: string;
        topic: string;
        slug: string | null;
        status: "published" | "draft" | "failed";
        engine: string | null;
        word_count: number | string | null;
        sources_count: number | string | null;
        sources: { title: string; url: string }[] | null;
        execution_time_ms: number | string | null;
        error: string | null;
      }
      const rows = (await sql`
        SELECT id, timestamp, topic, slug, status, engine, word_count,
               sources_count, sources, execution_time_ms, error
        FROM automation_logs
        ORDER BY created_at DESC
        LIMIT ${safeLimit}
      `) as AutomationLogRow[];
      return rows.map((r) => ({
        id: r.id,
        timestamp: r.timestamp,
        topic: r.topic,
        slug: r.slug || undefined,
        status: r.status,
        engine: r.engine || "gemini",
        wordCount: Number(r.word_count) || 0,
        sourcesCount: Number(r.sources_count) || 0,
        sources: Array.isArray(r.sources) ? r.sources : [],
        executionTimeMs: Number(r.execution_time_ms) || 0,
        error: r.error || undefined,
      }));
    } catch (err) {
      console.warn("Failed fetching automation logs from Neon, using file fallback:", err);
    }
  }

  return readLocalLogs().slice(0, safeLimit);
}

export async function appendAutomationLog(log: AutomationLog): Promise<void> {
  const sql = getNeonClient();
  let savedToNeon = false;
  if (sql) {
    try {
      await ensureNeonTables(sql);
      await sql`
        INSERT INTO automation_logs (
          id, timestamp, topic, slug, status, engine, word_count,
          sources_count, sources, execution_time_ms, error
        ) VALUES (
          ${log.id},
          ${log.timestamp},
          ${log.topic},
          ${log.slug || null},
          ${log.status},
          ${log.engine || "gemini"},
          ${log.wordCount || 0},
          ${log.sourcesCount || 0},
          ${JSON.stringify(log.sources || [])}::jsonb,
          ${log.executionTimeMs || 0},
          ${log.error || null}
        )
        ON CONFLICT (id) DO UPDATE SET
          timestamp = EXCLUDED.timestamp,
          topic = EXCLUDED.topic,
          slug = EXCLUDED.slug,
          status = EXCLUDED.status,
          engine = EXCLUDED.engine,
          word_count = EXCLUDED.word_count,
          sources_count = EXCLUDED.sources_count,
          sources = EXCLUDED.sources,
          execution_time_ms = EXCLUDED.execution_time_ms,
          error = EXCLUDED.error
      `;
      savedToNeon = true;
    } catch (err) {
      console.warn("Failed saving automation log to Neon, using file fallback:", err);
    }
  }

  if (!savedToNeon) {
    const currentLocal = readLocalLogs().filter((item) => item.id !== log.id);
    currentLocal.unshift(log);
    writeLocalLogs(currentLocal.slice(0, 100));
  }
}

export async function clearAutomationLogs(): Promise<void> {
  const sql = getNeonClient();
  let clearedInNeon = false;
  if (sql) {
    try {
      await ensureNeonTables(sql);
      await sql`DELETE FROM automation_logs`;
      clearedInNeon = true;
    } catch (err) {
      console.warn("Failed clearing automation logs from Neon:", err);
    }
  }

  if (!clearedInNeon) {
    writeLocalLogs([]);
  }
}
