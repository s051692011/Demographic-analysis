<script setup>
// View 5 的單一格：上方旁白 + 下方一張簡單的長條圖。
//   updown：兩根長條，增加總和 vs 減少總和，再加一根淨增減
//   bars  ：22 縣市雙向橫條（0 在中間），只有 highlight 的縣市上色，其餘灰色
import { ref, onMounted } from "vue";
import * as d3 from "d3";
import { GRAY, INK, MUTED, colorOf, signed, signedPct, signedWan } from "./constants";

const props = defineProps({ panel: Object, index: Number, data: Object });
const svgEl = ref(null);
const W = 440;

function drawUpDown(svg, d) {
  const rows = [
    { label: "增加的縣市", v: d.total.up, sub: "4 個" },
    { label: "減少的縣市", v: d.total.down, sub: "18 個" },
    { label: "全台淨增減", v: d.total.change, sub: "", total: true },
  ];
  const H = 250;
  const M = { left: 96, right: 20 };
  const x = d3
    .scaleLinear()
    .domain([0, d3.max(rows, (r) => Math.abs(r.v))])
    .range([M.left, W - M.right - 70]);
  svg.attr("viewBox", `0 0 ${W} ${H}`);
  const g = svg
    .selectAll("g.row")
    .data(rows)
    .join("g")
    .attr("class", "row")
    .attr("transform", (r, i) => `translate(0,${30 + i * 70 + (r.total ? 14 : 0)})`);
  g.append("text").attr("class", "pop-c-name").attr("x", M.left - 10).attr("y", 18).attr("text-anchor", "end").text((r) => r.label);
  g.append("text").attr("class", "pop-c-sub").attr("x", M.left - 10).attr("y", 36).attr("text-anchor", "end").text((r) => r.sub);
  g.append("rect")
    .attr("x", M.left)
    .attr("y", 2)
    .attr("height", 34)
    .attr("rx", 3)
    .attr("width", (r) => x(Math.abs(r.v)) - M.left)
    .attr("fill", (r) => colorOf(r.v));
  g.append("text")
    .attr("class", "pop-c-val pop-big")
    .attr("x", (r) => x(Math.abs(r.v)) + 8)
    .attr("y", 25)
    .text((r) => signedWan(r.v));
  svg
    .append("line")
    .attr("class", "pop-c-sep")
    .attr("x1", 10)
    .attr("x2", W - 10)
    .attr("y1", 30 + 2 * 70 - 2)
    .attr("y2", 30 + 2 * 70 - 2);
}

function drawBars(svg, d, p) {
  const key = p.metric;
  const rows = [...d.counties].sort((a, b) => b[key] - a[key]);
  const ROW = 15;
  const M = { top: 8, bottom: 26, left: 52, right: 12 };
  const H = M.top + rows.length * ROW + M.bottom;
  const ext = d3.max(rows, (r) => Math.abs(r[key]));
  const x = d3.scaleLinear().domain([-ext * 1.35, ext * 1.35]).range([M.left, W - M.right]);
  const fmtV = key === "rate" ? signedPct : signed;
  svg.attr("viewBox", `0 0 ${W} ${H}`);

  svg.append("line").attr("class", "pop-c-zero").attr("x1", x(0)).attr("x2", x(0)).attr("y1", M.top - 4).attr("y2", H - M.bottom + 2);
  svg
    .append("text")
    .attr("class", "pop-c-axis")
    .attr("x", x(0))
    .attr("y", H - 6)
    .attr("text-anchor", "middle")
    .text(key === "rate" ? "← 減少　增減率（%）　增加 →" : "← 減少　增減人數　增加 →");

  const g = svg
    .selectAll("g.row")
    .data(rows)
    .join("g")
    .attr("class", "row")
    .attr("transform", (r, i) => `translate(0,${M.top + i * ROW})`);
  const hi = rows.map((r, i) => !!p.highlight(r, i, rows));

  g.append("title").text((r) => `${r.county}：${signed(r.change)} 人（${signedPct(r.rate)}）`);
  g.append("text")
    .attr("class", (r, i) => "pop-c-county" + (hi[i] ? " pop-on" : ""))
    .attr("x", M.left - 6)
    .attr("y", ROW - 4)
    .attr("text-anchor", "end")
    .text((r) => r.county);
  g.append("rect")
    .attr("x", (r) => Math.min(x(0), x(r[key])))
    .attr("width", (r) => Math.max(1, Math.abs(x(r[key]) - x(0))))
    .attr("y", 2)
    .attr("height", ROW - 4)
    .attr("rx", 1.5)
    .attr("fill", (r, i) => (hi[i] ? colorOf(r[key]) : GRAY));
  // 只有突顯的縣市標數字
  g.filter((r, i) => hi[i])
    .append("text")
    .attr("class", "pop-c-val")
    .attr("x", (r) => (r[key] >= 0 ? x(r[key]) + 4 : x(r[key]) - 4))
    .attr("y", ROW - 4)
    .attr("text-anchor", (r) => (r[key] >= 0 ? "start" : "end"))
    .text((r) => fmtV(r[key]));
}

onMounted(() => {
  const svg = d3.select(svgEl.value);
  if (props.panel.kind === "updown") drawUpDown(svg, props.data);
  else drawBars(svg, props.data, props.panel);
});
</script>

<template>
  <figure class="pop-comic-panel">
    <figcaption>
      <p class="pop-c-title"><span class="pop-panel-num">{{ index + 1 }}</span>{{ panel.title }}</p>
      <p class="pop-c-caption">{{ panel.caption }}</p>
    </figcaption>
    <svg ref="svgEl" role="img" :aria-label="panel.title"></svg>
  </figure>
</template>
