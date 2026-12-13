// Loads configuration from the nearest .env (searching upward) and keeps
// Settings-page overrides in server memory only. Secrets never leave the server.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

function findEnv() {
  if (process.env.ENV_PATH) return process.env.ENV_PATH;
  let dir = here;
  while (true) {
    const p = path.join(dir, '.env');
    if (fs.existsSync(p)) return p;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function parseEnv(file) {
  const out = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*?)\s*$/);
    if (m && !line.trim().startsWith('#')) out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
}

export const envPath = findEnv();
const env = { ...(envPath ? parseEnv(envPath) : {}), ...process.env };

export const config = {
  jira: {
    baseUrl: (env.JIRA_BASE_URL || '').replace(/\/+$/, ''),
    email: env.JIRA_EMAIL || '',
    token: env.JIRA_TOKEN || '',
  },
  llm: {
    provider: env.LLM_PROVIDER || (env.GROQ_API_KEY ? 'groq' : 'ollama'),
    groqKey: env.GROQ_API_KEY || '',
    groqModel: env.GROQ_MODEL || 'openai/gpt-oss-120b',
    ollamaUrl: (env.OLLAMA_URL || 'http://localhost:11434').replace(/\/+$/, ''),
    ollamaModel: env.OLLAMA_MODEL || '',
  },
  port: Number(env.PORT) || 3001,
};

// Public view: no secret values, only whether they are set.
export function publicSettings() {
  const { jira, llm } = config;
  return {
    jira: { baseUrl: jira.baseUrl, email: jira.email, tokenSet: !!jira.token },
    llm: {
      provider: llm.provider, groqModel: llm.groqModel, groqKeySet: !!llm.groqKey,
      ollamaUrl: llm.ollamaUrl, ollamaModel: llm.ollamaModel,
    },
  };
}

// Merge non-empty values from the Settings page (blank secret = keep current).
export function mergeSettings(target, body = {}) {
  const j = body.jira || {}, l = body.llm || {};
  const t = structuredClone(target);
  if (j.baseUrl) {
    const url = String(j.baseUrl).trim().replace(/\/+$/, '');
    // Never send the stored token to a different host: a new URL requires a new token.
    if (url !== t.jira.baseUrl && !j.token) t.jira.token = '';
    t.jira.baseUrl = url;
  }
  if (j.email) t.jira.email = String(j.email).trim();
  if (j.token) t.jira.token = String(j.token).trim();
  if (l.provider === 'groq' || l.provider === 'ollama') t.llm.provider = l.provider;
  if (l.groqKey) t.llm.groqKey = String(l.groqKey).trim();
  if (l.groqModel) t.llm.groqModel = String(l.groqModel).trim();
  if (l.ollamaUrl) t.llm.ollamaUrl = String(l.ollamaUrl).trim().replace(/\/+$/, '');
  if (l.ollamaModel) t.llm.ollamaModel = String(l.ollamaModel).trim();
  return t;
}
