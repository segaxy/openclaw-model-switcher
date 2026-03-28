const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const express = require('express');
const TOML = require('@iarna/toml');
const { execFile } = require('child_process');
const { promisify } = require('util');
const crypto = require('crypto');

const execFileAsync = promisify(execFile);

const app = express();
const HOST = String(process.env.HOST || '0.0.0.0');
const PORT = Number(process.env.PORT || 17888);
const OPENCLAW_JSON = '/root/.openclaw/openclaw.json';
const DATA_DIR = path.join(__dirname, 'data');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_FAIL = 5;
const LOCK_MS = 5 * 60 * 1000;

const sessions = new Map(); // sid -> { iat }
const loginFails = new Map(); // ip -> { count, lockedUntil }

const CANDIDATES = [
  OPENCLAW_JSON,
  '/root/.openclaw/config.toml',
  '/root/.config/openclaw/config.toml',
];

function timestamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function uniq(items) {
  const out = [];
  const seen = new Set();
  for (const x of items) {
    const v = String(x || '').trim();
    if (!v || seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

async function exists(p) {
  try {
    await fsp.access(p, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

async function resolveConfigPath(preferredPath = '') {
  const preferred = String(preferredPath || '').trim();
  if (preferred) {
    if (!/\.(json|toml)$/i.test(preferred)) {
      const err = new Error('preferred config path must end with .json or .toml');
      err.code = 'INVALID_CONFIG_PATH';
      throw err;
    }
    if (await exists(preferred)) return preferred;
    const err = new Error(`preferred config path not found: ${preferred}`);
    err.code = 'CONFIG_NOT_FOUND';
    throw err;
  }

  for (const c of CANDIDATES) {
    if (await exists(c)) return c;
  }
  return null;
}

function parseCookies(req) {
  const raw = String(req.headers?.cookie || '');
  const out = {};
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (!k) continue;
    out[k] = decodeURIComponent(v);
  }
  return out;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 64, 'sha512').toString('hex');
  return { algo: 'pbkdf2-sha512', iter: 120000, salt, hash };
}

function verifyPassword(password, record) {
  if (!record || !record.salt || !record.hash) return false;
  const iter = Number(record.iter || 120000);
  const hash = crypto.pbkdf2Sync(password, record.salt, iter, 64, 'sha512').toString('hex');
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(record.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function ensureAuthFile() {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  if (!(await exists(AUTH_FILE))) {
    const initPassword = String(process.env.MODEL_SWITCHER_PASSWORD || '').trim();
    if (!initPassword) {
      const err = new Error('Auth not initialized: set MODEL_SWITCHER_PASSWORD then restart server');
      err.code = 'AUTH_INIT_REQUIRED';
      throw err;
    }
    if (initPassword.length < 8) {
      const err = new Error('MODEL_SWITCHER_PASSWORD must be at least 8 chars');
      err.code = 'AUTH_INIT_REQUIRED';
      throw err;
    }
    const p = hashPassword(initPassword);
    const doc = {
      version: 1,
      password: p,
      updatedAt: new Date().toISOString(),
    };
    await fsp.writeFile(AUTH_FILE, `${JSON.stringify(doc, null, 2)}\n`, 'utf8');
  }
}

async function readAuth() {
  await ensureAuthFile();
  const raw = await fsp.readFile(AUTH_FILE, 'utf8');
  const obj = JSON.parse(raw);
  return obj;
}

async function writeAuth(authObj) {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  await fsp.writeFile(AUTH_FILE, `${JSON.stringify(authObj, null, 2)}\n`, 'utf8');
}

function setSessionCookie(res, sid) {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  const secure = String(process.env.COOKIE_SECURE || '').toLowerCase() === 'true';
  const parts = [
    `sid=${encodeURIComponent(sid)}`,
    'Path=/',
    `Max-Age=${maxAgeSec}`,
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (secure) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', 'sid=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax');
}

function clientIp(req) {
  const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return xff || req.ip || req.socket?.remoteAddress || 'unknown';
}

function getFailState(ip) {
  const now = Date.now();
  const state = loginFails.get(ip) || { count: 0, lockedUntil: 0 };
  if (state.lockedUntil && state.lockedUntil <= now) {
    state.count = 0;
    state.lockedUntil = 0;
  }
  return state;
}

function registerLoginFail(ip) {
  const now = Date.now();
  const s = getFailState(ip);
  s.count += 1;
  if (s.count >= MAX_FAIL) {
    s.lockedUntil = now + LOCK_MS;
  }
  loginFails.set(ip, s);
  return s;
}

function registerLoginSuccess(ip) {
  loginFails.delete(ip);
}

function authRequired(req, res, next) {
  const cookies = parseCookies(req);
  const sid = String(cookies.sid || '');
  if (!sid) return res.status(401).json({ ok: false, error: 'unauthorized', code: 'UNAUTHORIZED' });

  const s = sessions.get(sid);
  if (!s) return res.status(401).json({ ok: false, error: 'unauthorized', code: 'UNAUTHORIZED' });

  if (Date.now() - s.iat > SESSION_TTL_MS) {
    sessions.delete(sid);
    clearSessionCookie(res);
    return res.status(401).json({ ok: false, error: 'session expired', code: 'SESSION_EXPIRED' });
  }

  req.sessionId = sid;
  next();
}

async function isDockerEnvironment() {
  if (await exists('/.dockerenv')) return true;
  try {
    const cg = await fsp.readFile('/proc/1/cgroup', 'utf8');
    return /docker|containerd|kubepods/i.test(cg);
  } catch {
    return false;
  }
}

async function detectInstallMode() {
  const inDocker = await isDockerEnvironment();
  const hasOpenclaw = await execFileAsync('bash', ['-lc', 'command -v openclaw >/dev/null 2>&1; echo $?']).then(r => String(r.stdout || '').trim() === '0').catch(() => false);
  const hasDocker = await execFileAsync('bash', ['-lc', 'command -v docker >/dev/null 2>&1; echo $?']).then(r => String(r.stdout || '').trim() === '0').catch(() => false);
  return { inDocker, hasOpenclaw, hasDocker };
}

function parseModelBlock(v) {
  if (typeof v === 'string') {
    const primary = v.trim();
    return { primary, fallbacks: [] };
  }
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const primary = String(v.primary || '').trim();
    const fallbacks = uniq(Array.isArray(v.fallbacks) ? v.fallbacks : []);
    return { primary, fallbacks };
  }
  return { primary: '', fallbacks: [] };
}

function validateModel(model) {
  if (typeof model !== 'string') return 'model must be string';
  const x = model.trim();
  if (!x) return 'model cannot be empty';
  if (x.length > 200) return 'model too long (max 200)';
  return null;
}

function validateModelList(list) {
  if (!Array.isArray(list)) return 'fallbacks must be array';
  for (let i = 0; i < list.length; i++) {
    const e = validateModel(list[i]);
    if (e) return `fallback[${i}] invalid: ${e}`;
  }
  return null;
}

function validateProviderId(id) {
  const x = String(id || '').trim();
  if (!x) return 'provider id cannot be empty';
  if (!/^[a-zA-Z0-9._-]{1,80}$/.test(x)) {
    return 'provider id must match /^[a-zA-Z0-9._-]{1,80}$/';
  }
  return null;
}

function ensureJsonDefaultModel(obj) {
  if (!obj.agents || typeof obj.agents !== 'object') obj.agents = {};
  if (!obj.agents.defaults || typeof obj.agents.defaults !== 'object') obj.agents.defaults = {};
  if (!obj.agents.defaults.model || typeof obj.agents.defaults.model !== 'object') {
    obj.agents.defaults.model = {};
  }
}

function ensureProvidersRoot(obj) {
  if (!obj.models || typeof obj.models !== 'object') obj.models = {};
  if (!obj.models.providers || typeof obj.models.providers !== 'object') obj.models.providers = {};
}

function stripProviderPrefix(providerId, modelId) {
  const v = String(modelId || '').trim();
  const p = `${providerId}/`;
  if (v.startsWith(p)) return v.slice(p.length);
  return v;
}

function normalizeProviderModelId(providerId, id) {
  const v = String(id || '').trim();
  if (!v) return '';
  return v.includes('/') ? v : `${providerId}/${v}`;
}

function getJsonDefaultModel(obj) {
  const m = parseModelBlock(obj?.agents?.defaults?.model);
  if (!m.primary && typeof obj?.default_model === 'string') {
    return { primary: obj.default_model.trim(), fallbacks: [] };
  }
  return m;
}

function getAgentArray(obj) {
  return Array.isArray(obj?.agents?.list) ? obj.agents.list : null;
}

function parseProviders(obj) {
  const providersObj = obj?.models?.providers || {};
  const providers = [];

  for (const [providerId, providerVal] of Object.entries(providersObj)) {
    const provider = providerVal && typeof providerVal === 'object' ? providerVal : {};
    const type = String(provider.type || provider.provider || 'openai-compatible').trim();

    const modelsRaw = Array.isArray(provider.models) ? provider.models : [];
    const modelIds = [];
    for (const m of modelsRaw) {
      let id = '';
      if (typeof m === 'string') id = m;
      else if (m && typeof m === 'object') id = m.id || m.model || '';
      const normalized = normalizeProviderModelId(providerId, id);
      if (normalized && !modelIds.includes(normalized)) modelIds.push(normalized);
    }

    providers.push({
      id: providerId,
      type,
      modelIds,
    });
  }

  providers.sort((a, b) => a.id.localeCompare(b.id));
  return providers;
}

function applyProvidersToObj(obj, incomingProviders) {
  ensureProvidersRoot(obj);
  const existing = obj.models.providers || {};
  const next = {};

  for (const p of incomingProviders) {
    const id = String(p.id || '').trim();
    const type = String(p.type || 'openai-compatible').trim() || 'openai-compatible';
    const modelIds = uniq(Array.isArray(p.modelIds) ? p.modelIds : []);

    const base = existing[id] && typeof existing[id] === 'object' ? { ...existing[id] } : {};
    base.type = type;

    base.models = modelIds.map((mid) => {
      const stripped = stripProviderPrefix(id, mid);
      return { id: stripped || mid };
    });

    next[id] = base;
  }

  obj.models.providers = next;
}

function collectAllModelsFromConfig(obj, defaultModel, agents, providers) {
  const fromDefaults = Object.keys(obj?.agents?.defaults?.models || {});

  const fromProviders = [];
  for (const p of providers) {
    fromProviders.push(...p.modelIds);
  }

  const fromCurrent = [defaultModel.primary, ...defaultModel.fallbacks];
  for (const a of agents) fromCurrent.push(a.primary, ...a.fallbacks);

  return uniq([...fromDefaults, ...fromProviders, ...fromCurrent]).sort((a, b) => a.localeCompare(b));
}

function serializeConfig(format, obj) {
  if (format === 'json') return `${JSON.stringify(obj, null, 2)}\n`;
  return TOML.stringify(obj);
}

async function backupAndAtomicWrite(filePath, content) {
  const backupPath = `${filePath}.bak-${timestamp()}`;
  await fsp.copyFile(filePath, backupPath);

  const tmpPath = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  await fsp.writeFile(tmpPath, content, 'utf8');
  await fsp.rename(tmpPath, filePath);

  return backupPath;
}

async function latestBackup(filePath) {
  const dir = path.dirname(filePath);
  const base = path.basename(filePath);
  const entries = await fsp.readdir(dir);
  const backups = entries.filter((x) => x.startsWith(`${base}.bak-`)).sort();
  if (!backups.length) return null;
  return path.join(dir, backups[backups.length - 1]);
}

async function readConfig(preferredPath = '') {
  const cfgPath = await resolveConfigPath(preferredPath);
  if (!cfgPath) {
    const err = new Error('OpenClaw config not found in expected paths');
    err.code = 'CONFIG_NOT_FOUND';
    throw err;
  }

  const raw = await fsp.readFile(cfgPath, 'utf8');
  const isJson = cfgPath.endsWith('.json');

  const obj = isJson ? JSON.parse(raw) : TOML.parse(raw);
  const arr = getAgentArray(obj) || [];

  const defaultModel = isJson
    ? getJsonDefaultModel(obj)
    : (() => {
        const d = parseModelBlock(obj.default_model || obj?.agents?.defaults?.model || '');
        return d.primary ? d : { primary: String(obj.default_model || '').trim(), fallbacks: [] };
      })();

  const agents = arr.map((a, i) => {
    const m = parseModelBlock(a.model);
    return {
      index: i,
      id: a.id || a.name || `agent_${i}`,
      primary: m.primary,
      fallbacks: m.fallbacks,
    };
  });

  const providers = parseProviders(obj);
  const modelOptions = collectAllModelsFromConfig(obj, defaultModel, agents, providers);

  return {
    cfgPath,
    format: isJson ? 'json' : 'toml',
    obj,
    defaultModel,
    agents,
    providers,
    modelOptions,
  };
}

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/env', async (_req, res) => {
  try {
    const mode = await detectInstallMode();
    res.json({ ok: true, mode });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message, code: 'ENV_DETECT_ERROR' });
  }
});

app.get('/api/me', (req, res) => {
  const cookies = parseCookies(req);
  const sid = String(cookies.sid || '');
  const s = sid ? sessions.get(sid) : null;
  if (!s) return res.json({ ok: true, authed: false });
  if (Date.now() - s.iat > SESSION_TTL_MS) {
    sessions.delete(sid);
    clearSessionCookie(res);
    return res.json({ ok: true, authed: false });
  }
  return res.json({ ok: true, authed: true });
});

app.post('/api/login', async (req, res) => {
  try {
    const ip = clientIp(req);
    const fs = getFailState(ip);
    if (fs.lockedUntil && fs.lockedUntil > Date.now()) {
      return res.status(429).json({
        ok: false,
        error: 'too many attempts, please retry later',
        retryAfterSec: Math.ceil((fs.lockedUntil - Date.now()) / 1000),
        code: 'LOGIN_LOCKED',
      });
    }

    const password = String(req.body?.password || '');
    const auth = await readAuth();
    if (!verifyPassword(password, auth.password)) {
      const st = registerLoginFail(ip);
      return res.status(401).json({
        ok: false,
        error: 'invalid credentials',
        remain: Math.max(0, MAX_FAIL - st.count),
        code: 'INVALID_CREDENTIALS',
      });
    }

    registerLoginSuccess(ip);
    const sid = crypto.randomBytes(24).toString('hex');
    sessions.set(sid, { iat: Date.now() });
    setSessionCookie(res, sid);
    return res.json({ ok: true, authed: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message, code: 'LOGIN_ERROR' });
  }
});

app.post('/api/logout', authRequired, async (req, res) => {
  sessions.delete(req.sessionId);
  clearSessionCookie(res);
  return res.json({ ok: true });
});

app.post('/api/change-password', authRequired, async (req, res) => {
  try {
    const oldPassword = String(req.body?.oldPassword || '');
    const newPassword = String(req.body?.newPassword || '');

    if (newPassword.length < 8) {
      return res.status(400).json({ ok: false, error: 'new password must be at least 8 chars', code: 'WEAK_PASSWORD' });
    }

    const auth = await readAuth();
    if (!verifyPassword(oldPassword, auth.password)) {
      return res.status(401).json({ ok: false, error: 'old password invalid', code: 'INVALID_OLD_PASSWORD' });
    }

    auth.password = hashPassword(newPassword);
    auth.updatedAt = new Date().toISOString();
    await writeAuth(auth);

    // 强制退出当前会话
    sessions.delete(req.sessionId);
    clearSessionCookie(res);

    return res.json({ ok: true, message: 'password updated, please login again' });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message, code: 'CHANGE_PASSWORD_ERROR' });
  }
});

