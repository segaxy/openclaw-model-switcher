# OpenClaw Model Switcher / OpenClaw 模型切换器

A web GUI for OpenClaw model/provider configuration with authentication, backup/restore, and gateway restart.

一个用于 OpenClaw 模型与供应商配置的 Web GUI，支持登录鉴权、备份恢复、重启网关。

---

## Features / 功能

- Default model + per-agent model management / 默认模型 + Agent 模型管理
- Provider management + model list editing / 供应商管理 + 模型列表维护
- Config backup, restore, atomic write / 配置备份、恢复、原子写入
- Gateway restart from UI / 页面内重启 OpenClaw Gateway
- Password auth (bcrypt + session cookie + rate limit) / 密码认证（bcrypt + 会话 + 限流）
- Multi-language UI (zh-CN / en-US) / 中英双语界面
- PWA support (installable on desktop/mobile) / PWA 支持（可安装到桌面/移动端）

---

## Quick Start / 快速启动

```bash
cd /root/.openclaw/workspace-it/openclaw-model-switcher
npm install
MODEL_SWITCHER_PASSWORD='YourStrongPass123' HOST=0.0.0.0 PORT=17888 npm start
```

Access / 访问：
- `http://127.0.0.1:17888`
- `http://<server-ip>:17888`

---

## Install Script (Linux) / Linux 安装脚本

```bash
cd /root/.openclaw/workspace-it/openclaw-model-switcher
chmod +x install.sh
sudo APP_DIR=/root/.openclaw/workspace-it/openclaw-model-switcher \
  MODEL_SWITCHER_PASSWORD='YourStrongPass123' \
  PORT=17888 HOST=0.0.0.0 ./install.sh
```

Service name / 服务名：`openclaw-model-switcher`

```bash
sudo systemctl status openclaw-model-switcher
sudo systemctl restart openclaw-model-switcher
```

---

## Install Script (Windows) / Windows 安装脚本

```powershell
cd <project-dir>
PowerShell -ExecutionPolicy Bypass -File .\install.ps1 -AppDir "<project-dir>" -Port 17888 -Host "0.0.0.0" -Password "YourStrongPass123"
```

Creates startup task `OpenClawModelSwitcher`.
会创建开机启动任务 `OpenClawModelSwitcher`。

---

## PWA / 桌面安装

- `public/manifest.webmanifest`
- `public/sw.js`
- Icons: `public/icons/icon-192.png`, `public/icons/icon-512.png`

How to install / 安装方式：
- Chrome/Edge: open page → address bar install button / 打开页面后点地址栏安装按钮
- Mobile: "Add to Home Screen" / 添加到主屏幕

---

## Security / 安全说明

- Password hash stored at `data/auth.json` (bcrypt)
- Session cookie: HttpOnly
- Failed login lockout: 5 attempts / 5 minutes
- Write operations require auth

> Do not commit `data/auth.json`.
> 不要提交 `data/auth.json`。

---

## API (selected)

- `GET /api/me`
- `GET /api/config`
- `POST /api/save`
- `POST /api/apply-default-to-all`
- `POST /api/restore-last-backup`
- `POST /api/restart-gateway`
- `POST /api/login`
- `POST /api/logout`
- `POST /api/change-password`
- `GET /api/env`

---

## GitHub Publish (maintainer)

```bash
# in project root

git init
git add .
git commit -m "feat: model switcher with auth, i18n, pwa"
gh repo create openclaw-model-switcher --public --source=. --remote=origin --push
```

Then set About/Topics on GitHub as needed.
随后可在 GitHub 页面补充简介和 topics。
