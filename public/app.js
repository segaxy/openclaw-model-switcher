const loginCard = document.getElementById('loginCard');
const mainApp = document.getElementById('mainApp');
const loginPasswordEl = document.getElementById('loginPassword');
const btnLogin = document.getElementById('btnLogin');
const loginMsgEl = document.getElementById('loginMsg');

const langSelect = document.getElementById('langSelect');
const fmtPill = document.getElementById('fmtPill');
const cfgPathEl = document.getElementById('cfgPath');
const cfgPathInput = document.getElementById('cfgPathInput');
const btnApplyConfigPath = document.getElementById('btnApplyConfigPath');
const defaultPrimaryEl = document.getElementById('defaultPrimary');
const defaultFallbacksEl = document.getElementById('defaultFallbacks');
const providersWrap = document.getElementById('providersWrap');
const agentsBody = document.getElementById('agentsBody');
const msgEl = document.getElementById('msg');

const btnReload = document.getElementById('btnReload');
const btnSave = document.getElementById('btnSave');
const btnApplyDefault = document.getElementById('btnApplyDefault');
const btnRestore = document.getElementById('btnRestore');
const btnRestartGateway = document.getElementById('btnRestartGateway');
const btnAddDefaultFallback = document.getElementById('btnAddDefaultFallback');
const btnAddProvider = document.getElementById('btnAddProvider');

const navChangePassword = document.getElementById('navChangePassword');
const navLogout = document.getElementById('navLogout');

const changePwdModal = document.getElementById('changePwdModal');
const modalOldPasswordEl = document.getElementById('modalOldPassword');
const modalNewPasswordEl = document.getElementById('modalNewPassword');
const changePwdMsgEl = document.getElementById('changePwdMsg');
const btnModalCancel = document.getElementById('btnModalCancel');
const btnModalConfirm = document.getElementById('btnModalConfirm');