app.get('/api/config', authRequired, async (req, res) => {
  try {
    const preferredPath = String(req.query?.configPath || '').trim();
    const data = await readConfig(preferredPath);
    res.json({
      ok: true,
      format: data.format,
      configPath: data.cfgPath,
      defaultModel: data.defaultModel,
      agents: data.agents,
      providers: data.providers,
      modelOptions: data.modelOptions,
      note: 'Agent primary empty means inherit default model',
    });
  } catch (e) {
    res.status(404).json({ ok: false, error: e.message, code: e.code || 'READ_ERROR' });
  }
});

app.post('/api/save', authRequired, async (req, res) => {
  try {
    const preferredPath = String(req.body?.configPath || '').trim();
    const defaultModel = req.body?.defaultModel || {};
    const agents = req.body?.agents || [];
    const providers = req.body?.providers;

    const primary = String(defaultModel.primary || '').trim();
    const fallbacks = uniq(defaultModel.fallbacks || []);

    const err1 = validateModel(primary);
    if (err1) return res.status(400).json({ ok: false, error: `defaultModel.primary invalid: ${err1}` });

    const err2 = validateModelList(fallbacks);
    if (err2) return res.status(400).json({ ok: false, error: `defaultModel.fallbacks invalid: ${err2}` });

    const data = await readConfig(preferredPath);
    const arr = getAgentArray(data.obj);
    if (!arr) return res.status(400).json({ ok: false, error: 'agents.list not found in config' });
    if (!Array.isArray(agents)) return res.status(400).json({ ok: false, error: 'agents must be array' });

    if (data.format === 'json') {
      ensureJsonDefaultModel(data.obj);
      data.obj.agents.defaults.model.primary = primary;
      if (fallbacks.length) data.obj.agents.defaults.model.fallbacks = fallbacks;
      else delete data.obj.agents.defaults.model.fallbacks;
    } else {
      data.obj.default_model = primary;
    }

    for (const a of agents) {
      if (typeof a.index !== 'number' || a.index < 0 || a.index >= arr.length) {
        return res.status(400).json({ ok: false, error: `invalid agent index: ${a.index}` });
      }

      const p = String(a.primary || '').trim();
      const fb = uniq(Array.isArray(a.fallbacks) ? a.fallbacks : []);
      const e2 = validateModelList(fb);
      if (e2) return res.status(400).json({ ok: false, error: `agent(${a.index}).fallbacks invalid: ${e2}` });

      if (!p) {
        delete arr[a.index].model;
        continue;
      }

      const e1 = validateModel(p);
      if (e1) return res.status(400).json({ ok: false, error: `agent(${a.index}).primary invalid: ${e1}` });

      arr[a.index].model = { primary: p };
      if (fb.length) arr[a.index].model.fallbacks = fb;
    }

    if (providers !== undefined) {
      if (!Array.isArray(providers)) {
        return res.status(400).json({ ok: false, error: 'providers must be array' });
      }

      for (let i = 0; i < providers.length; i++) {
        const p = providers[i] || {};
        const eId = validateProviderId(p.id);
        if (eId) return res.status(400).json({ ok: false, error: `providers[${i}].id invalid: ${eId}` });

        const type = String(p.type || '').trim();
        if (!type) return res.status(400).json({ ok: false, error: `providers[${i}].type cannot be empty` });

        const eModels = validateModelList(Array.isArray(p.modelIds) ? p.modelIds : []);
        if (eModels) return res.status(400).json({ ok: false, error: `providers[${i}].modelIds invalid: ${eModels}` });
      }

      const deDup = [];
      const seen = new Set();
      for (const p of providers) {
        const id = String(p.id).trim();
        if (seen.has(id)) {
          return res.status(400).json({ ok: false, error: `duplicate provider id: ${id}` });
        }
        seen.add(id);
        deDup.push({ id, type: String(p.type).trim(), modelIds: uniq(p.modelIds || []) });
      }

      applyProvidersToObj(data.obj, deDup);
    }

    const serialized = serializeConfig(data.format, data.obj);
    const backupPath = await backupAndAtomicWrite(data.cfgPath, serialized);

    res.json({
      ok: true,
      backupPath,
      restartRequired: true,
      restartHint: '模型/供应商配置变更后建议执行：openclaw gateway restart',
      message: 'Saved',
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message, code: 'SAVE_ERROR' });
  }
});

