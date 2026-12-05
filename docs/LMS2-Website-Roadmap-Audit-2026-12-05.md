# LMS2 官網盤點與分階段方案

2026-12-05。讀畢路線圖目錄內 10 份 Markdown，以 `00-MASTER-PLAN.md` 與 `08-CODEX-TASK.md` 為執行依據，並逐項對照 `07-ACCEPTANCE-CHECKLIST.md`。

## Repository 基準

- `main` 與本機的 `origin/main` 一致，檢查時為 `9dc85cf`，工作樹乾淨。GitHub Pages 採 `main` 根目錄的靜態發布，`CNAME` 為 `lms2.asia`。
- 公開頁面為首頁 `/` 與 `/studio.html`。首頁有五張專輯卡、31 個曲目項目、30 個曲目連結、七首精選音樂日記、網易雲播放器及平台入口。〈The Ship That Remembers〉為已知的待補連結。Studio 有品牌介紹、肖像、小紅書、微信名片及 Formspree。兩頁共用 Cloudflare 地區分流的 GTM／百度統計程式。
- 三語共用 URL。初始 HTML 是英文，`locale.js` 負責語言偵測與保存設定，中文翻譯陣列依序為繁中、簡中。專輯詳介在現行彈窗用 JavaScript 顯示。
- Sharp pipeline 已有設定、鎖版依賴和 manifest。10 張原圖有 54 個響應式候選。兩張主圖優先載入，其餘圖像延遲載入。Studio 的微信名片碼另有原尺寸與本地檔案。

## Phase 1 驗收

| 項目 | 狀態 | 證據 |
|---|---|---|
| 三語各自有標題、描述與 `lang` | PASS | Chrome 在本地 HTTP 測試兩頁各三語，檢查文案、屬性、標題與社群 metadata 同步 |
| URL、重整、語言切換 | PASS | 六組皆直接開啟、重整並跨頁，三語設定均保留。首頁五個專輯彈窗、曲目數與平台排序均通過 |
| Canonical、sitemap | FAIL | 公開頁面在 `https://lms2.asia`。線上 canonical 與 repository sitemap 仍使用舊 GitHub Pages 網域 |
| Robots | 部分通過 | HTTP 200，允許爬取，sitemap 宣告仍用舊網域 |
| OG／X | 部分通過 | 標題與描述隨三語同步，新站兩張分享圖回傳 200。原始碼的分享網址仍使用舊網域 |
| 圖片替代文字 | PASS | Studio 肖像及微信名片碼的三語 alt 通過，裝飾圖保留空 alt |
| JSON-LD | 部分通過 | 可解析，兩頁重用實體 ID，Lex 為 Person，Mora 為 Thing。公開 URL 欄位仍用舊網域，外部 Schema 驗證未執行 |
| Hreflang | 不適用 | 現行三語共用 URL，留待獨立網址試點 |
| HTTPS | FAIL | 舊站首頁與 Studio 導往同路徑的 `http://lms2.asia`。新站 HTTP 仍回傳 200，GitHub Pages 顯示 `https_enforced: false` |
| Search Console | 未驗證 | 缺少站主後台證據，所有權、sitemap 提交與索引狀態均未查核 |

## 效能基準

新站以 Chrome 無頭模式各冷快取抽測一次。手機 390 × 844、DPR 3、1.6 Mbps、150 ms 模擬延遲。桌面 1440 × 900、DPR 1、10 Mbps、40 ms 模擬延遲。兩者使用正式站，包含當次 CDN 與網路時間。圖片位元組為快照時已完成的圖片回應。

| 裝置／頁面 | LCP 秒 | CLS | TTFB ms | 圖片 bytes | LCP 圖片 |
|---|---:|---:|---:|---:|---|
| 手機首頁 | 4.92 | 0.01890 | 2053 | 521,168 | `hero-1254.webp` |
| 手機 Studio | 3.05 | 0 | 565 | 360,526 | `across-two-worlds-1080.webp` |
| 桌面首頁 | 5.43 | 0.00047 | 1861 | 241,160 | `hero-1254.webp` |
| 桌面 Studio | 2.98 | 0.00012 | 468 | 145,380 | `across-two-worlds-1280.webp` |

