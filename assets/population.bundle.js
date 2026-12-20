/* Generated from original Vue components; see source/build-population.cjs. */
(() => {
const populationData = {
 "total": {
  "p2024": 23400220,
  "p2025": 23299132,
  "change": -101088,
  "rate": -0.432,
  "up": 27040,
  "down": -128128
 },
 "counties": [
  {
   "county": "桃園市",
   "p2024": 2338648,
   "p2025": 2355106,
   "change": 16458,
   "rate": 0.7037
  },
  {
   "county": "臺中市",
   "p2024": 2860601,
   "p2025": 2868465,
   "change": 7864,
   "rate": 0.2749
  },
  {
   "county": "新竹縣",
   "p2024": 594641,
   "p2025": 597235,
   "change": 2594,
   "rate": 0.4362
  },
  {
   "county": "宜蘭縣",
   "p2024": 449212,
   "p2025": 449336,
   "change": 124,
   "rate": 0.0276
  },
  {
   "county": "連江縣",
   "p2024": 13950,
   "p2025": 13621,
   "change": -329,
   "rate": -2.3584
  },
  {
   "county": "嘉義市",
   "p2024": 262177,
   "p2025": 261592,
   "change": -585,
   "rate": -0.2231
  },
  {
   "county": "澎湖縣",
   "p2024": 107901,
   "p2025": 106716,
   "change": -1185,
   "rate": -1.0982
  },
  {
   "county": "新竹市",
   "p2024": 457242,
   "p2025": 455740,
   "change": -1502,
   "rate": -0.3285
  },
  {
   "county": "基隆市",
   "p2024": 361441,
   "p2025": 359836,
   "change": -1605,
   "rate": -0.4441
  },
  {
   "county": "苗栗縣",
   "p2024": 532854,
   "p2025": 531172,
   "change": -1682,
   "rate": -0.3157
  },
  {
   "county": "臺東縣",
   "p2024": 210219,
   "p2025": 208320,
   "change": -1899,
   "rate": -0.9033
  },
  {
   "county": "新北市",
   "p2024": 4047001,
   "p2025": 4044831,
   "change": -2170,
   "rate": -0.0536
  },
  {
   "county": "花蓮縣",
   "p2024": 315374,
   "p2025": 312807,
   "change": -2567,
   "rate": -0.8139
  },
  {
   "county": "金門縣",
   "p2024": 143601,
   "p2025": 139313,
   "change": -4288,
   "rate": -2.986
  },
  {
   "county": "南投縣",
   "p2024": 472299,
   "p2025": 467881,
   "change": -4418,
   "rate": -0.9354
  },
  {
   "county": "嘉義縣",
   "p2024": 478786,
   "p2025": 473181,
   "change": -5605,
   "rate": -1.1707
  },
  {
   "county": "臺南市",
   "p2024": 1858651,
   "p2025": 1852477,
   "change": -6174,
   "rate": -0.3322
  },
  {
   "county": "屏東縣",
   "p2024": 789239,
   "p2025": 782256,
   "change": -6983,
   "rate": -0.8848
  },
  {
   "county": "雲林縣",
   "p2024": 658427,
   "p2025": 650989,
   "change": -7438,
   "rate": -1.1297
  },
  {
   "county": "高雄市",
   "p2024": 2731412,
   "p2025": 2718545,
   "change": -12867,
   "rate": -0.4711
  },
  {
   "county": "彰化縣",
   "p2024": 1225675,
   "p2025": 1210206,
   "change": -15469,
   "rate": -1.2621
  },
  {
   "county": "臺北市",
   "p2024": 2490869,
   "p2025": 2439507,
   "change": -51362,
   "rate": -2.062
  }
 ]
};
const modules = {};
modules["constants.js"] = (() => { const exports = {};
// 三個 View（0、4、5）共用的設定：配色、數字格式、漫畫每格的旁白。
// 增加 = 深綠、減少 = 深紅（使用者指定）。紅綠對色盲不易分辨，
// 所以每根長條同時用「方向」（往右/往左）與「+/− 數字」表示增減，不只靠顏色。
const d3 = window.d3;

const GREEN = "#1b6e3a";
const RED = "#a3221f";
const GRAY = "#d4d4d4"; // 沒被突顯的長條
const INK = "#222222";
const MUTED = "#6b6b6b";

const colorOf = (v) => (v >= 0 ? GREEN : RED);

const comma = d3.format(",");
// +16,458 / −51,362（用真正的減號）
const signed = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + comma(Math.abs(v));
// +0.70% / −2.99%
const signedPct = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2) + "%";
// −5.1 萬
const signedWan = (v) => (v > 0 ? "+" : "−") + (Math.abs(v) / 1e4).toFixed(1) + " 萬";
const fmt = comma;

// ---------- View 4：流程圖 ----------
// 「減少」方框列出減最多的幾個縣市，其餘合成一列
const FLOW_TOP_N = 3;

// ---------- View 5：漫畫 4 格 ----------
// kind：updown = 增加總和 vs 減少總和；bars = 22 縣市雙向長條
// metric：change（人）或 rate（%）；highlight：要上色的縣市，其餘畫灰
const PANELS = [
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

exports.GREEN = GREEN;
exports.RED = RED;
exports.GRAY = GRAY;
exports.INK = INK;
exports.MUTED = MUTED;
exports.colorOf = colorOf;
exports.signed = signed;
exports.signedPct = signedPct;
exports.signedWan = signedWan;
exports.fmt = fmt;
exports.FLOW_TOP_N = FLOW_TOP_N;
exports.PANELS = PANELS;
return exports; })();
modules["ComicBarPanel.vue"] = (() => { const exports = {};
const _toDisplayString = window.Vue.toDisplayString;
const _createElementVNode = window.Vue.createElementVNode;
const _createTextVNode = window.Vue.createTextVNode;
const _openBlock = window.Vue.openBlock;
const _createElementBlock = window.Vue.createElementBlock;

const _hoisted_1 = { class: "pop-comic-panel" }
const _hoisted_2 = { class: "pop-c-title" }
const _hoisted_3 = { class: "pop-panel-num" }
const _hoisted_4 = { class: "pop-c-caption" }
const _hoisted_5 = ["aria-label"]

const ref = window.Vue.ref;
const onMounted = window.Vue.onMounted;
const d3 = window.d3;
const GRAY = modules["constants.js"].GRAY;
const INK = modules["constants.js"].INK;
const MUTED = modules["constants.js"].MUTED;
const colorOf = modules["constants.js"].colorOf;
const signed = modules["constants.js"].signed;
const signedPct = modules["constants.js"].signedPct;
const signedWan = modules["constants.js"].signedWan;

const W = 440;


exports.default = {
  __name: 'ComicBarPanel',
  props: { panel: Object, index: Number, data: Object },
  setup(__props) {

// View 5 的單一格：上方旁白 + 下方一張簡單的長條圖。
//   updown：兩根長條，增加總和 vs 減少總和，再加一根淨增減
//   bars  ：22 縣市雙向橫條（0 在中間），只有 highlight 的縣市上色，其餘灰色
const props = __props;
const svgEl = ref(null);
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

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("figure", _hoisted_1, [
    _createElementVNode("figcaption", null, [
      _createElementVNode("p", _hoisted_2, [
        _createElementVNode("span", _hoisted_3, _toDisplayString(__props.index + 1), 1 /* TEXT */),
        _createTextVNode(_toDisplayString(__props.panel.title), 1 /* TEXT */)
      ]),
      _createElementVNode("p", _hoisted_4, _toDisplayString(__props.panel.caption), 1 /* TEXT */)
    ]),
    (_openBlock(), _createElementBlock("svg", {
      ref_key: "svgEl",
      ref: svgEl,
      role: "img",
      "aria-label": __props.panel.title
    }, null, 8 /* PROPS */, _hoisted_5))
  ]))
}
}

}

return exports; })();
modules["PopulationBars.vue"] = (() => { const exports = {};
const _openBlock = window.Vue.openBlock;
const _createElementBlock = window.Vue.createElementBlock;
const _createElementVNode = window.Vue.createElementVNode;
const _unref = window.Vue.unref;
const _normalizeStyle = window.Vue.normalizeStyle;
const _toDisplayString = window.Vue.toDisplayString;
const _createTextVNode = window.Vue.createTextVNode;

const _hoisted_1 = { class: "pop-view pop-bars" }
const _hoisted_2 = { class: "pop-chart-wrap" }
const _hoisted_3 = { class: "pop-legend" }
const _hoisted_4 = { class: "pop-hint" }

const ref = window.Vue.ref;
const onMounted = window.Vue.onMounted;
const d3 = window.d3;
const data = populationData;

const INCREASE = "#DC2626";
const DECREASE = "#2563EB";
const MUTED = modules["constants.js"].MUTED;
const INK = modules["constants.js"].INK;
const colorOf = v => v >= 0 ? INCREASE : DECREASE;
const signed = modules["constants.js"].signed;
const signedWan = modules["constants.js"].signedWan;
const fmt = modules["constants.js"].fmt;

const W = 900;
const ROW = 24;

exports.default = {
  __name: 'PopulationBars',
  setup(__props) {

// View 0：資料參考長條圖（可點選）。
// 每個縣市一列，長條一律從 0 基準線出發：增加往右（紅）、減少往左（藍）。
// 由上往下讀：增加的縣市在上，減少的由小到大，最後一列是全台淨增減。
const svgEl = ref(null);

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

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      (_openBlock(), _createElementBlock("svg", {
        ref_key: "svgEl",
        ref: svgEl,
        role: "img",
        "aria-label": "22 縣市人口增減的長條圖"
      }, null, 512 /* NEED_PATCH */))
    ]),
    _createElementVNode("p", _hoisted_3, [
      _createElementVNode("span", {
        class: "pop-key",
        style: _normalizeStyle({ background: _unref(INCREASE) })
      }, null, 4 /* STYLE */),
      _cache[0] || (_cache[0] = _createTextVNode("紅色：增加（往右） ", -1 /* CACHED */)),
      _createElementVNode("span", {
        class: "pop-key",
        style: _normalizeStyle({ background: _unref(DECREASE) })
      }, null, 4 /* STYLE */),
      _cache[1] || (_cache[1] = _createTextVNode("藍色：減少（往左） ", -1 /* CACHED */)),
      _createElementVNode("span", _hoisted_4, "每根長條都從 0 基準線出發；最下面一列是全台合計 " + _toDisplayString(_unref(fmt)(_unref(data).total.p2024)) + " → " + _toDisplayString(_unref(fmt)(_unref(data).total.p2025)) + "。", 1 /* TEXT */)
    ])
  ]))
}
}

}