const I18N = {
  'zh-CN': {
    pageTitle: 'OpenClaw 模型切换器',
    lang: '语言',
    loginTitle: '登录',
    loginPasswordLabel: '访问密码',
    loginPasswordPlaceholder: '输入访问密码',
    loginBtn: '登录',
    mainTitle: 'OpenClaw 模型切换器',

    quickNavTitle: '快速导航',
    navConfig: '配置文件',
    navProviders: 'AI 供应商管理',
    navDefaultModel: '主模型管理',
    navAgents: 'Agents 模型管理',
    navGateway: '重启网关生效',
    navChangePassword: '修改密码',
    navLogout: '退出登录',

    configTitle: '配置文件',
    configPathLabel: '配置文件路径（可编辑）',
    configPathPlaceholder: '如 /root/.openclaw/openclaw.json',
    applyConfigPathBtn: '应用路径并重载',
    currentLoadedLabel: '当前加载：',

    providersTitle: 'AI 供应商管理',
    providersHint: '每个供应商模型分左右两栏：左侧已配置模型（双击删除），右侧供应商同步模型（双击添加到左侧）。模型面板可收起。',
    addProviderBtn: '+ 添加供应商',

    defaultModelTitle: '主模型管理',
    defaultPrimaryLabel: '默认主模型（primary）',
    defaultFallbackLabel: '默认备用模型（fallbacks）',
    addDefaultFallbackBtn: '+ 添加备用模型',

    agentsTitle: 'Agents 模型管理',
    agentsHint: 'Agent 主模型留空 = 继承默认模型；支持为每个 Agent 配置独立备用模型列表。',
    thIndex: '#',
    thAgentId: 'Agent ID',
    thPrimary: '主模型 (primary)',
    thFallbacks: '备用模型 (fallbacks)',

    reloadBtn: '刷新',
    saveBtn: '保存当前配置',
    applyDefaultBtn: '默认模型应用到全部 Agent',
    restoreBtn: '恢复上一次备份',

    gatewayTitle: '网关操作',
    gatewayHint: '切换/新增模型后通常需要重启 OpenClaw Gateway 才会完全生效。',
    restartGatewayBtn: '重启 OpenClaw Gateway',

    modalTitle: '修改密码',
    modalOldPasswordLabel: '旧密码',
    modalOldPasswordPlaceholder: '当前密码',
    modalNewPasswordLabel: '新密码（至少 8 位）',
    modalNewPasswordPlaceholder: '新密码',
    modalCancel: '取消',
    modalConfirm: '确认修改',

    msgLoading: '加载中...',
    msgLoaded: '已加载。',
    msgNeedLogin: '请先登录。',
    msgLoginSuccess: '登录成功',
    msgLogoutSuccess: '已退出登录',
    msgEnterPwd: '请输入密码',
    msgLoginFail: '登录失败：{error}',
    msgFillBothPwd: '请填写旧密码和新密码',
    msgChangePwdFail: '修改密码失败：{error}',
    msgPwdChangedRelogin: '密码已修改成功',
    msgPwdCloseTip: '点击确认后将关闭页面，请重新打开并登录。',

    msgRestarting: '正在重启 OpenClaw Gateway，请稍候...',
    msgRestartFail: '重启失败：{error}',
    msgSaveOk: '保存成功。备份: {backupPath}',
    msgAppliedOk: '已将默认模型应用到全部 Agent。备份: {backupPath}',
    msgRestoredOk: '已恢复: {restoredFrom}',
    msgRestartHint: '⚠️ 配置已变更，建议执行：openclaw gateway restart',

    errPathEmpty: '配置文件路径不能为空',
    errPathAbsolute: '配置文件路径必须是绝对路径（以 / 开头）',
    errPathExt: '配置文件路径必须以 .json 或 .toml 结尾',

    fallbackInherit: '（继承默认）',
    btnDelete: '删除',
    btnAdd: '+ 添加',
    empty: '（空）',
    dblClickAction: '双击操作',

    providerIdLabel: '供应商 ID（如 openai / anthropic / deepseek）',
    providerTypeLabel: '类型',
    removeProviderBtn: '删除供应商',
    modelListSummary: '模型列表（可收起）',
    configuredModelsTitle: '左侧：已配置模型（双击删除）',
    syncedModelsTitle: '右侧：供应商同步模型（双击添加）',
    customModelPlaceholder: '手动添加模型，如 {id}/model-name',
    addModelBtn: '添加模型',
    confirmChangeProviderType: '确认变更供应商类型？\n供应商: {provider}\n{from} -> {to}',

    openclawRestarted: 'OpenClaw gateway restarted',
    stdoutPrefix: 'stdout: ',
    stderrPrefix: 'stderr: ',
  },
  'en-US': {
    pageTitle: 'OpenClaw Model Switcher',
    lang: 'Language',
    loginTitle: 'Login',
    loginPasswordLabel: 'Access Password',
    loginPasswordPlaceholder: 'Enter password',
    loginBtn: 'Login',
    mainTitle: 'OpenClaw Model Switcher',

    quickNavTitle: 'Quick Navigation',
    navConfig: 'Config File',
    navProviders: 'AI Providers',
    navDefaultModel: 'Default Model',
    navAgents: 'Agents Models',
    navGateway: 'Gateway Restart',
    navChangePassword: 'Change Password',
    navLogout: 'Logout',

    configTitle: 'Config File',
    configPathLabel: 'Config file path (editable)',
    configPathPlaceholder: 'e.g. /root/.openclaw/openclaw.json',
    applyConfigPathBtn: 'Apply path and reload',
    currentLoadedLabel: 'Current: ',

    providersTitle: 'AI Providers',
    providersHint: 'Each provider has two columns: left = configured models (double-click to remove), right = synced models (double-click to add). Panels are collapsible.',
    addProviderBtn: '+ Add Provider',

    defaultModelTitle: 'Default Model',
    defaultPrimaryLabel: 'Default primary model',
    defaultFallbackLabel: 'Default fallback models',
    addDefaultFallbackBtn: '+ Add fallback',

    agentsTitle: 'Agents Models',
    agentsHint: 'Empty primary means inherit default model; each agent supports its own fallback list.',
    thIndex: '#',
    thAgentId: 'Agent ID',
    thPrimary: 'Primary',
    thFallbacks: 'Fallbacks',

    reloadBtn: 'Reload',
    saveBtn: 'Save current config',
    applyDefaultBtn: 'Apply default model to all agents',
    restoreBtn: 'Restore last backup',

    gatewayTitle: 'Gateway Actions',
    gatewayHint: 'After model changes, restart OpenClaw Gateway to fully apply.',
    restartGatewayBtn: 'Restart OpenClaw Gateway',

    modalTitle: 'Change Password',
    modalOldPasswordLabel: 'Current Password',
    modalOldPasswordPlaceholder: 'Current password',
    modalNewPasswordLabel: 'New Password (min 8 chars)',
    modalNewPasswordPlaceholder: 'New password',
    modalCancel: 'Cancel',
    modalConfirm: 'Confirm',

    msgLoading: 'Loading...',
    msgLoaded: 'Loaded.',
    msgNeedLogin: 'Please login first.',
    msgLoginSuccess: 'Login successful',
    msgLogoutSuccess: 'Logged out',
    msgEnterPwd: 'Please enter password',
    msgLoginFail: 'Login failed: {error}',
    msgFillBothPwd: 'Please input both current and new passwords',
    msgChangePwdFail: 'Change password failed: {error}',
    msgPwdChangedRelogin: 'Password changed successfully',
    msgPwdCloseTip: 'Click OK to close this page, then reopen and login.',

    msgRestarting: 'Restarting OpenClaw Gateway, please wait...',
    msgRestartFail: 'Restart failed: {error}',
    msgSaveOk: 'Saved. Backup: {backupPath}',
    msgAppliedOk: 'Applied default model to all agents. Backup: {backupPath}',
    msgRestoredOk: 'Restored from: {restoredFrom}',
    msgRestartHint: '⚠️ Config changed. Recommended: openclaw gateway restart',

    errPathEmpty: 'Config path cannot be empty',
    errPathAbsolute: 'Config path must be an absolute path (start with /)',
    errPathExt: 'Config path must end with .json or .toml',

    fallbackInherit: '(inherit default)',
    btnDelete: 'Delete',
    btnAdd: '+ Add',
    empty: '(empty)',
    dblClickAction: 'Double-click action',

    providerIdLabel: 'Provider ID (e.g. openai / anthropic / deepseek)',
    providerTypeLabel: 'Type',
    removeProviderBtn: 'Remove Provider',
    modelListSummary: 'Model lists (collapsible)',
    configuredModelsTitle: 'Left: configured models (double-click to remove)',
    syncedModelsTitle: 'Right: synced models (double-click to add)',
    customModelPlaceholder: 'Add custom model, e.g. {id}/model-name',
    addModelBtn: 'Add Model',
    confirmChangeProviderType: 'Confirm provider type change?\nProvider: {provider}\n{from} -> {to}',

    openclawRestarted: 'OpenClaw gateway restarted',
    stdoutPrefix: 'stdout: ',
    stderrPrefix: 'stderr: ',
  },
};