請求瀑布已抽查，四組主圖皆回傳 200，Studio 依裝置選到不同寬度。兩組桌面有延遲圖片在快照時仍未完成。首頁單次樣本的首位元組等待約 1.9–2.1 秒。新站樣本與較早的本地三次中位數使用不同服務與網路路徑，應各自解讀。舊證據中的 Lighthouse 手機首頁、手機 Studio、桌面首頁、桌面 Studio 分數分別為 90、98、100、100。本次 Lighthouse 未重跑，實體手機、跨境連線、正式站完整瀑布及真實訪客 p75／INP 待驗證。 舊測試原始資料存放在 LMS2 工作區的 `LMS2-Performance-Evidence/comparison.json`。

## 待確認方案

### Phase 1 自訂網域校正

1. 保留首頁 `/` 和 Studio `/studio.html` 的路徑。將 canonical、`og:url`、分享圖片絕對網址、robots 與 sitemap 及 JSON-LD 中的公開 `url` 對齊 `https://lms2.asia`。
2. 現有 JSON-LD `@id` 作穩定識別，提議保留，並在 Phase 3 再審查是否需要調整。公開 URL 與實體識別分開維護。
3. 若核准變更平台設定，先確認 GitHub Pages 的 Enforce HTTPS 可用，並核對 Cloudflare 的 HTTP 轉址。驗收兩個入口及 Studio 深連結能到同路徑的 HTTPS 正式站。
4. 等待可查核的 Search Console 證據，再記錄提交與索引狀態。

### Phase 2 試點方案

提議以《A Universe Within》試點，六首現有曲目皆有連結。試點包含三語專輯頁、實際導覽、麵包屑及靜態內容驗收。曲目獨立頁須有已核准的三語內容才納入試點。資料模型分開 `en`、`zh-Hans`、`zh-Hant`，沿用既有作品事實，依 WHY → WHAT → HOW 編排。缺少翻譯時由驗證阻擋生成公開版本。語言切換指向同一作品的等價 URL，各語言使用自我 canonical 與互指 hreflang。

| 現有入口 | 核准後的對應 |
|---|---|
| `/`、`/studio.html`、`/#music` | 保留現有入口 |
| `/#universe` | 錨點仍可到原作品卡，卡片增設專輯詳情入口 |
| 《A Universe Within》試點 | `/music/a-universe-within/`、`/zh-hans/music/a-universe-within/`、`/zh-hant/music/a-universe-within/` |
| 其他專輯、單曲與語言首頁 | 試點驗收與核准後再展開 |

## 後續依賴與交付

| 階段 | 本次狀態 |
|---|---|
| Phase 1 技術 SEO | 已盤點並執行目前可做的驗收，網域校正待核准 |
| 橫向效能 | 圖片流程已存在，已做新站抽測，完整新基準及真實訪客數據待驗證 |
| Phase 2 內容架構 | 已提出 URL 與資料模型方案，試點待核准 |
| Phase 3 語意 SEO | 初步品牌實體已存在，專輯／曲目實體等待 Phase 2 |
| Phase 4 內容成長 | 音樂日記入口已存在，Creative Journal、主題驗證與文章模板等待 Phase 3 |
| Phase 5 發布自動化 | 現有工具為圖片生成，內容來源、公開審核與生成流程等待前階段穩定 |

盤點時，網站 repository 的 `git diff` 與 `git diff --cached` 均為空。執行過 `git status`、`git diff --check`、JavaScript 語法檢查、JSON-LD 與 XML 解析、原圖衍生檔清單檢查、公開 HTTP／GitHub Pages 設定查核，以及 Chrome 三語與效能抽測。