return exports; })();
modules["PopulationFlow.vue"] = (() => { const exports = {};
const _openBlock = window.Vue.openBlock;
const _createElementBlock = window.Vue.createElementBlock;

const _hoisted_1 = { class: "pop-view pop-flow" }

const ref = window.Vue.ref;
const onMounted = window.Vue.onMounted;
const d3 = window.d3;
const data = populationData;

const GREEN = modules["constants.js"].GREEN;
const RED = modules["constants.js"].RED;
const INK = modules["constants.js"].INK;
const MUTED = modules["constants.js"].MUTED;
const FLOW_TOP_N = modules["constants.js"].FLOW_TOP_N;
const signed = modules["constants.js"].signed;
const fmt = modules["constants.js"].fmt;

const W = 1000;
const H = 450;
const MAIN_Y = 225;
const ROWH = 22;
// 「臺北市」→「臺北」；嘉義、新竹的縣與市要分開，保留全名

exports.default = {
  __name: 'PopulationFlow',
  setup(__props) {

// View 4：Flow Chart（靜態）。
// 只有一個判斷，四步由左往右讀：
//   (2024 年) → ◇人口增加？ ─是→ [增加的縣市]（綠，上）─┐
//                          └否→ [減少的縣市]（紅，下）─┴→ (2025 年，少了 N 人)
// 減少的框只列減最多的幾個縣市，其餘合成一列「其他 N 縣市」。
const svgEl = ref(null);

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

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    (_openBlock(), _createElementBlock("svg", {
      ref_key: "svgEl",
      ref: svgEl,
      role: "img",
      "aria-label": "22 縣市人口增減的流程圖"
    }, null, 512 /* NEED_PATCH */))
  ]))
}
}

}