let modelOptions = [];
let lastConfig = null;
let currentConfigPath = '';
let currentLang = localStorage.getItem('ocms.lang') || 'zh-CN';

function getDict() {
  return I18N[currentLang] || I18N['zh-CN'];
}

function t(key, vars = {}) {
  const dict = getDict();
  const fallback = I18N['zh-CN'][key] || key;
  let s = dict[key] || fallback;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function setPlaceholder(id, text) {
  const el = document.getElementById(id);
  if (el) el.placeholder = text;
}

function applyI18nStatic() {
  document.title = t('pageTitle');
  if (langSelect) langSelect.value = currentLang;

  setText('langLabel', t('lang'));
  setText('loginTitle', t('loginTitle'));
  setText('loginPasswordLabel', t('loginPasswordLabel'));
  setPlaceholder('loginPassword', t('loginPasswordPlaceholder'));
  if (btnLogin) btnLogin.textContent = t('loginBtn');

  const mainTitleEl = document.getElementById('mainTitle');
  if (mainTitleEl) mainTitleEl.childNodes[0].nodeValue = `${t('mainTitle')} `;

  setText('quickNavTitle', t('quickNavTitle'));
  setText('navConfig', t('navConfig'));
  setText('navProviders', t('navProviders'));
  setText('navDefaultModel', t('navDefaultModel'));
  setText('navAgents', t('navAgents'));
  setText('navGateway', t('navGateway'));
  setText('navChangePassword', t('navChangePassword'));
  setText('navLogout', t('navLogout'));

  setText('configTitle', t('configTitle'));
  setText('configPathLabel', t('configPathLabel'));
  setPlaceholder('cfgPathInput', t('configPathPlaceholder'));
  if (btnApplyConfigPath) btnApplyConfigPath.textContent = t('applyConfigPathBtn');
  setText('currentLoadedLabel', t('currentLoadedLabel'));

  setText('providersTitle', t('providersTitle'));
  setText('providersHint', t('providersHint'));
  if (btnAddProvider) btnAddProvider.textContent = t('addProviderBtn');

  setText('defaultModelTitle', t('defaultModelTitle'));
  setText('defaultPrimaryLabel', t('defaultPrimaryLabel'));
  setText('defaultFallbackLabel', t('defaultFallbackLabel'));
  if (btnAddDefaultFallback) btnAddDefaultFallback.textContent = t('addDefaultFallbackBtn');

  setText('agentsTitle', t('agentsTitle'));
  setText('agentsHint', t('agentsHint'));
  setText('thIndex', t('thIndex'));
  setText('thAgentId', t('thAgentId'));
  setText('thPrimary', t('thPrimary'));
  setText('thFallbacks', t('thFallbacks'));

  if (btnReload) btnReload.textContent = t('reloadBtn');
  if (btnSave) btnSave.textContent = t('saveBtn');
  if (btnApplyDefault) btnApplyDefault.textContent = t('applyDefaultBtn');
  if (btnRestore) btnRestore.textContent = t('restoreBtn');

  setText('gatewayTitle', t('gatewayTitle'));
  setText('gatewayHint', t('gatewayHint'));
  if (btnRestartGateway) btnRestartGateway.textContent = t('restartGatewayBtn');

  setText('changePwdTitle', t('modalTitle'));
  setText('modalOldPasswordLabel', t('modalOldPasswordLabel'));
  setPlaceholder('modalOldPassword', t('modalOldPasswordPlaceholder'));
  setText('modalNewPasswordLabel', t('modalNewPasswordLabel'));
  setPlaceholder('modalNewPassword', t('modalNewPasswordPlaceholder'));
  if (btnModalCancel) btnModalCancel.textContent = t('modalCancel');
  if (btnModalConfirm) btnModalConfirm.textContent = t('modalConfirm');
}

function initSectionNavHighlight() {
  const navLinks = Array.from(document.querySelectorAll('.side-nav a[href^="#section-"]'));
  if (!navLinks.length) return;

  const linkById = new Map();
  navLinks.forEach((a) => {
    const id = (a.getAttribute('href') || '').replace('#', '');
    if (id) linkById.set(id, a);
  });

  const setActive = (id) => {
    navLinks.forEach((a) => a.classList.remove('active'));
    const active = linkById.get(id);
    if (active) active.classList.add('active');
  };

  const sections = Array.from(linkById.keys())
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length) setActive(visible[0].target.id);
    },
    { rootMargin: '-30% 0px -55% 0px', threshold: [0.05, 0.2, 0.4, 0.6] }
  );

  sections.forEach((s) => observer.observe(s));
  setActive(sections[0].id);
}

