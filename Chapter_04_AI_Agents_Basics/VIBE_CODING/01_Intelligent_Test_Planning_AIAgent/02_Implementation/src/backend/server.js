import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config, envPath, publicSettings, mergeSettings } from './config.js';
import { AppError, ISSUE_KEY, getIssue, testJira } from './jira.js';
import { buildPrompt, complete, missingSections, testLLM } from './llm.js';

const here = path.dirname(fileURLToPath(import.meta.url));
// Source of truth is 01_Plan; a synced copy (npm run sync-template) is used on Vercel.
const TEMPLATE_PATH = [path.resolve(here, '../../../01_Plan/Testplan_template.md'), path.join(here, 'Testplan_template.md')]
  .find((p) => fs.existsSync(p)) || '';
const DIST = path.resolve(here, '../../dist');

const app = express();
app.use(express.json({ limit: '100kb' }));

const wrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  const status = e instanceof AppError ? e.status : 500;
  if (!(e instanceof AppError)) console.error('Unexpected error:', e.message);
  res.status(status).json({ error: e instanceof AppError ? e.message : 'Unexpected server error.' });
});

app.get('/api/settings', (_req, res) => res.json(publicSettings()));

// Overrides live in memory only (lost on restart); .env is never written.
app.post('/api/settings', (req, res) => {
  Object.assign(config, mergeSettings(config, req.body));
  res.json(publicSettings());
});

app.post('/api/test/jira', wrap(async (req, res) => {
  res.json({ message: await testJira(mergeSettings(config, req.body).jira) });
}));

app.post('/api/test/llm', wrap(async (req, res) => {
  res.json({ message: await testLLM(mergeSettings(config, req.body).llm) });
}));

app.post('/api/testplan', wrap(async (req, res) => {
  const key = String(req.body?.issueKey || '').trim().toUpperCase();
  if (!ISSUE_KEY.test(key)) throw new AppError(400, 'Invalid Jira issue ID. Expected a format like QA-123.');
  if (!TEMPLATE_PATH) throw new AppError(500, 'Test plan template not found (01_Plan/Testplan_template.md).');
  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

  const issue = await getIssue(config.jira, key);
  const { system, user } = buildPrompt(template, issue);
  let plan = (await complete(config.llm, system, user)).trim();
  plan = plan.replace(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```$/, '$1');
  if (!plan) throw new AppError(502, 'The LLM returned an empty response.');

  res.json({
    plan,
    source: { key: issue.key, url: issue.url, summary: issue.summary },
    provider: config.llm.provider === 'groq' ? `Groq / ${config.llm.groqModel}` : `Ollama / ${config.llm.ollamaModel}`,
    warnings: missingSections(template, plan).map((h) => `Template section missing from output: ${h}`),
  });
}));

if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get('*', (_req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

export default app;

// Local run only; on Vercel the app is exported via api/index.js.
if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(`Backend on http://localhost:${config.port}`);
    console.log(`Config: ${envPath ? 'loaded .env' : 'no .env found'} | Jira ${config.jira.baseUrl ? 'configured' : 'NOT configured'} | LLM ${config.llm.provider}`);
  });
}
