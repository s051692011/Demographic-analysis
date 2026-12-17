<script setup>
// View 4：Flow Chart（靜態）。
// 只有一個判斷，四步由左往右讀：
//   (2024 年) → ◇人口增加？ ─是→ [增加的縣市]（綠，上）─┐
//                          └否→ [減少的縣市]（紅，下）─┴→ (2025 年，少了 N 人)
// 減少的框只列減最多的幾個縣市，其餘合成一列「其他 N 縣市」。
import { ref, onMounted } from "vue";
import * as d3 from "d3";
import data from "./population.json";
import "./population.css";
import { GREEN, RED, INK, MUTED, FLOW_TOP_N, signed, fmt } from "./constants";

const svgEl = ref(null);

const W = 1000;
const H = 450;
const MAIN_Y = 225;
const ROWH = 22;
// 「臺北市」→「臺北」；嘉義、新竹的縣與市要分開，保留全名
const short = (n) => (/^(嘉義|新竹)/.test(n) ? n : n.replace(/[市縣]$/, ""));

function draw(d) {
  const ups = d.counties.filter((c) => c.change >= 0);
  const downs = d.counties.filter((c) => c.change < 0).sort((a, b) => a.change - b.change);
  const top = downs.slice(0, FLOW_TOP_N);
  const rest = downs.slice(FLOW_TOP_N);
  const downRows = [
    ...top.map((c) => ({ name: short(c.county), change: c.change })),
    { name: `其他 ${rest.length} 縣市`, change: d3.sum(rest, (c) => c.change), group: true },
  ];
  const upRows = ups.map((c) => ({ name: short(c.county), change: c.change }));

  const svg = d3.select(svgEl.value).attr("viewBox", `0 0 ${W} ${H}`);
  svg.selectAll("*").remove();

  const defs = svg.append("defs");
  for (const [id, color] of [["ink", INK], ["g", GREEN], ["r", RED]]) {
    defs
      .append("marker")
      .attr("id", `fa-${id}`)
      .attr("viewBox", "0 0 10 10")
      .attr("refX", 9)
      .attr("refY", 5)
      .attr("markerWidth", 7)
      .attr("markerHeight", 7)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,0 L10,5 L0,10 z")
      .attr("fill", color);
  }
  const arrow = (pts, color, id) =>
    svg.append("path").attr("class", "pop-f-arrow").attr("d", d3.line()(pts)).attr("stroke", color).attr("marker-end", `url(#fa-${id})`);
  const text = (x, y, t, cls, color, anchor = "middle") =>
    svg.append("text").attr("class", cls).attr("x", x).attr("y", y).attr("fill", color).attr("text-anchor", anchor).text(t);

  // ---- 位置 ----
  const start = { cx: 90, w: 150, h: 76 };
  const dia = { cx: 320, rx: 88, ry: 62 };
  const end = { cx: 875, w: 190, h: 104 };
  const boxW = 270;
  const boxX = 460;
  const boxH = (n) => 38 + n * ROWH + 32;
  const boxUp = { y: 18, h: boxH(upRows.length), rows: upRows, color: GREEN, title: `增加：${ups.length} 縣市`, total: d.total.up };
  const boxDn = { h: boxH(downRows.length), rows: downRows, color: RED, title: `減少：${downs.length} 縣市`, total: d.total.down };
  boxDn.y = H - 18 - boxDn.h;
  const midUp = boxUp.y + boxUp.h / 2;
  const midDn = boxDn.y + boxDn.h / 2;

  // ---- 箭頭 ----
  arrow([[start.cx + start.w / 2, MAIN_Y], [dia.cx - dia.rx, MAIN_Y]], INK, "ink");
  text((start.cx + start.w / 2 + dia.cx - dia.rx) / 2, MAIN_Y - 10, `${d.counties.length} 縣市`, "pop-f-sub", MUTED);

  arrow([[dia.cx, MAIN_Y - dia.ry], [dia.cx, midUp], [boxX, midUp]], GREEN, "g");
  text(dia.cx - 12, MAIN_Y - dia.ry - 16, "是", "pop-f-label", GREEN, "end");
  arrow([[dia.cx, MAIN_Y + dia.ry], [dia.cx, midDn], [boxX, midDn]], RED, "r");
  text(dia.cx - 12, MAIN_Y + dia.ry + 28, "否", "pop-f-label", RED, "end");

  const ex = end.cx;
  arrow([[boxX + boxW, midUp], [ex, midUp], [ex, MAIN_Y - end.h / 2]], GREEN, "g");
  arrow([[boxX + boxW, midDn], [ex, midDn], [ex, MAIN_Y + end.h / 2]], RED, "r");
  text(ex + 10, midUp - 8, signed(d.total.up), "pop-f-flow", GREEN, "start");
  text(ex + 10, midDn + 20, signed(d.total.down), "pop-f-flow", RED, "start");

  // ---- 起點、終點 ----
  const terminal = (o, lines) => {
    const g = svg.append("g").attr("class", "pop-f-terminal");
    g.append("rect").attr("x", o.cx - o.w / 2).attr("y", MAIN_Y - o.h / 2).attr("width", o.w).attr("height", o.h).attr("rx", o.h / 2);
    lines.forEach(([t, cls], i) =>
      g.append("text").attr("class", cls).attr("x", o.cx).attr("y", MAIN_Y - ((lines.length - 1) * 21) / 2 + i * 21 + 5).attr("text-anchor", "middle").text(t)
    );
  };
  terminal(start, [["2024 年", "pop-t-year"], [`${fmt(d.total.p2024)} 人`, "pop-t-num"]]);
  terminal(end, [["2025 年", "pop-t-year"], [`${fmt(d.total.p2025)} 人`, "pop-t-num"], [`一年少了 ${fmt(-d.total.change)} 人`, "pop-t-change"]]);

  // ---- 判斷 ----
  const g = svg.append("g").attr("class", "pop-f-diamond");
  g.append("path").attr("d", `M${dia.cx},${MAIN_Y - dia.ry} L${dia.cx + dia.rx},${MAIN_Y} L${dia.cx},${MAIN_Y + dia.ry} L${dia.cx - dia.rx},${MAIN_Y} Z`);
  g.append("text").attr("class", "pop-d-q").attr("x", dia.cx).attr("y", MAIN_Y + 6).attr("text-anchor", "middle").text("人口增加？");

  // ---- 結果方框 ----
  const bx = d3.scaleLinear().domain([0, d3.max([...upRows, ...downRows], (r) => Math.abs(r.change))]).range([0, 105]);
  const nameW = 86;
  for (const b of [boxUp, boxDn]) {
    const bg = svg.append("g").attr("class", "pop-f-box").attr("transform", `translate(${boxX},${b.y})`);
    bg.append("rect").attr("class", "pop-frame").attr("width", boxW).attr("height", b.h).attr("rx", 6).attr("stroke", b.color);
    bg.append("text").attr("class", "pop-b-title").attr("x", 14).attr("y", 25).attr("fill", b.color).text(b.title);
    b.rows.forEach((r, i) => {
      const row = bg.append("g").attr("transform", `translate(14,${38 + i * ROWH})`);
      const w = Math.max(1.5, bx(Math.abs(r.change)));
      row.append("text").attr("class", "pop-b-name" + (r.group ? " pop-group" : "")).attr("y", 15).text(r.name);
      row.append("rect").attr("x", nameW).attr("y", 4).attr("height", 13).attr("rx", 2).attr("width", w).attr("fill", b.color).attr("opacity", r.group ? 0.45 : 1);
      row.append("text").attr("class", "pop-b-val").attr("x", nameW + w + 6).attr("y", 15).text(signed(r.change));
    });
    bg.append("line").attr("class", "pop-b-rule").attr("x1", 14).attr("x2", boxW - 14).attr("y1", b.h - 30).attr("y2", b.h - 30);
    bg.append("text").attr("class", "pop-b-total").attr("x", 14).attr("y", b.h - 10).text("小計");
    bg.append("text").attr("class", "pop-b-total").attr("x", boxW - 14).attr("y", b.h - 10).attr("text-anchor", "end").attr("fill", b.color).text(signed(b.total));
  }
}

onMounted(() => draw(data));
</script>

<template>
  <div class="pop-view pop-flow">
    <svg ref="svgEl" role="img" aria-label="22 縣市人口增減的流程圖"></svg>
  </div>
</template>