function setMsg(text, ok = true) {
  msgEl.className = ok ? 'ok' : 'err';
  msgEl.textContent = text;
}

function setLoginMsg(text, ok = true) {
  if (!loginMsgEl) return;
  loginMsgEl.className = ok ? 'ok' : 'err';
  loginMsgEl.textContent = text;
}

function setChangePwdMsg(text, ok = true) {
  if (!changePwdMsgEl) return;
  changePwdMsgEl.className = ok ? 'ok' : 'err';
  changePwdMsgEl.textContent = text;
}

function showMainApp() {
  loginCard?.classList.add('hidden');
  mainApp?.classList.remove('hidden');
}

function showLogin() {
  mainApp?.classList.add('hidden');
  loginCard?.classList.remove('hidden');
}

function openChangePasswordModal() {
  modalOldPasswordEl.value = '';
  modalNewPasswordEl.value = '';
  setChangePwdMsg('', true);
  changePwdModal?.classList.add('show');
  setTimeout(() => modalOldPasswordEl?.focus(), 0);
}

function closeChangePasswordModal() {
  changePwdModal?.classList.remove('show');
}

function closeCurrentPage() {
  try {
    window.close();
  } catch {
    // ignore
  }
  setTimeout(() => {
    try {
      window.location.replace('about:blank');
    } catch {
      // ignore
    }
  }, 50);
}

