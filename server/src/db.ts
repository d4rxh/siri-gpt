import { Database } from "bun:sqlite";
import path from "path";
import fs from "fs";

const DATA_DIR = path.resolve(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, "sirigpt.sqlite");
const db = new Database(DB_PATH);

// Enable WAL mode for high concurrency & performance
db.run("PRAGMA journal_mode = WAL;");
db.run("PRAGMA foreign_keys = ON;");

// Initialize Schema
db.run(`
  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    model TEXT NOT NULL DEFAULT 'mercury-2',
    pinned INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
`);

db.run(`
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    attachments TEXT DEFAULT '[]',
    research_sources TEXT DEFAULT '[]',
    rating TEXT DEFAULT NULL,
    model TEXT DEFAULT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY(conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
  );
`);

try {
  db.run(`ALTER TABLE messages ADD COLUMN research_sources TEXT DEFAULT '[]'`);
} catch {}

db.run(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

export interface Conversation {
  id: string;
  title: string;
  model: string;
  pinned: boolean;
  created_at: number;
  updated_at: number;
  message_count?: number;
  last_message?: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  attachments?: any;
  research_sources?: any;
  rating?: "up" | "down" | null;
  model?: string;
  created_at: number;
}

export const dbService = {
  // Conversations
  listConversations(): Conversation[] {
    const query = db.query(`
      SELECT 
        c.id, c.title, c.model, c.pinned, c.created_at, c.updated_at,
        COUNT(m.id) as message_count,
        (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
      FROM conversations c
      LEFT JOIN messages m ON c.id = m.conversation_id
      GROUP BY c.id
      ORDER BY c.pinned DESC, c.updated_at DESC
    `);
    const rows = query.all() as any[];
    return rows.map((r) => ({
      ...r,
      pinned: Boolean(r.pinned),
    }));
  },

  getConversation(id: string): (Conversation & { messages: Message[] }) | null {
    const convQuery = db.query(`SELECT * FROM conversations WHERE id = ?`);
    const conv = convQuery.get(id) as any;
    if (!conv) return null;

    const msgQuery = db.query(
      `SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`
    );
    const messages = msgQuery.all(id) as Message[];

    return {
      ...conv,
      pinned: Boolean(conv.pinned),
      messages: messages.map((m) => ({
        ...m,
        attachments: m.attachments ? JSON.parse(m.attachments) : [],
        research_sources: m.research_sources ? JSON.parse(m.research_sources) : [],
      })),
    };
  },

  createConversation(id: string, title: string, model: string = "mercury-2"): Conversation {
    const now = Date.now();
    const insert = db.query(
      `INSERT INTO conversations (id, title, model, pinned, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?)`
    );
    insert.run(id, title, model, now, now);
    return {
      id,
      title,
      model,
      pinned: false,
      created_at: now,
      updated_at: now,
    };
  },

  updateConversation(id: string, updates: Partial<Conversation>): void {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.title !== undefined) {
      fields.push("title = ?");
      values.push(updates.title);
    }
    if (updates.model !== undefined) {
      fields.push("model = ?");
      values.push(updates.model);
    }
    if (updates.pinned !== undefined) {
      fields.push("pinned = ?");
      values.push(updates.pinned ? 1 : 0);
    }

    fields.push("updated_at = ?");
    values.push(Date.now());
    values.push(id);

    db.run(`UPDATE conversations SET ${fields.join(", ")} WHERE id = ?`, values);
  },

  deleteConversation(id: string): void {
    db.run(`DELETE FROM conversations WHERE id = ?`, [id]);
  },

  clearAllConversations(): void {
    db.run(`DELETE FROM messages`);
    db.run(`DELETE FROM conversations`);
  },

  // Messages
  addMessage(msg: {
    id: string;
    conversation_id: string;
    role: "user" | "assistant" | "system";
    content: string;
    attachments?: any[];
    research_sources?: any[];
    model?: string;
  }): Message {
    const now = Date.now();
    const attachmentsStr = JSON.stringify(msg.attachments || []);
    const researchSourcesStr = JSON.stringify(msg.research_sources || []);
    db.run(
      `INSERT INTO messages (id, conversation_id, role, content, attachments, research_sources, model, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        msg.id,
        msg.conversation_id,
        msg.role,
        msg.content,
        attachmentsStr,
        researchSourcesStr,
        msg.model || null,
        now,
      ]
    );

    // Update conversation timestamp
    db.run(`UPDATE conversations SET updated_at = ? WHERE id = ?`, [
      now,
      msg.conversation_id,
    ]);

    return {
      id: msg.id,
      conversation_id: msg.conversation_id,
      role: msg.role,
      content: msg.content,
      attachments: attachmentsStr,
      research_sources: researchSourcesStr,
      model: msg.model,
      created_at: now,
    };
  },

  updateMessage(
    id: string,
    updates: { content?: string; rating?: "up" | "down" | null }
  ): void {
    const fields: string[] = [];
    const values: any[] = [];
    if (updates.content !== undefined) {
      fields.push("content = ?");
      values.push(updates.content);
    }
    if (updates.rating !== undefined) {
      fields.push("rating = ?");
      values.push(updates.rating);
    }
    if (fields.length === 0) return;
    values.push(id);
    db.run(`UPDATE messages SET ${fields.join(", ")} WHERE id = ?`, values);
  },

  // Settings
  getSettings(): Record<string, any> {
    const rows = db.query(`SELECT key, value FROM settings`).all() as any[];
    const res: Record<string, any> = {};
    for (const row of rows) {
      try {
        res[row.key] = JSON.parse(row.value);
      } catch {
        res[row.key] = row.value;
      }
    }
    return res;
  },

  setSetting(key: string, value: any): void {
    const valStr = JSON.stringify(value);
    db.run(
      `INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [key, valStr]
    );
  },
};
