# 一年少了 10 萬人｜期末敘事視覺化整合網站

本專案整合 `Final.zip` 和 `1151VIS-final-report-part-master.zip`，以台灣 22 縣市 2024、2025 年底人口資料為共同主題，包含資料參考與七種敘事體裁。兩份專案共六套 CSV/JSON 的 22 縣市兩年人口值已逐筆確認一致：2024 年 23,400,220 人、2025 年 23,299,132 人、淨減 101,088 人。這是原始專案間的一致性核對，不是重新下載官方資料查核。

## 執行

- 解壓縮整份 ZIP，以 Chrome 或 Edge 開啟根目錄 `index.html`。請保留 `assets/` 與 `views/` 的相對位置。
- 不需要安裝 Node.js、不必執行 npm、不需要 Live Server；使用本地 Vue/D3 程式庫與原始資料。外部資料來源連結仍需網路。
- 如果瀏覽器禁止本地框架，請改用同時提供的單檔 `單檔預覽.html`，或以 VS Code Live Server 開啟根目錄。
- 網頁上方可直接切換 View 0–7，下方也有上一個／下一個視圖。切換視圖會重新初始化該圖的互動狀態。

## 視圖

| View | 敘事體裁 | 來源 |
| --- | --- | --- |
| 0 | 資料參考長條圖 | Vue 專案 PopulationBars.vue |
| 1 | Magazine Style 雜誌式 | Final.zip |
| 2 | Annotated Chart 註解圖表 | Final.zip |
| 3 | Partitioned Poster 分區海報 | Final.zip |
| 4 | Flow Chart 流程圖 | views/flow（v2 互動版 + data.zip） |
| 5 | Comic Strip 四格漫畫 | views/comic（v2 互動版 + data.zip） |
| 6 | Slide Show 投影片 | Final.zip |
| 7 | Film / Animation 動態影片 | Final.zip |

## 整合方式與維護

根目錄使用共同首頁與導覽。View 0 由原始 Vue 單檔元件預先編譯，使用本地 Vue 3 runtime 與 D3 v7；View 1–7 使用獨立頁面並透過 iframe 內嵌，以隔離 D3 v3/v7、全域變數及樣式。View 4/5 改用先前 v2 互動版，資料改為使用者提供的 data.zip；其他六個視圖的原始檔案與互動保留；八個視圖統一淺灰白底、深青色介面、紅綠增減色、字體、卡片與控制項。選取重點仍使用琥珀色。；Google Fonts 改為使用原頁面字型 fallback，D3 CDN 改成本地庫。這不是將七個元件全部重寫成同一 Vue 專案。

- `index.html`：首頁。
- `assets/site.js`、`assets/site.css`：整體導航及版面。
- `assets/embed.js`：內嵌頁面高度同步。
- `views/`：七種 HTML/CSS/JS 專案，保留資料、說明及預覽。
- `source/population/`：原本的 Vue 單檔元件、資料與樣式。`assets/population.bundle.js` 是其編譯結果。
- `source/`：Vue 原始 README、規劃、前處理腳本與資料。舊規劃文件含早期運動題材，不代表現行網站內容。

如需修改 Vue 元件，進入 `source/` 後執行 `npm install`、`npm run build`，會更新 `assets/population.bundle.js` 及 `assets/population.css`。只觀看或修改七個 HTML 子頁面時不必執行這些命令。

## GitHub Pages

將 ZIP 解壓後的所有內容上傳至 repository 根目錄（不要只上傳 index.html），在 Settings → Pages 選擇 Deploy from a branch、main、/(root)。已附 `.nojekyll`，可直接作為靜態網站部署，不需要 Vite build。此處沒有替你實際上傳或部署。

## 統一風格版

- 共用樣式：`assets/theme.css`；各子頁另有 `theme-view.css` 微調。
- View 0 使用 `assets/population.css`；首頁使用 `assets/site.css`。
- View 6/7 的 SVG 文字、座標及圖表配色也改為淺色背景適用的版本。
- View 4/5 更新敘事互動；其他視圖保持原有資料與圖表邏輯。
- 附單檔預覽，不需要安裝 Node.js。

## 原版測試紀錄（非本次測試）

- Chromium 單檔 HTML 內容注入測試：8 個視圖成功渲染，沒有 JavaScript pageerror；測試雜誌指標／篩選、註解指標、海報縣市聚焦與重設、投影片 1–4 頁及縣市切換、動畫播放／暫停／跳至 2025。
- 390px 手機寬度：8 個視圖的外層網頁均無水平溢出；原有圖表可在子區域內捲動。
- 原始資料檔與上版逐一比對，內容完全一致。
- 尚未實際部署 GitHub Pages 或直接用 file:// 驗證多檔版；附單檔版本可供快速預覽。