return exports; })();
modules["PopulationComic.vue"] = (() => { const exports = {};
const _unref = window.Vue.unref;
const _renderList = window.Vue.renderList;
const _Fragment = window.Vue.Fragment;
const _openBlock = window.Vue.openBlock;
const _createElementBlock = window.Vue.createElementBlock;
const _createBlock = window.Vue.createBlock;
const _createElementVNode = window.Vue.createElementVNode;

const _hoisted_1 = { class: "pop-view pop-comic" }
const _hoisted_2 = { class: "pop-comic-grid" }

const data = populationData;

const ComicBarPanel = modules["ComicBarPanel.vue"].default;
const PANELS = modules["constants.js"].PANELS;


exports.default = {
  __name: 'PopulationComic',
  setup(__props) {

// View 5：Comic Strip —— 4 格，固定由左到右、由上到下讀（嚴格線性）。
// 第 2、3 格用同一張圖，只換突顯的縣市；第 4 格改看比例。

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_unref(PANELS), (p, i) => {
        return (_openBlock(), _createBlock(ComicBarPanel, {
          key: i,
          panel: p,
          index: i,
          data: _unref(data)
        }, null, 8 /* PROPS */, ["panel", "index", "data"]))
      }), 128 /* KEYED_FRAGMENT */))
    ])
  ]))
}
}

}

return exports; })();
window.populationComponents = { bars: modules['PopulationBars.vue'].default, flow: modules['PopulationFlow.vue'].default, comic: modules['PopulationComic.vue'].default };
})();
