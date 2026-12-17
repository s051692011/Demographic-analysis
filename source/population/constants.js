// 三個 View（0、4、5）共用的設定：配色、數字格式、漫畫每格的旁白。
// 增加 = 深綠、減少 = 深紅（使用者指定）。紅綠對色盲不易分辨，
// 所以每根長條同時用「方向」（往右/往左）與「+/− 數字」表示增減，不只靠顏色。
import * as d3 from "d3";

export const GREEN = "#1b6e3a";
export const RED = "#a3221f";
export const GRAY = "#d4d4d4"; // 沒被突顯的長條
export const INK = "#222222";
export const MUTED = "#6b6b6b";

export const colorOf = (v) => (v >= 0 ? GREEN : RED);

const comma = d3.format(",");
// +16,458 / −51,362（用真正的減號）
export const signed = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + comma(Math.abs(v));
// +0.70% / −2.99%
export const signedPct = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2) + "%";
// −5.1 萬
export const signedWan = (v) => (v > 0 ? "+" : "−") + (Math.abs(v) / 1e4).toFixed(1) + " 萬";
export const fmt = comma;

// ---------- View 4：流程圖 ----------
// 「減少」方框列出減最多的幾個縣市，其餘合成一列
export const FLOW_TOP_N = 3;

// ---------- View 5：漫畫 4 格 ----------
// kind：updown = 增加總和 vs 減少總和；bars = 22 縣市雙向長條
// metric：change（人）或 rate（%）；highlight：要上色的縣市，其餘畫灰
export const PANELS = [
  {
    kind: "updown",
    title: "一年少了 10 萬人",
    caption: "4 個縣市多了 2.7 萬人，但其他 18 個縣市少了 12.8 萬人。",
  },
  {
    kind: "bars",
    metric: "change",
    title: "只有 4 個縣市在長",
    caption: "桃園最多，多了 1.6 萬人；臺中、新竹縣、宜蘭也增加。",
    highlight: (d) => d.change > 0,
  },
  {
    kind: "bars",
    metric: "change",
    title: "臺北一年少了 5 萬",
    caption: "臺北減少的人數，比其他 4 個減最多的縣市加起來還多。",
    highlight: (d, i, arr) => d.change < 0 && i >= arr.length - 5,
  },
  {
    kind: "bars",
    metric: "rate",
    title: "離島掉得最快",
    caption: "看比例，金門一年少了將近 3%，連江、臺北緊跟在後。",
    highlight: (d, i, arr) => d.rate < 0 && i >= arr.length - 3,
  },
];
