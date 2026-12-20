<script setup>
// View 0：資料參考長條圖（可點選）。
// 每個縣市一列，長條一律從 0 基準線出發：增加往右（紅）、減少往左（藍）。
// 由上往下讀：增加的縣市在上，減少的由小到大，最後一列是全台淨增減。
import { ref, onMounted } from "vue";
import * as d3 from "d3";
import data from "./population.json";
import "./population.css";
import { signed, signedWan, fmt } from "./constants";
const INCREASE = "#DC2626", DECREASE = "#2563EB";
const colorOf = v => v >= 0 ? INCREASE : DECREASE;

const svgEl = ref(null);

const W = 900;
const ROW = 24;
const M = { top: 46, right: 96, bottom: 40, left: 86 };

function draw(d) {
  // 每根長條都從 0 開始，0 的右邊只會是紅色、左邊只會是藍色
  const rows = d.counties.map((c) => ({ ...c, start: 0, end: c.change }));
  const upEnd = rows.findIndex((r) => r.change < 0); // 第一個減少的縣市
  const total = { county: "全台合計", start: 0, end: d.total.change, change: d.total.change, isTotal: true };
  const all = [...rows, total];

  const H = M.top + all.length * ROW + 10 + M.bottom;
  const x = d3
    .scaleLinear()
    .domain([d3.min(rows, (r) => r.end) * 1.2, d3.max(rows, (r) => r.end) * 1.15]) // 合計只寫數字，不放進比例尺
    .range([M.left, W - M.right]);
  // 合計那一列和上面隔開一點
  const y = (i) => M.top + i * ROW + (i === all.length - 1 ? 10 : 0);
  const barH = ROW - 8;

  const svg = d3.select(svgEl.value).attr("viewBox", `0 0 ${W} ${H}`);
  svg.selectAll("*").remove();

  // 格線與 x 軸（放下面，淡）
  const ticks = x.ticks(6);
  svg
    .append("g")
    .selectAll("line")
    .data(ticks)
    .join("line")
    .attr("class", "pop-grid")
    .attr("x1", x)
    .attr("x2", x)
    .attr("y1", M.top - 8)
    .attr("y2", H - M.bottom + 4);
  svg
    .append("g")
    .selectAll("text")
    .data(ticks)
    .join("text")
    .attr("class", "pop-tick")
    .attr("x", x)
    .attr("y", H - M.bottom + 20)
    .attr("text-anchor", "middle")
    .text((t) => (t === 0 ? "0" : signedWan(t)));
  svg
    .append("text")
    .attr("class", "pop-axis-title")
    .attr("x", x(0))
    .attr("y", H - 4)
    .attr("text-anchor", "middle")
    .text("和 2024 年相比的增減人數");

  // 0 基準線
  svg
    .append("line")
    .attr("class", "pop-zero")
    .attr("x1", x(0))
    .attr("x2", x(0))
    .attr("y1", M.top - 8)
    .attr("y2", H - M.bottom + 4);
  svg
    .append("text")
    .attr("class", "pop-head")
    .attr("x", x(0))
    .attr("y", M.top - 16)
    .attr("text-anchor", "middle")
    .text("0 = 2024 年人口（2,340 萬）");

  const g = svg
    .append("g")
    .selectAll("g")
    .data(all)
    .join("g")
    .attr("transform", (r, i) => `translate(0,${y(i)})`);

  g.append("title").text((r) => `${r.county}：${signed(r.change)} 人` + (r.isTotal ? "" : `（${r.rate > 0 ? "+" : ""}${r.rate.toFixed(2)}%）`));

  // 縣市名
  g.append("text")
    .attr("class", (r) => "pop-name" + (r.isTotal ? " pop-total" : ""))
    .attr("x", M.left - 10)
    .attr("y", ROW / 2 + 4)
    .attr("text-anchor", "end")
    .text((r) => r.county);

  // 長條
  g.filter((r) => !r.isTotal) // 全台合計只寫數字，不畫長條
    .append("rect")
    .attr("x", (r) => x(Math.min(r.start, r.end)))
    .attr("width", (r) => Math.max(1.5, Math.abs(x(r.end) - x(r.start))))
    .attr("y", 4)
    .attr("height", barH)
    .attr("rx", 2)
    .attr("fill", (r) => colorOf(r.change));

  // 數字：放在長條「走向」的那一端外側
  g.append("text")
    .attr("class", (r) => "pop-val" + (r.isTotal ? " pop-total" : ""))
    .attr("x", (r) => (r.isTotal ? x(0) - 6 : r.change >= 0 ? x(r.end) + 6 : x(r.end) - 6))
    .attr("y", ROW / 2 + 4)
    .attr("text-anchor", (r) => (r.change >= 0 ? "start" : "end"))
    .attr("fill", (r) => colorOf(r.change))
    .text((r) => signed(r.change));

  // 點選列或長條時淡化原色，再次點選恢復。
  let selected = null;
  g.style("cursor", "pointer").on("click", function(event, r) {
    selected = selected === r.county ? null : r.county;
    g.attr("opacity", row => row.county === selected ? 0.45 : 1);
  });

  // 合計列上方的分隔線
  svg
    .append("line")
    .attr("class", "pop-sep")
    .attr("x1", M.left - 70)
    .attr("x2", W - 10)
    .attr("y1", y(all.length - 1) - 1)
    .attr("y2", y(all.length - 1) - 1);

  // 兩段的小計，寫在 0 線另一側的空白：紅色段寫在左邊、藍色段寫在右邊
  const note = (i, color, side, lines) => {
    const nx = x(0) + (side === "left" ? -12 : 12);
    const t = svg
      .append("text")
      .attr("class", "pop-note")
      .attr("x", nx)
      .attr("y", y(i) + ROW / 2 + 4)
      .attr("text-anchor", side === "left" ? "end" : "start")
      .attr("fill", color);
    lines.forEach((l, k) => t.append("tspan").attr("x", nx).attr("dy", k ? 16 : 0).text(l));
  };
  note(1, INCREASE, "left", ["4 縣市增加", `合計 ${signed(d.total.up)}`]);
  note(upEnd + 3, DECREASE, "right", ["18 縣市減少", `合計 ${signed(d.total.down)}`]);
}

onMounted(() => draw(data));
</script>

<template>
  <div class="pop-view pop-bars">
    <div class="pop-chart-wrap"><svg ref="svgEl" role="img" aria-label="22 縣市人口增減的長條圖"></svg></div>
    <p class="pop-legend">
      <span class="pop-key" :style="{ background: INCREASE }"></span>紅色：增加（往右）
      <span class="pop-key" :style="{ background: DECREASE }"></span>藍色：減少（往左）
      <span class="pop-hint">每根長條都從 0 基準線出發；最下面一列是全台合計 {{ fmt(data.total.p2024) }} → {{ fmt(data.total.p2025) }}。</span>
    </p>
  </div>
</template>
