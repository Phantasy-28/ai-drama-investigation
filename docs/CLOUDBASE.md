# CloudBase Hosting

本项目同时保留两套静态托管：

- GitHub Pages：`/ai-drama-investigation/`
- CloudBase Hosting：域名根路径 `/`

## 环境

- 站点：国内站（`cloud.tencent.com` / `tcb.cloud.tencent.com`）
- 环境 ID：`aidramainvestigation-d2a3064bf24`
- 区域：`ap-shanghai`
- 套餐：体验版
- Hosting 域名：`https://aidramainvestigation-d2a3064bf24-1542551984.tcloudbaseapp.com/`

## 构建

GitHub Pages 仍使用：

```bash
npm run build
```

CloudBase 必须使用根路径构建，否则资源会指向 `/ai-drama-investigation/`：

```bash
npm run build:cloudbase
```

对应 `vite.config.js` 的 `cloudbase` mode：`base: '/'`。

## 部署

首次登录（国内站）：

```bash
tcb login --intl false --flow web
tcb env use aidramainvestigation-d2a3064bf24
```

部署：

```bash
npm run build:cloudbase
tcb hosting deploy dist -e aidramainvestigation-d2a3064bf24 --verify
```

更新时重复这两条即可；GitHub Pages 的 workflow 不受影响。

## 注意

- CloudBase 与 GitHub Pages 是两个独立域名；CloudBase 不替换 GitHub Pages。
- 该站点没有前端路由 path，根路径构建即可；若后续加 history 路由，需在 Hosting 配置回退到 `index.html`。
- 不要把 API Key/Secret 写入仓库；CLI 登录凭证由 `tcb` 管理。
