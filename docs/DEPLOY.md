# 部署手册（主会话执行）

## 0. 前置

- 工作目录：`D:\orca_workspace\AI 短剧狂飙\ai-drama-investigation`
- GitHub CLI 已登录 `Phantasy-28`（scopes: repo, workflow）
- 仓库名：`ai-drama-investigation`，public
- Pages：GitHub Actions 构建，project site
- URL 预期：`https://phantasy-28.github.io/ai-drama-investigation/`

## 1. 构建

```powershell
cd "D:\orca_workspace\AI 短剧狂飙\ai-drama-investigation"
npm ci
npm run build
```

检查：
- 0 error；
- `dist/index.html` 中资源路径带 `/ai-drama-investigation/`；
- `dist` 无 base64 图片；
- `dist/assets` 有 avif/webp/mp3。

## 2. 本地预览

```powershell
npm run preview
# http://localhost:4173/ai-drama-investigation/
```

## 3. Git

```powershell
git init -b main
git add .
git commit -m "feat: Vue 3 investigation demo with GSAP scroll and dual themes"
```

分包提交建议（若历史已存在则跳过）：
1. `chore: scaffold Vue 3 + Vite + GSAP`
2. `feat: migrate cover, intake and three-card infringement sequence`
3. `feat: migrate pleasure, spring, boundary and evidence board`
4. `feat: global dual theme and hybrid scroll`
5. `chore: optimize assets and add docs`
6. `ci: deploy GitHub Pages`

## 4. 创建仓库

```powershell
gh repo create Phantasy-28/ai-drama-investigation --public --source=. --remote=origin --push
```

若已存在：
```powershell
git remote add origin https://github.com/Phantasy-28/ai-drama-investigation.git
git push -u origin main
```

## 5. 开启 Pages（Actions）

```powershell
gh api -X POST repos/Phantasy-28/ai-drama-investigation/pages -f build_type=workflow
```

已存在则：
```powershell
gh api -X PUT repos/Phantasy-28/ai-drama-investigation/pages -f build_type=workflow
```

检查：
```powershell
gh api repos/Phantasy-28/ai-drama-investigation/pages
```

## 6. 等待 Actions

```powershell
gh run list --repo Phantasy-28/ai-drama-investigation --limit 5
gh run watch <run-id> --repo Phantasy-28/ai-drama-investigation --exit-status
```

失败时：
```powershell
gh run view <run-id> --log-failed
```

常见问题：
- `actions/configure-pages` 权限：workflow 必须有 `pages: write`、`id-token: write`、`contents: read`。
- base 路径不对：`vite.config.js` 生产 base 必须是 `/ai-drama-investigation/`。
- 404：仓库 Pages source 必须是 GitHub Actions；`dist` 不能少 `index.html`。
- 资源 404：不要用绝对 `/assets/...`；Vite 会处理 base。

## 7. 验证

```powershell
$u="https://phantasy-28.github.io/ai-drama-investigation/"
Invoke-WebRequest $u -UseBasicParsing | Select-Object StatusCode
```

再用浏览器/Playwright 打开：
- 首屏、封面、导览、三卡、图表、拼板、来源；
- 图片/音频 200；
- 主题切换；
- 移动端 390×844；
- `?reset=1`。

## 8. 回滚

```powershell
git log --oneline -5
git revert <commit>
git push origin main
```

## 9. 记录

把以下信息写入最终交付说明：
- 仓库 URL
- Pages URL
- 最新 commit
- Actions run id / 状态
- 构建时间
- 已知限制