app.post('/api/apply-default-to-all', authRequired, async (req, res) => {
  try {
    const preferredPath = String(req.body?.configPath || '').trim();
    const data = await readConfig(preferredPath);
    const arr = getAgentArray(data.obj);
    if (!arr) return res.status(400).json({ ok: false, error: 'agents.list not found in config' });

    for (const a of arr) {
      a.model = { primary: data.defaultModel.primary };
      if (data.defaultModel.fallbacks.length) a.model.fallbacks = [...data.defaultModel.fallbacks];
    }

    const serialized = serializeConfig(data.format, data.obj);
    const backupPath = await backupAndAtomicWrite(data.cfgPath, serialized);

    res.json({
      ok: true,
      backupPath,
      restartRequired: true,
      restartHint: '模型变更后建议执行：openclaw gateway restart',
      message: 'Applied default model to all agents',
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message, code: 'APPLY_DEFAULT_ERROR' });
  }
});

app.post('/api/restore-last-backup', authRequired, async (req, res) => {
  try {
    const preferredPath = String(req.body?.configPath || '').trim();
    const cfgPath = await resolveConfigPath(preferredPath);
    if (!cfgPath) return res.status(404).json({ ok: false, error: 'Config not found' });

    const backup = await latestBackup(cfgPath);
    if (!backup) return res.status(404).json({ ok: false, error: 'No backup found' });

    const content = await fsp.readFile(backup, 'utf8');
    await backupAndAtomicWrite(cfgPath, content);

    res.json({
      ok: true,
      restoredFrom: backup,
      restartRequired: true,
      restartHint: '恢复配置后建议执行：openclaw gateway restart',
      message: 'Restored',
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message, code: 'RESTORE_ERROR' });
  }
});

app.post('/api/restart-gateway', authRequired, async (_req, res) => {
  try {
    const { stdout, stderr } = await execFileAsync('openclaw', ['gateway', 'restart'], {
      timeout: 120000,
      maxBuffer: 1024 * 1024,
    });

    res.json({
      ok: true,
      message: 'OpenClaw gateway restarted',
      stdout: String(stdout || '').trim(),
      stderr: String(stderr || '').trim(),
    });
  } catch (e) {
    const stdout = String(e?.stdout || '').trim();
    const stderr = String(e?.stderr || '').trim();
    res.status(500).json({
      ok: false,
      error: e.message || 'restart failed',
      stdout,
      stderr,
      code: 'RESTART_GATEWAY_ERROR',
    });
  }
});

app.listen(PORT, HOST, () => {
  console.log(`[openclaw-model-switcher] listening on http://${HOST}:${PORT}`);
});