async function api(path, options = {}) {
  const r = await fetch(path, {
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const j = await r.json().catch(() => ({ ok: false, error: 'invalid server response' }));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  if (!j.ok) throw new Error(j.error || 'request failed');
  return j;
}

function uniq(items) {
  const out = [];
  const seen = new Set();
  for (const x of items || []) {
    const v = String(x || '').trim();
    if (!v || seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

function optionHtml(value, selected = '') {
  const sel = value === selected ? 'selected' : '';
  return `<option value="${escapeHtml(value)}" ${sel}>${escapeHtml(value)}</option>`;
}

function escapeHtml(s) {
  return String(s || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildModelSelect(current = '', allowEmpty = false) {
  const options = [];
  if (allowEmpty) options.push(`<option value="">${t('fallbackInherit')}</option>`);
  for (const m of modelOptions) options.push(optionHtml(m, current));
  if (current && !modelOptions.includes(current)) options.push(optionHtml(current, current));
  return `<select>${options.join('')}</select>`;
}

function buildProviderTypeSelect(current = '') {
  const preset = ['openai-compatible', 'openai', 'anthropic', 'google', 'azure-openai', 'groq'];
  const options = [];
  for (const tt of preset) options.push(optionHtml(tt, current));
  if (current && !preset.includes(current)) options.push(optionHtml(current, current));
  return `<select class="provider-type">${options.join('')}</select>`;
}

function createFallbackItem(current = '') {
  const wrap = document.createElement('div');
  wrap.className = 'fallback-item';
  wrap.innerHTML = `${buildModelSelect(current, false)}<button type="button">${t('btnDelete')}</button>`;
  wrap.querySelector('button').addEventListener('click', () => wrap.remove());
  return wrap;
}

function renderFallbackList(container, values = []) {
  container.innerHTML = '';
  for (const v of values) container.appendChild(createFallbackItem(v));
}

function getFallbackList(container) {
  const out = [];
  container.querySelectorAll('.fallback-item select').forEach((s) => {
    const v = (s.value || '').trim();
    if (v && !out.includes(v)) out.push(v);
  });
  return out;
}

function renderDefaultModel(defaultModel) {
  defaultPrimaryEl.innerHTML = modelOptions.map((m) => optionHtml(m, defaultModel.primary || '')).join('');
  if (!defaultModel.primary && modelOptions.length) defaultPrimaryEl.value = modelOptions[0];
  renderFallbackList(defaultFallbacksEl, defaultModel.fallbacks || []);
}

function getProviderSyncedModels(providerId) {
  const pid = String(providerId || '').trim();
  const prefix = pid ? `${pid}/` : '';

  const pool = [];
  if (Array.isArray(lastConfig?.modelOptions)) pool.push(...lastConfig.modelOptions);
  if (Array.isArray(lastConfig?.providers)) {
    for (const p of lastConfig.providers) pool.push(...(Array.isArray(p.modelIds) ? p.modelIds : []));
  }

  const all = uniq(pool);
  if (!pid) return all;

  const prefixed = all.filter((m) => m.startsWith(prefix));
  if (prefixed.length) return prefixed;
  return all;
}

function renderSimpleModelList(container, values, onDoubleClick) {
  container.innerHTML = '';
  if (!values.length) {
    const empty = document.createElement('div');
    empty.className = 'muted';
    empty.textContent = t('empty');
    container.appendChild(empty);
    return;
  }

  for (const v of values) {
    const item = document.createElement('div');
    item.className = 'model-item';
    item.textContent = v;
    item.title = t('dblClickAction');
    item.addEventListener('dblclick', () => onDoubleClick(v));
    container.appendChild(item);
  }
}

function renderProviderCard(provider) {
  const card = document.createElement('div');
  card.className = 'provider-card';

  const pid = String(provider.id || '').trim();
  const ptype = String(provider.type || 'openai-compatible').trim() || 'openai-compatible';
  const configured = uniq(Array.isArray(provider.modelIds) ? provider.modelIds : []);

  card.innerHTML = `
    <div class="provider-head">
      <div>
        <label>${t('providerIdLabel')}</label>
        <input class="provider-id" value="${escapeHtml(pid)}" placeholder="provider id" />
      </div>
      <div>
        <label>${t('providerTypeLabel')}</label>
        ${buildProviderTypeSelect(ptype)}
      </div>
      <div>
        <button type="button" class="warn remove-provider">${t('removeProviderBtn')}</button>
      </div>
    </div>
    <details class="provider-panel" open>
      <summary>${t('modelListSummary')}</summary>
      <div class="provider-lists">
        <div class="model-list-wrap">
          <div class="model-list-title">${t('configuredModelsTitle')}</div>
          <div class="model-list configured-list"></div>
          <div class="add-custom-row">
            <input class="custom-model-input" placeholder="${escapeHtml(t('customModelPlaceholder', { id: pid || 'provider' }))}" />
            <button type="button" class="secondary add-custom-model">${t('addModelBtn')}</button>
          </div>
        </div>
        <div class="model-list-wrap">
          <div class="model-list-title">${t('syncedModelsTitle')}</div>
          <div class="model-list synced-list"></div>
        </div>
      </div>
    </details>
  `;

  const configuredListEl = card.querySelector('.configured-list');
  const providerTypeEl = card.querySelector('.provider-type');

  let localConfigured = [...configured];
  let currentProviderType = ptype;
  const isExistingProvider = !!pid;

  const refreshLists = () => {
    const currentProviderId = (card.querySelector('.provider-id')?.value || '').trim();
    const synced = getProviderSyncedModels(currentProviderId);

    renderSimpleModelList(configuredListEl, localConfigured, (model) => {
      localConfigured = localConfigured.filter((x) => x !== model);
      refreshLists();
    });

    const syncedListEl = card.querySelector('.synced-list');
    renderSimpleModelList(syncedListEl, synced, (model) => {
      if (!localConfigured.includes(model)) localConfigured.push(model);
      localConfigured = uniq(localConfigured);
      refreshLists();
    });
  };

  card.querySelector('.add-custom-model').addEventListener('click', () => {
    const input = card.querySelector('.custom-model-input');
    const v = (input.value || '').trim();
    if (!v) return;
    if (!localConfigured.includes(v)) localConfigured.push(v);
    localConfigured = uniq(localConfigured);
    input.value = '';
    refreshLists();
  });

  card.querySelector('.provider-id').addEventListener('change', refreshLists);

  if (providerTypeEl) {
    providerTypeEl.addEventListener('change', () => {
      const nextType = (providerTypeEl.value || '').trim() || 'openai-compatible';
      if (isExistingProvider && nextType !== currentProviderType) {
        const ok = window.confirm(t('confirmChangeProviderType', {
          provider: pid,
          from: currentProviderType,
          to: nextType,
        }));
        if (!ok) {
          providerTypeEl.value = currentProviderType;
          return;
        }
      }
      currentProviderType = nextType;
    });
  }

  card.querySelector('.remove-provider').addEventListener('click', () => card.remove());

  card.getProviderData = () => {
    const id = (card.querySelector('.provider-id')?.value || '').trim();
    const type = currentProviderType;
    return { id, type, modelIds: uniq(localConfigured) };
  };

  refreshLists();
  return card;
}

function renderProviders(providers = []) {
  providersWrap.innerHTML = '';
  for (const p of providers) providersWrap.appendChild(renderProviderCard(p));
}

function collectProviders() {
  const out = [];
  providersWrap.querySelectorAll('.provider-card').forEach((card) => {
    if (typeof card.getProviderData !== 'function') return;
    out.push(card.getProviderData());
  });
  return out;
}

function renderAgents(agents) {
  agentsBody.innerHTML = '';

  for (const a of agents) {
    const tr = document.createElement('tr');
    tr.dataset.index = String(a.index);

    const primaryCell = buildModelSelect(a.primary || '', true);
    tr.innerHTML = `
      <td>${a.index}</td>
      <td>${escapeHtml(a.id || '')}</td>
      <td class="primary-cell">${primaryCell}</td>
      <td><div class="fallbacks"></div><button type="button" class="secondary add-fb">${t('btnAdd')}</button></td>
    `;

    const fbDiv = tr.querySelector('.fallbacks');
    renderFallbackList(fbDiv, a.fallbacks || []);

    tr.querySelector('.add-fb').addEventListener('click', () => {
      fbDiv.appendChild(createFallbackItem(''));
    });

    agentsBody.appendChild(tr);
  }
}

function collectAgents() {
  const result = [];
  agentsBody.querySelectorAll('tr[data-index]').forEach((tr) => {
    const index = Number(tr.dataset.index);
    const primary = (tr.querySelector('.primary-cell select')?.value || '').trim();
    const fallbacks = getFallbackList(tr.querySelector('.fallbacks'));
    result.push({ index, primary, fallbacks });
  });
  return result;
}

function showRestartHint(extra = '') {
  const hint = t('msgRestartHint');
  setMsg(extra ? `${extra}\n${hint}` : hint, true);
}

function validateConfigPathInput(raw, allowEmpty = true) {
  const v = String(raw || '').trim();
  if (!v && allowEmpty) return { ok: true, value: '' };
  if (!v) return { ok: false, error: t('errPathEmpty') };
  if (!v.startsWith('/')) return { ok: false, error: t('errPathAbsolute') };
  if (!/\.(json|toml)$/i.test(v)) return { ok: false, error: t('errPathExt') };
  return { ok: true, value: v };
}

async function loadConfig() {
  setMsg(t('msgLoading'), true);
  const q = currentConfigPath ? `?configPath=${encodeURIComponent(currentConfigPath)}` : '';
  const j = await api(`/api/config${q}`);
  lastConfig = j;

  currentConfigPath = j.configPath || currentConfigPath;
  cfgPathEl.textContent = j.configPath;
  if (cfgPathInput && !cfgPathInput.value) cfgPathInput.value = j.configPath;
  fmtPill.textContent = j.format.toUpperCase();

  modelOptions = Array.isArray(j.modelOptions) ? j.modelOptions : [];
  renderDefaultModel(j.defaultModel || { primary: '', fallbacks: [] });
  renderProviders(j.providers || []);
  renderAgents(j.agents || []);

  setMsg(t('msgLoaded'), true);
}

async function bootAuth() {
  try {
    const me = await api('/api/me');
    if (me.authed) {
      showMainApp();
      await loadConfig();
      return;
    }
    showLogin();
    setLoginMsg(t('msgNeedLogin'), true);
  } catch (e) {
    showLogin();
    setLoginMsg(e.message, false);
  }
}

btnAddDefaultFallback.addEventListener('click', () => {
  defaultFallbacksEl.appendChild(createFallbackItem(''));
});

btnAddProvider.addEventListener('click', () => {
  providersWrap.appendChild(renderProviderCard({ id: '', type: 'openai-compatible', modelIds: [] }));
});

btnApplyConfigPath.addEventListener('click', async () => {
  try {
    const v = validateConfigPathInput(cfgPathInput?.value, true);
    if (!v.ok) return setMsg(v.error, false);
    currentConfigPath = v.value;
    await loadConfig();
  } catch (e) {
    setMsg(e.message, false);
  }
});

btnReload.addEventListener('click', async () => {
  try {
    const v = validateConfigPathInput(cfgPathInput?.value, true);
    if (!v.ok) return setMsg(v.error, false);
    currentConfigPath = v.value;
    await loadConfig();
  } catch (e) {
    setMsg(e.message, false);
  }
});

btnSave.addEventListener('click', async () => {
  try {
    const v = validateConfigPathInput(cfgPathInput?.value, true);
    if (!v.ok) return setMsg(v.error, false);
    currentConfigPath = v.value;

    const payload = {
      configPath: currentConfigPath,
      defaultModel: {
        primary: (defaultPrimaryEl.value || '').trim(),
        fallbacks: getFallbackList(defaultFallbacksEl),
      },
      providers: collectProviders(),
      agents: collectAgents(),
    };

    const j = await api('/api/save', { method: 'POST', body: JSON.stringify(payload) });

    showRestartHint(t('msgSaveOk', { backupPath: j.backupPath }));
    await loadConfig();
  } catch (e) {
    setMsg(e.message, false);
  }
});

btnApplyDefault.addEventListener('click', async () => {
  try {
    const v = validateConfigPathInput(cfgPathInput?.value, true);
    if (!v.ok) return setMsg(v.error, false);
    currentConfigPath = v.value;

    const j = await api('/api/apply-default-to-all', {
      method: 'POST',
      body: JSON.stringify({ configPath: currentConfigPath }),
    });
    showRestartHint(t('msgAppliedOk', { backupPath: j.backupPath }));
    await loadConfig();
  } catch (e) {
    setMsg(e.message, false);
  }
});

btnRestore.addEventListener('click', async () => {
  try {
    const v = validateConfigPathInput(cfgPathInput?.value, true);
    if (!v.ok) return setMsg(v.error, false);
    currentConfigPath = v.value;

    const j = await api('/api/restore-last-backup', {
      method: 'POST',
      body: JSON.stringify({ configPath: currentConfigPath }),
    });
    showRestartHint(t('msgRestoredOk', { restoredFrom: j.restoredFrom }));
    await loadConfig();
  } catch (e) {
    setMsg(e.message, false);
  }
});

btnRestartGateway.addEventListener('click', async () => {
  try {
    setMsg(t('msgRestarting'), true);
    const j = await api('/api/restart-gateway', { method: 'POST' });
    const out = [j.message || t('openclawRestarted')];
    if (j.stdout) out.push(`${t('stdoutPrefix')}${j.stdout}`);
    if (j.stderr) out.push(`${t('stderrPrefix')}${j.stderr}`);
    setMsg(out.join('\n'), true);
  } catch (e) {
    setMsg(t('msgRestartFail', { error: e.message }), false);
  }
});

btnLogin?.addEventListener('click', async () => {
  try {
    const pwd = String(loginPasswordEl?.value || '');
    if (!pwd) return setLoginMsg(t('msgEnterPwd'), false);
    await api('/api/login', { method: 'POST', body: JSON.stringify({ password: pwd }) });
    loginPasswordEl.value = '';
    setLoginMsg(t('msgLoginSuccess'), true);
    showMainApp();
    await loadConfig();
  } catch (e) {
    setLoginMsg(t('msgLoginFail', { error: e.message }), false);
  }
});

loginPasswordEl?.addEventListener('keydown', async (ev) => {
  if (ev.key === 'Enter') btnLogin?.click();
});

navLogout?.addEventListener('click', async (ev) => {
  ev.preventDefault();
  try {
    await api('/api/logout', { method: 'POST' });
  } catch {
    // ignore
  }
  showLogin();
  setLoginMsg(t('msgLogoutSuccess'), true);
});

navChangePassword?.addEventListener('click', (ev) => {
  ev.preventDefault();
  openChangePasswordModal();
});

btnModalCancel?.addEventListener('click', () => {
  closeChangePasswordModal();
});

changePwdModal?.addEventListener('click', (ev) => {
  if (ev.target === changePwdModal) closeChangePasswordModal();
});

btnModalConfirm?.addEventListener('click', async () => {
  try {
    const oldPassword = String(modalOldPasswordEl?.value || '');
    const newPassword = String(modalNewPasswordEl?.value || '');
    if (!oldPassword || !newPassword) return setChangePwdMsg(t('msgFillBothPwd'), false);

    await api('/api/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    });

    setChangePwdMsg(t('msgPwdChangedRelogin'), true);
    const ok = window.confirm(`${t('msgPwdChangedRelogin')}\n${t('msgPwdCloseTip')}`);
    if (ok) closeCurrentPage();
  } catch (e) {
    setChangePwdMsg(t('msgChangePwdFail', { error: e.message }), false);
  }
});

modalNewPasswordEl?.addEventListener('keydown', async (ev) => {
  if (ev.key === 'Enter') btnModalConfirm?.click();
});

langSelect?.addEventListener('change', async () => {
  currentLang = langSelect.value || 'zh-CN';
  localStorage.setItem('ocms.lang', currentLang);
  applyI18nStatic();
  if (mainApp && !mainApp.classList.contains('hidden')) {
    await loadConfig();
  }
});

if (!I18N[currentLang]) currentLang = 'zh-CN';
applyI18nStatic();
initSectionNavHighlight();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // ignore PWA registration failures
    });
  });
}

bootAuth();
