# 團譜製作器 | Band Chart Maker

純前端靜態團譜編輯與試聽網頁應用（支援桌機與 iPad Safari）。

## 本機開發啟動

```bash
node server.js
```

啟動後開啟 `http://127.0.0.1:3456`。

## GitHub Pages 部署說明

本專案已附帶 `.github/workflows/deploy-pages.yml` 與 `.nojekyll`：

1. 建立 GitHub Repository（建議公開 repo，例如 `band-chart-maker`）。
2. 將程式碼推播至 `main` 分支。
3. 至 GitHub Repo 的 **Settings → Pages → Build and deployment → Source**，選擇 **GitHub Actions**。
4. 工作流程完成後即可透過 `https://<你的帳號>.github.io/<repo-name>/` 使用。

### 啟用線上 Google 雲端硬碟備份

上線取得正式網址後，至 **Google Cloud Console → API 和服務 → 憑證 → Web OAuth 2.0 用戶端 ID**，將線上網址來源（`https://<你的帳號>.github.io`）加入 **「已授權的 JavaScript 來源」**。
