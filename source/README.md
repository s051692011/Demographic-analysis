# 期末報告：一年少了 10 萬人

資料分析與視覺化課程期末報告（我負責 Flow Chart 與 Comic Strip 兩種敘事體裁，依 Segel & Heer〈Narrative Visualization〉2010 的分類）。資料是台灣 22 縣市 2024 → 2025 年的人口：

- **View 0 資料參考（長條圖）**：22 縣市每根長條都從 0 基準線出發，增加往右、減少往左；最後一列只寫全台合計 −101,088。
- **View 4 Flow Chart**：起點 2024 人口 → 判斷「人口增加？」→ 是：4 縣市增加（綠）／否：18 縣市減少（紅）→ 匯到終點 2025 人口。
- **View 5 Comic Strip（四格）**：每格一張簡單長條圖，依序講「少了 10 萬人」「只有 4 縣市在長」「臺北少 5 萬」「離島掉得最快」。

白底、文字精簡；增加用深綠 `#1b6e3a`、減少用深紅 `#a3221f`。Vue 3 + D3.js v7，兩張圖都是靜態的（滑過長條會顯示該縣市的數字）。

做法見 [`CHARTS.md`](CHARTS.md)。

## 預覽

```
npm install
npm run dev      # http://localhost:5173/
npm run build    # 產出 dist/
```

## 放進別的 Vue 3 專案（給整合的人）

三張圖全部在 **`src/population/`** 這一個資料夾裡（元件、資料、樣式都在），不依賴這個專案的其他檔案。

1. 把 `src/population/` 整個資料夾複製到對方專案的 `src/` 底下。
2. 安裝 d3：
   ```
   npm install d3
   ```
3. 在要放圖的 `.vue` 頁面：
   ```vue
   <script setup>
   import { PopulationBars, PopulationFlow, PopulationComic } from "./population";
   </script>

   <template>
     <PopulationBars />   <!-- View 0 資料參考長條圖 -->
     <PopulationFlow />   <!-- View 4 Flow Chart -->
     <PopulationComic />  <!-- View 5 Comic Strip -->
   </template>
   ```
   三個元件可以分開放，各自獨立。

說明：

- **資料**：`population.json` 由元件直接 `import`，不用放到 `public/`，也不需要設定路徑。
- **樣式**：只用 `population.css`（元件自己會載入）。所有 class 都是 `pop-` 開頭、變數是 `--pop-`，不會改到對方頁面，對方的全域樣式也不會套到圖上。這個專案的 `src/style.css`、`App.vue`、`GuidePanel.vue` 是我們自己頁面的標題和版面，整合時不用帶。
- **寬度**：圖會撐滿外層容器的寬度並等比縮放，建議外層寬度 700–1000px。
- 已用一個空白的 Vue 3 + Vite 專案實測過：只複製這個資料夾、加上故意撞名的全域 CSS，三張圖都正常顯示、沒有錯誤。

> 注意：直接雙擊 `index.html` 會是空白頁。Vue + Vite 專案要用 `npm install`、`npm run dev` 執行，或 `npm run build` 後放到伺服器上。

## 重新產生資料

```
python3 scripts/build_population.py   # data/data 2/population.csv → src/population/population.json
```

## 專案結構

```
src/
  main.js, App.vue, style.css  這個專案自己的頁面（標題、版面、頁尾）
  components/GuidePanel.vue    閱讀指引
  population/                  ← 三張圖，整合時只需要這個資料夾
    index.js                   匯出三個元件
    PopulationBars.vue         View 0（資料參考長條圖）
    PopulationFlow.vue         View 4（Flow Chart）
    PopulationComic.vue        View 5（Comic Strip，2 × 2 版面）
    ComicBarPanel.vue          View 5 的單一格
    constants.js               配色、數字格式、四格旁白
    population.json            前處理產出的資料
    population.css             三張圖的樣式（pop- 開頭）
scripts/build_population.py    Python 前處理（只用標準函式庫）
```

> 先前的世界盃／WBC 版本在 git 歷史（commit `7bd617c`）。`PLAN.md`、`DATA_PROPOSALS.md` 是當時的規劃紀錄。
