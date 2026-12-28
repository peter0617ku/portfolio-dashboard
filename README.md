# portfolio-dashboard

個人持股分析儀表板（GitHub Pages 靜態網站）。資料由 `actions_exercise` 每週本機流程產生並同步：`inventory_eps_check.json`、`portfolio_metrics.json`、`portfolio_ai_analysis.json`。

## 介面與 AI 分析

- 主表格上方區塊（基本搜尋與篩選、進階篩選、0050 配置進度、獲利了結提醒、加碼／停損觀察）皆為可展開／收合面板，預設收合；點擊面板標題即可平滑展開或收合，桌機與行動版一致。
- 「🎯 0050 配置進度」只顯示 `portfolio_metrics.json` 的配置、均線與回檔統計，不再顯示 AI 逢跌分批買入操作建議。
- AI 分析只包含獲利了結（模組二）與加碼／停損（模組三）；舊版 `portfolio_ai_analysis.json` 若仍殘留 `module1_0050` 會自動忽略、不顯示。

## 研究報告圖片預覽

- 庫存股票若有對應的最新研究報告截圖，主表格的「Name」欄旁，以及模組 2、3 持股卡片（含 ETF 卡片）標題旁會顯示「📄 報告」按鈕；找不到圖片的股票不顯示按鈕。
- 首次點擊會要求輸入報告密碼；密碼只用於瀏覽器端 WebCrypto 解密，不會上傳。可勾選「記住此裝置」，密碼存在此站的 `localStorage`（key：`portfolioDashboardReportPasswordV1`，與 stock-dashboard 分開）；右上角「🔒 報告解鎖／🔓 鎖定報告」可清除密碼並鎖定。
- 同一檔股票同一天有多券商報告時，Lightbox 會全部保留，可用「上一張／下一張」、方向鍵或按鈕切換，並顯示目前圖片的券商與報告日期；支援點擊／雙指縮放與拖曳。
- 報告按鈕的顯示由同步產生的 `reports/availability.json`（只含股號清單）決定；報告索引與圖片本身皆為加密檔。

### 相關檔案

| 檔案 | 說明 |
|---|---|
| `index.html` | 主頁面；加入報告鎖定按鈕、密碼 Modal、Lightbox、報告按鈕與 `noindex,nofollow,noarchive` meta |
| `report-viewer.js` | WebCrypto 解密、密碼工作階段、Lightbox 縮放與多圖切換 |
| `report-viewer.css` | 報告按鈕、Modal、Lightbox、Toast 樣式（適配明暗主題） |
| `robots.txt` | `Disallow: /reports/` |
| `reports/manifest.enc` | 加密後的報告索引（以股號為 key，內含圖片清單與券商／日期 metadata） |
| `reports/<hash>.bin` | AES-256-GCM 加密的 WebP 報告圖片 |
| `reports/availability.json` | 明文股號清單，只列目前庫存且有報告的股票 |

### 同步與密碼

報告同步由 `actions_exercise/local/sync_portfolio_report_images.py` 執行，並已整合進每週 `local/run_portfolio_local.sh`：

- 依最新 `inventory_eps_check.json` 的庫存股號挑選每檔最新日期的報告；缺圖略過。
- 已賣出庫存的孤兒 `.bin` 會從 `reports/` 自動清理；只清理本 repo 的加密副本，不會更動本機 `研究報告/` 原始資料夾。
- 預設共用 stock-dashboard 的密碼檔 `~/.config/stock_dashboard/report_password`（位於 repo 外，目錄 `700`、檔案 `600`）。兩個 repo 各自維護 `manifest.enc`、salt 與金鑰；若更換密碼，需重新同步 stock 與 portfolio 兩邊。
- 密碼變更方式：在 `actions_exercise` 執行 `python3 local/sync_report_images.py --set-password`，再執行一次 `python3 local/sync_portfolio_report_images.py --push`。
- 找不到密碼檔或研究報告資料夾時，每週流程只會警告並略過報告同步，不影響庫存資料更新與推送。
- 雲端 `.github/workflows/portfolio_dashboard.yml` 不會同步報告圖片（雲端讀不到本機報告資料夾）。

### 安全注意事項

- `reports/` 內不得出現明文圖片、明文索引或密碼檔；`manifest.enc` 與 `.bin` 皆為密文。
- GitHub Pages 是公開託管，密碼與加密是資料保護機制，不是伺服器端存取控制；請使用高強度密碼並避免在其他網站重用。
- 前端依賴 WebCrypto，需以 HTTPS（GitHub Pages）或 localhost 開啟。