## v2 本次更新

- View 4：六階段引導、節點／箭頭動畫、公式、縣市選擇、指標／分類／排序。
- View 5：四格連續分鏡、逐格揭露、方向鍵、長條選取與縣市詳情。
- 兩頁均載入 data.zip 的原始 JS、CSV；百分比直接取 rate。
- 保留原 Vue Flow/Comic 元件及編譯 bundle，僅不再由首頁載入這兩個元件。
- 更新單檔預覽，其他視圖的內嵌 HTML 不變。

## v2 本次交付測試

- Chromium（Linux 測試環境）：將單檔預覽 HTML 注入瀏覽器，實際測試 View 4 六階段導覽、金門縣選取、增加縣市篩選、重新閱讀；View 5 四格揭露、縣市選取、重新開始；其他六個視圖均可渲染。未出現 JavaScript pageerror。
- 靜態比對：原版 ZIP 無檔案刪除，僅 README.md、assets/site.js、單檔預覽.html 三個既有檔案內容變更；新增 views/flow 與 views/comic。兩頁的 data.js、population.csv 與 data.zip 逐位元組一致。
- 未測試：Windows 11 實機、GitHub Pages 實際部署及多檔版直接開啟；本環境 Chromium 對 localhost 導覽回傳 ERR_BLOCKED_BY_ADMINISTRATOR，故未完成本地 HTTP 導覽測試。


## v3
View 8 新增模板比較、拖曳排序、滾輪縮放與 XY 拉桿。

## v4
View 8 移除 XY 拉桿，放大後以左鍵反向拖曳內容；保留標題排序與滾輪縮放。


## v5
View 1 explicit bar colors and click highlight; View 8 reverse drag and per-card template selector.


## v7 主題更新

- View 0–8 及單檔預覽統一為黑、靛紫、冰藍與銀白色介面；採用自繪 CSS 能量弧光、暗色漸層與高對比控制項，不引用外部角色圖片。
- 保留圖表本體淺色繪圖區、資料、紅增藍減色及既有選取效果。
- 修正 View 8 拖曳方向：偏移量增減符號與負向 translate 配合，放大時滑鼠上移使內容向下、左移使內容向右（已到邊界時停止）。未放大時不平移，保留模板下拉、滾輪縮放及重設。
- 新增 assets/theme-v7.css 及 assets/view-theme-v7.css，兩份入口皆套用；原始資料、繪圖 JS 與 Vue bundle 維持原樣。

### v7 驗證紀錄

- ZIP 原有 108 個檔案全部保留，新增 2 個 CSS；資料、圖表 JS、Vue bundle 及七個嵌入子頁面原內容皆未改動（子頁僅加主題樣式）。
- Node.js 語法檢查通過；取出實際 View 8 平移函式，確認往左／上拖曳使內容向右／下移動、往右／下拖曳使內容向左／上移動、未放大不移動。
- 本工作環境 Chromium 執行檔缺失，因此本版未完成瀏覽器實際畫面與 Windows 操作測試。

## v8 — View 7 選取與圖表重播

- 選取增加縣市使用淡紅色 #ee9393；減少縣市使用淡藍色 #93b4f5。一般柱維持原始紅 #dc2626、藍 #2563eb；選取名稱保留粗體並移除咖啡色。圖例同步修正。
- 點擊 View 7 圖表（包含長條及空白處），每次立即取消目前動畫、歸零並重新播放；點擊長條同時選取縣市，連點也會再次歸零。原播放/暫停、跳轉、速度與下拉選項保留。
- 播放中維持 SVG 節點不重建，避免連點時事件目標消失；僅切換指標或顯示數量才重建圖表。
- 多檔版、單檔預覽及 View 8 中的 Film 模板同步更新。

### v8 驗證紀錄

- 使用 Node.js、原始 D3 v3 函式庫與模擬 DOM 測試：正／負縣市選取淡色、原色復原、點擊長條／空白圖表重播、連點 12 次、播放暫停、從 2025 重播、切換指標及縣市數量、動畫完成，以及每次只有一個待執行的動畫幀均通過。
- 比對 v7：110 個檔案全部保留，僅 7 個檔案更新（包含 README 與單檔預覽），其他 103 個檔案完全一致。未改動資料。
- 本測試環境仍缺少 Chromium 執行檔，未進行真實瀏覽器畫面測試。
