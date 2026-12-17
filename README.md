# 一年少了 10 萬人｜期末敘事視覺化整合網站


https://s051692011.github.io/Demographic-analysis/

本專案整合 `Final.zip` 和 `1151VIS-final-report-part-master.zip`，以台灣 22 縣市 2024、2025 年底人口資料為共同主題，包含資料參考與七種敘事體裁。兩份專案共六套 CSV/JSON 的 22 縣市兩年人口值已逐筆確認一致：2024 年 23,400,220 人、2025 年 23,299,132 人、淨減 101,088 人。這是原始專案間的一致性核對，不是重新下載官方資料查核。

## 執行

- 解壓縮整份 ZIP，以 Chrome 或 Edge 開啟根目錄 `index.html`。請保留 `assets/` 與 `views/` 的相對位置。
- 不需要安裝 Node.js、不必執行 npm、不需要 Live Server；使用本地 Vue/D3 程式庫與原始資料。外部資料來源連結仍需網路。
- 如果瀏覽器禁止本地框架，請改用同時提供的單檔 `Final_Unified_Preview.html`，或以 VS Code Live Server 開啟根目錄。
- 網頁上方可直接切換 View 0–7，下方也有上一個／下一個視圖。切換視圖會重新初始化該圖的互動狀態。

## 視圖

| View | 敘事體裁 | 來源 |
| --- | --- | --- |
| 0 | 資料參考長條圖 | Vue 專案 PopulationBars.vue |
| 1 | Magazine Style 雜誌式 | Final.zip |
| 2 | Annotated Chart 註解圖表 | Final.zip |
| 3 | Partitioned Poster 分區海報 | Final.zip |
| 4 | Flow Chart 流程圖 | Vue 專案 PopulationFlow.vue |
| 5 | Comic Strip 四格漫畫 | Vue 專案 PopulationComic.vue |
| 6 | Slide Show 投影片 | Final.zip |
| 7 | Film / Animation 動態影片 | Final.zip |

## 整合方式與維護

根目錄使用共同首頁與導覽。View 0/4/5 由原始 Vue 單檔元件預先編譯，使用本地 Vue 3 runtime 與 D3 v7；View 1/2/3/6/7 保留獨立頁面並透過 iframe 內嵌，以隔離 D3 v3/v7、全域變數及樣式。沒有重畫原圖，也沒有改動人口原始數值。原始敘事版型及互動保留；八個視圖統一淺灰白底、深青色介面、紅綠增減色、字體、卡片與控制項。選取重點仍使用琥珀色。；Google Fonts 改為使用原頁面字型 fallback，D3 CDN 改成本地庫。這不是將七個元件全部重寫成同一 Vue 專案。

- `index.html`：首頁。
- `assets/site.js`、`assets/site.css`：整體導航及版面。
- `assets/embed.js`：內嵌頁面高度同步。
- `views/`：五種原有 HTML/CSS/JS 專案，保留資料、說明及預覽。
- `source/population/`：原本的 Vue 單檔元件、資料與樣式。`assets/population.bundle.js` 是其編譯結果。
- `source/`：Vue 原始 README、規劃、前處理腳本與資料。舊規劃文件含早期運動題材，不代表現行網站內容。

如需修改 Vue 元件，進入 `source/` 後執行 `npm install`、`npm run build`，會更新 `assets/population.bundle.js` 及 `assets/population.css`。只觀看或修改五個 HTML 子頁面時不必執行這些命令。

## GitHub Pages

將 ZIP 解壓後的所有內容上傳至 repository 根目錄（不要只上傳 index.html），在 Settings → Pages 選擇 Deploy from a branch、main、/(root)。已附 `.nojekyll`，可直接作為靜態網站部署，不需要 Vite build。此處沒有替你實際上傳或部署。

## 統一風格版

- 共用樣式：`assets/theme.css`；各子頁另有 `theme-view.css` 微調。
- View 0/4/5 使用 `assets/population.css`；首頁使用 `assets/site.css`。
- View 6/7 的 SVG 文字、座標及圖表配色也改為淺色背景適用的版本。
- 資料與圖表邏輯不變；保留各敘事體裁的原有結構。
- 附單檔預覽，不需要安裝 Node.js。

## 本版測試

- Chromium 單檔 HTML 內容注入測試：8 個視圖成功渲染，沒有 JavaScript pageerror；測試雜誌指標／篩選、註解指標、海報縣市聚焦與重設、投影片 1–4 頁及縣市切換、動畫播放／暫停／跳至 2025。
- 390px 手機寬度：8 個視圖的外層網頁均無水平溢出；原有圖表可在子區域內捲動。
- 原始資料檔與上版逐一比對，內容完全一致。
- 尚未實際部署 GitHub Pages 或直接用 file:// 驗證多檔版；附單檔版本可供快速預覽。
